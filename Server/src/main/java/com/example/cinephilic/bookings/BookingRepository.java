package com.example.cinephilic.bookings;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b JOIN FETCH b.show s JOIN FETCH s.movie JOIN FETCH s.theatre JOIN FETCH b.user " +
           "WHERE b.user.id = :userId ORDER BY b.bookedAt DESC")
    List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.show s JOIN FETCH s.movie JOIN FETCH s.theatre JOIN FETCH b.user " +
           "WHERE b.bookingRef = :bookingRef")
    Optional<Booking> findByBookingRefWithDetails(@Param("bookingRef") String bookingRef);

    @Query("SELECT b FROM Booking b JOIN FETCH b.show s JOIN FETCH s.movie JOIN FETCH s.theatre JOIN FETCH b.user " +
           "ORDER BY b.bookedAt DESC")
    List<Booking> findAllWithDetails();

    @Query("SELECT COALESCE(SUM(b.finalAmount), 0) FROM Booking b WHERE b.bookingStatus <> 'Cancelled (Refunded)'")
    Long sumConfirmedRevenue();

    @Query("SELECT COALESCE(SUM(b.ticketCount), 0) FROM Booking b WHERE b.bookingStatus <> 'Cancelled (Refunded)'")
    Long sumConfirmedTickets();
}
