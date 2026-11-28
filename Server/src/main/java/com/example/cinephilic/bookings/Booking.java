package com.example.cinephilic.bookings;

import com.example.cinephilic.shows.Show;
import com.example.cinephilic.users.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "bookings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_ref", nullable = false, unique = true, length = 32)
    private String bookingRef;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "show_id", nullable = false)
    private Show show;

    @Column(name = "seats_csv", nullable = false, length = 255)
    private String seatsCsv;

    @Column(name = "ticket_count", nullable = false)
    private Integer ticketCount;

    @Column(nullable = false)
    private Integer subtotal;

    @Column(name = "convenience_fee", nullable = false)
    @Builder.Default
    private Integer convenienceFee = 30;

    @Column(name = "discount_amount", nullable = false)
    @Builder.Default
    private Integer discountAmount = 0;

    @Column(name = "promo_code", length = 40)
    private String promoCode;

    @Column(name = "final_amount", nullable = false)
    private Integer finalAmount;

    @Column(name = "payment_method", nullable = false, length = 60)
    private String paymentMethod;

    @Column(name = "booking_status", nullable = false, length = 30)
    @Builder.Default
    private String bookingStatus = "Confirmed";

    @Column(name = "qr_payload", nullable = false, length = 500)
    private String qrPayload;

    @Column(name = "booked_at", updatable = false)
    private Instant bookedAt;

    @PrePersist
    void onCreate() {
        if (bookedAt == null) bookedAt = Instant.now();
    }
}
