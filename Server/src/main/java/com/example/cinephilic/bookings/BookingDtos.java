package com.example.cinephilic.bookings;

import com.example.cinephilic.shows.Show;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

public final class BookingDtos {

    private BookingDtos() {}

    public record CreateBookingRequest(
            @NotNull Long showId,
            @NotEmpty @Size(max = 10) List<String> seatCodes,
            String promoCode,
            @NotBlank String paymentMethod
    ) {}

    public record BookingResponse(
            Long id, String bookingRef, Long showId, Long movieId, String movieTitle, String moviePoster,
            String theatreName, String screenName, LocalDate bookingDate, String showTime, List<String> seats,
            Integer ticketCount, Integer subtotal, Integer convenienceFee, Integer discountAmount, String promoCode,
            Integer finalAmount, String paymentMethod, String status, String qrPayload,
            String userName, String userEmail, String userPhone, Instant bookedAt
    ) {
        public static BookingResponse from(Booking b) {
            Show s = b.getShow();
            List<String> seats = Arrays.stream(b.getSeatsCsv().split(",")).map(String::trim).filter(v -> !v.isEmpty()).toList();
            return new BookingResponse(
                    b.getId(), b.getBookingRef(), s.getId(), s.getMovie().getId(), s.getMovie().getTitle(),
                    s.getMovie().getPosterPath(), s.getTheatre().getName(), s.getScreenName(), s.getShowDate(),
                    s.getShowTime(), seats, b.getTicketCount(), b.getSubtotal(), b.getConvenienceFee(),
                    b.getDiscountAmount(), b.getPromoCode(), b.getFinalAmount(), b.getPaymentMethod(),
                    b.getBookingStatus(), b.getQrPayload(), b.getUser().getName(), b.getUser().getEmail(),
                    b.getUser().getPhone(), b.getBookedAt()
            );
        }
    }

    public record CancelBookingResponse(String bookingRef, String movieTitle, Integer refundAmount, Integer updatedWalletBalance, String status) {}

    public record VerifyQrRequest(@NotBlank String payload) {}

    public record TicketResponse(
            String bookingRef, String status, Long movieId, String movieTitle, String moviePoster,
            String movieFormat, String movieLanguage, String movieRuntime,
            String theatreName, String theatreLocation, String screenName,
            LocalDate bookingDate, String showTime, List<String> seats, Integer ticketCount,
            Integer subtotal, Integer convenienceFee, Integer discountAmount, String promoCode,
            Integer finalAmount, String paymentMethod, String passengerName, String passengerEmail,
            String qrPayload, String qrDataUri, String downloadPath, Instant bookedAt
    ) {}
}
