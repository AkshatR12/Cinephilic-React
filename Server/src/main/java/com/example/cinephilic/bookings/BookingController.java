package com.example.cinephilic.bookings;

import com.example.cinephilic.auth.UserPrincipal;
import com.example.cinephilic.bookings.BookingDtos.*;
import com.example.cinephilic.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final TicketService ticketService;

    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse<BookingResponse>> create(
            @Valid @RequestBody CreateBookingRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Booking confirmed", bookingService.createBooking(principal.getId(), request)));
    }

    @GetMapping("/bookings/my")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Bookings fetched", bookingService.getUserBookings(principal.getId(), status)));
    }

    @GetMapping("/bookings/{bookingRef}")
    public ResponseEntity<ApiResponse<BookingResponse>> getByRef(
            @PathVariable String bookingRef,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Booking fetched",
                bookingService.getBookingByRef(bookingRef, principal.getId(), "ROLE_ADMIN".equals(principal.getRole()))));
    }

    @PostMapping("/bookings/{bookingRef}/cancel")
    public ResponseEntity<ApiResponse<CancelBookingResponse>> cancel(
            @PathVariable String bookingRef,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled and refund initiated",
                bookingService.cancelBooking(bookingRef, principal.getId(), "ROLE_ADMIN".equals(principal.getRole()))));
    }

    @GetMapping("/bookings/{bookingRef}/ticket")
    public ResponseEntity<ApiResponse<TicketResponse>> getTicket(
            @PathVariable String bookingRef,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Ticket generated",
                ticketService.getTicket(bookingRef, principal.getId(), "ROLE_ADMIN".equals(principal.getRole()))));
    }

    @GetMapping(value = "/bookings/{bookingRef}/ticket/download", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> downloadTicket(
            @PathVariable String bookingRef,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String html = ticketService.renderPrintableTicketHtml(
                bookingRef, principal.getId(), "ROLE_ADMIN".equals(principal.getRole()));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"Cinephilic-Ticket-" + bookingRef + ".html\"")
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }

    @GetMapping("/admin/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("All bookings fetched", bookingService.getAllBookings()));
    }

    @PostMapping("/admin/bookings/verify-qr")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingResponse>> verifyQr(@Valid @RequestBody VerifyQrRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Ticket verified for gate entry", bookingService.verifyQrPayload(request.payload())));
    }
}
