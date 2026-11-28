package com.example.cinephilic.admin;

import com.example.cinephilic.bookings.BookingDtos.BookingResponse;

import java.util.List;

public record DashboardStatsResponse(
        long totalRevenue,
        long totalTicketsSold,
        long totalMovies,
        long totalTheatres,
        long totalShows,
        long totalUsers,
        long openSupportTickets,
        List<BookingResponse> recentBookings
) {}
