package com.example.cinephilic.admin;

import com.example.cinephilic.bookings.BookingDtos.BookingResponse;
import com.example.cinephilic.bookings.BookingRepository;
import com.example.cinephilic.movies.MovieRepository;
import com.example.cinephilic.shows.ShowRepository;
import com.example.cinephilic.support.SupportTicketRepository;
import com.example.cinephilic.theatres.TheatreRepository;
import com.example.cinephilic.users.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final BookingRepository bookingRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final ShowRepository showRepository;
    private final UserRepository userRepository;
    private final SupportTicketRepository supportTicketRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        List<BookingResponse> recent = bookingRepository.findAllWithDetails().stream()
                .limit(10)
                .map(BookingResponse::from)
                .toList();

        return new DashboardStatsResponse(
                bookingRepository.sumConfirmedRevenue(),
                bookingRepository.sumConfirmedTickets(),
                movieRepository.count(),
                theatreRepository.count(),
                showRepository.count(),
                userRepository.count(),
                supportTicketRepository.countByStatus("OPEN"),
                recent
        );
    }
}
