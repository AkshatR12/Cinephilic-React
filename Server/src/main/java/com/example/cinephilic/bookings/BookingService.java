package com.example.cinephilic.bookings;

import com.example.cinephilic.bookings.BookingDtos.*;
import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.common.UnauthorizedException;
import com.example.cinephilic.promos.PromoDtos.*;
import com.example.cinephilic.promos.PromoService;
import com.example.cinephilic.shows.Show;
import com.example.cinephilic.shows.ShowSeat;
import com.example.cinephilic.shows.ShowService;
import com.example.cinephilic.users.User;
import com.example.cinephilic.users.UserRepository;
import com.example.cinephilic.users.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class BookingService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final ShowService showService;
    private final PromoService promoService;

    @Value("${app.convenience-fee:30}")
    private int convenienceFee;

    @Transactional
    public BookingResponse createBooking(Long userId, CreateBookingRequest req) {
        User user = userService.findById(userId);
        Show show = showService.findShowWithDetails(req.showId());
        List<ShowSeat> bookedSeats = showService.reserveSeats(show, userId, req.seatCodes(), true);

        int subtotal = bookedSeats.stream().mapToInt(ShowSeat::getPrice).sum();
        int discount = 0;
        String promoCode = null;
        if (req.promoCode() != null && !req.promoCode().isBlank()) {
            PromoValidateResponse promo = promoService.validatePromo(new PromoValidateRequest(req.promoCode(), subtotal));
            if (!promo.valid()) throw new IllegalArgumentException(promo.message());
            discount = promo.discountAmount();
            promoCode = promo.code();
        }

        String ref = generateRef();
        String seatsCsv = String.join(",", bookedSeats.stream().map(ShowSeat::getSeatCode).toList());
        String qr = String.format("CINEPHILIC-REF:%s|MOVIE:%s|SEATS:%s|TIME:%s",
                ref, show.getMovie().getTitle(), seatsCsv, show.getShowTime());

        Booking saved = bookingRepository.save(Booking.builder()
                .bookingRef(ref).user(user).show(show).seatsCsv(seatsCsv)
                .ticketCount(bookedSeats.size()).subtotal(subtotal).convenienceFee(convenienceFee)
                .discountAmount(discount).promoCode(promoCode)
                .finalAmount(Math.max(0, subtotal + convenienceFee - discount))
                .paymentMethod(req.paymentMethod().trim()).qrPayload(qr)
                .build());

        user.setRewardPoints((user.getRewardPoints() != null ? user.getRewardPoints() : 0) + bookedSeats.size() * 50);
        userRepository.save(user);
        return BookingResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getUserBookings(Long userId, String status) {
        List<Booking> list = bookingRepository.findByUserIdWithDetails(userId);
        if (status == null || status.isBlank() || "all".equalsIgnoreCase(status)) {
            return list.stream().map(BookingResponse::from).toList();
        }
        String f = status.trim().toLowerCase();
        return list.stream().filter(b -> matchesFilter(b.getBookingStatus(), f)).map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingByRef(String ref, Long requesterId, boolean isAdmin) {
        Booking b = findByRef(ref);
        if (!isAdmin && !Objects.equals(b.getUser().getId(), requesterId)) {
            throw new UnauthorizedException("Not authorized to view this booking");
        }
        return BookingResponse.from(b);
    }

    @Transactional
    public CancelBookingResponse cancelBooking(String ref, Long requesterId, boolean isAdmin) {
        Booking b = findByRef(ref);
        if (!isAdmin && !Objects.equals(b.getUser().getId(), requesterId)) {
            throw new UnauthorizedException("Not authorized to cancel this booking");
        }
        if (b.getBookingStatus() != null && b.getBookingStatus().toLowerCase().contains("cancelled")) {
            throw new ConflictException("This booking is already cancelled");
        }

        List<String> seatCodes = Arrays.stream(b.getSeatsCsv().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
        showService.freeBookedSeats(b.getShow().getId(), seatCodes);

        b.setBookingStatus("Cancelled (Refunded)");
        bookingRepository.save(b);

        User owner = b.getUser();
        int refund = b.getFinalAmount() != null ? b.getFinalAmount() : 0;
        owner.setWalletBalance((owner.getWalletBalance() != null ? owner.getWalletBalance() : 0) + refund);
        userRepository.save(owner);

        return new CancelBookingResponse(b.getBookingRef(), b.getShow().getMovie().getTitle(), refund, owner.getWalletBalance(), b.getBookingStatus());
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllWithDetails().stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse verifyQrPayload(String payload) {
        String trimmed = payload.trim();
        String ref = trimmed.startsWith("CINEPHILIC-REF:")
                ? trimmed.substring("CINEPHILIC-REF:".length()).split("\\|", 2)[0].trim()
                : trimmed;
        Booking b = findByRef(ref);
        if (b.getBookingStatus() != null && b.getBookingStatus().toLowerCase().contains("cancelled")) {
            throw new ConflictException("Ticket " + ref + " is cancelled and invalid for entry");
        }
        return BookingResponse.from(b);
    }

    private Booking findByRef(String ref) {
        return bookingRepository.findByBookingRefWithDetails(ref.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + ref));
    }

    private boolean matchesFilter(String status, String f) {
        String s = status != null ? status.toLowerCase() : "";
        return switch (f) {
            case "active", "confirmed" -> !s.contains("cancelled") && !s.contains("completed");
            case "memories", "completed" -> s.contains("completed");
            case "cancelled" -> s.contains("cancelled");
            default -> s.equals(f);
        };
    }

    private String generateRef() {
        for (int i = 0; i < 10; i++) {
            String ref = "CNV-" + (100000 + RANDOM.nextInt(900000));
            if (bookingRepository.findByBookingRefWithDetails(ref).isEmpty()) return ref;
        }
        return "CNV-" + (System.currentTimeMillis() % 1000000);
    }
}
