package com.example.cinephilic.shows;

import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.movies.Movie;
import com.example.cinephilic.movies.MovieRepository;
import com.example.cinephilic.shows.ShowDtos.*;
import com.example.cinephilic.theatres.Theatre;
import com.example.cinephilic.theatres.TheatreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ShowService {

    private static final List<String> RECLINER_ROWS = List.of("A", "B");
    private static final List<String> EXEC_ROWS = List.of("C", "D", "E", "F", "G");
    private static final List<String> CLUB_ROWS = List.of("H", "I", "J", "K", "L");

    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;

    @Value("${app.seat-lock-minutes:8}")
    private long seatLockMinutes;

    @Transactional(readOnly = true)
    public List<ShowResponse> getShows(Long movieId, String theatreId, LocalDate date) {
        String cleanTheatre = (theatreId != null && !theatreId.isBlank()) ? theatreId.trim() : null;
        return showRepository.findFilteredShows(movieId, cleanTheatre, date).stream().map(ShowResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ShowResponse getShowById(Long showId) {
        return ShowResponse.from(findShowWithDetails(showId));
    }

    @Transactional
    public SeatMapResponse resolveSeatMap(Long showId, Long movieId, String theatreId, String showTime, Long currentUserId) {
        if (showId != null) {
            return getSeatMap(showId, currentUserId);
        }
        Long targetMovieId = movieId != null ? movieId : 101L;
        String targetTheatreId = (theatreId != null && !theatreId.isBlank()) ? theatreId.trim() : "th-1";
        String targetTime = (showTime != null && !showTime.isBlank()) ? showTime.trim() : "06:45 PM";

        List<Show> existing = showRepository.findMatchingShows(targetMovieId, targetTheatreId, targetTime);
        Show resolved;
        if (!existing.isEmpty()) {
            resolved = existing.getFirst();
        } else {
            Movie movie = movieRepository.findById(targetMovieId)
                    .orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + targetMovieId));
            Theatre theatre = theatreRepository.findById(targetTheatreId)
                    .orElseThrow(() -> new ResourceNotFoundException("Theatre not found: " + targetTheatreId));
            resolved = showRepository.save(Show.builder()
                    .movie(movie)
                    .theatre(theatre)
                    .screenName("Screen 1 (" + theatre.getFormat().split("•")[0].trim() + ")")
                    .showDate(LocalDate.now())
                    .showTime(targetTime)
                    .format(theatre.getFormat())
                    .basePrice(theatre.getExecPrice())
                    .status("AVAILABLE")
                    .build());
        }
        return getSeatMap(resolved.getId(), currentUserId);
    }

    public Show findShowWithDetails(Long showId) {
        return showRepository.findByIdWithMovieAndTheatre(showId)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found: " + showId));
    }

    @Transactional
    public SeatMapResponse getSeatMap(Long showId, Long currentUserId) {
        Show show = findShowWithDetails(showId);
        ensureSeatsInitialized(show);
        showSeatRepository.releaseExpiredLocksForShow(showId, Instant.now());

        List<SeatResponse> seats = showSeatRepository.findByShowIdOrderByIdAsc(showId).stream()
                .map(ss -> SeatResponse.from(ss, currentUserId)).toList();

        long avail = seats.stream().filter(s -> "AVAILABLE".equals(s.status())).count();
        long locked = seats.stream().filter(s -> "LOCKED".equals(s.status())).count();
        long booked = seats.stream().filter(s -> "BOOKED".equals(s.status())).count();
        return new SeatMapResponse(ShowResponse.from(show), seats, avail, locked, booked);
    }

    @Transactional
    public SeatLockResponse lockSeats(Long showId, Long userId, List<String> seatCodes) {
        Show show = findShowWithDetails(showId);
        List<ShowSeat> reserved = reserveSeats(show, userId, seatCodes, false);
        int total = reserved.stream().mapToInt(ShowSeat::getPrice).sum();
        return new SeatLockResponse(showId, reserved.stream().map(ShowSeat::getSeatCode).toList(),
                total, reserved.getFirst().getLockedUntil());
    }

    /** Shared pessimistic seat reservation helper used by both temporary locking and booking checkout. */
    @Transactional
    public List<ShowSeat> reserveSeats(Show show, Long userId, List<String> rawCodes, boolean permanentBook) {
        ensureSeatsInitialized(show);
        List<String> codes = rawCodes.stream().filter(Objects::nonNull).map(s -> s.trim().toUpperCase()).distinct().toList();
        if (codes.isEmpty() || codes.size() > 10) {
            throw new IllegalArgumentException("Select between 1 and 10 valid seats");
        }

        Instant now = Instant.now();
        showSeatRepository.releaseExpiredLocksForShow(show.getId(), now);
        List<ShowSeat> targetSeats = showSeatRepository.findForUpdate(show.getId(), codes);
        if (targetSeats.size() != codes.size()) {
            throw new IllegalArgumentException("One or more requested seat codes are invalid");
        }

        for (ShowSeat seat : targetSeats) {
            if ("BOOKED".equals(seat.getStatus())) {
                throw new ConflictException("Seat " + seat.getSeatCode() + " is already booked");
            }
            if ("LOCKED".equals(seat.getStatus()) && seat.getLockedUntil() != null
                    && seat.getLockedUntil().isAfter(now) && !Objects.equals(seat.getLockedByUserId(), userId)) {
                throw new ConflictException("Seat " + seat.getSeatCode() + " is held by another customer");
            }
        }

        Instant lockedUntil = permanentBook ? null : now.plus(seatLockMinutes, ChronoUnit.MINUTES);
        for (ShowSeat seat : targetSeats) {
            seat.setStatus(permanentBook ? "BOOKED" : "LOCKED");
            seat.setLockedByUserId(permanentBook ? null : userId);
            seat.setLockedUntil(lockedUntil);
        }
        return showSeatRepository.saveAll(targetSeats);
    }

    @Transactional
    public void releaseSeats(Long showId, Long userId, List<String> rawCodes) {
        List<String> codes = rawCodes.stream().filter(Objects::nonNull).map(s -> s.trim().toUpperCase()).distinct().toList();
        if (codes.isEmpty()) return;
        List<ShowSeat> seats = showSeatRepository.findForUpdate(showId, codes);
        for (ShowSeat seat : seats) {
            if ("LOCKED".equals(seat.getStatus()) && Objects.equals(seat.getLockedByUserId(), userId)) {
                seat.setStatus("AVAILABLE");
                seat.setLockedByUserId(null);
                seat.setLockedUntil(null);
            }
        }
        showSeatRepository.saveAll(seats);
    }

    @Transactional
    public void freeBookedSeats(Long showId, List<String> seatCodes) {
        if (seatCodes.isEmpty()) return;
        List<ShowSeat> seats = showSeatRepository.findForUpdate(showId, seatCodes);
        for (ShowSeat seat : seats) {
            seat.setStatus("AVAILABLE");
            seat.setLockedByUserId(null);
            seat.setLockedUntil(null);
        }
        showSeatRepository.saveAll(seats);
    }

    @Transactional
    public ShowResponse createShow(ShowUpsertRequest req) {
        Show saved = showRepository.save(buildOrUpdateShow(new Show(), req));
        ensureSeatsInitialized(saved);
        return ShowResponse.from(saved);
    }

    @Transactional
    public ShowResponse updateShow(Long id, ShowUpsertRequest req) {
        Show show = findShowWithDetails(id);
        return ShowResponse.from(showRepository.save(buildOrUpdateShow(show, req)));
    }

    @Transactional
    public void deleteShow(Long id) {
        if (!showRepository.existsById(id)) throw new ResourceNotFoundException("Show not found: " + id);
        showRepository.deleteById(id);
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void cleanupExpiredLocks() {
        showSeatRepository.releaseAllExpiredLocks(Instant.now());
    }

    private Show buildOrUpdateShow(Show show, ShowUpsertRequest req) {
        Movie movie = movieRepository.findById(req.movieId()).orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + req.movieId()));
        Theatre theatre = theatreRepository.findById(req.theatreId().trim()).orElseThrow(() -> new ResourceNotFoundException("Theatre not found: " + req.theatreId()));
        show.setMovie(movie);
        show.setTheatre(theatre);
        show.setScreenName(req.screenName().trim());
        show.setShowDate(req.showDate());
        show.setShowTime(req.showTime().trim());
        show.setFormat(req.format().trim());
        show.setBasePrice(req.basePrice());
        if (req.status() != null && !req.status().isBlank()) show.setStatus(req.status().trim());
        return show;
    }

    private void ensureSeatsInitialized(Show show) {
        if (showSeatRepository.existsByShowId(show.getId())) return;
        Theatre t = show.getTheatre();
        int vip = t.getVipPrice() != null ? t.getVipPrice() : 480;
        int exec = t.getExecPrice() != null ? t.getExecPrice() : 320;
        int club = t.getClubPrice() != null ? t.getClubPrice() : 240;

        List<ShowSeat> seats = new ArrayList<>(264);
        addRows(seats, show, RECLINER_ROWS, "RECLINER", vip);
        addRows(seats, show, EXEC_ROWS, "EXECUTIVE", exec);
        addRows(seats, show, CLUB_ROWS, "CLUB", club);
        showSeatRepository.saveAll(seats);
    }

    private void addRows(List<ShowSeat> seats, Show show, List<String> rows, String tier, int price) {
        for (String row : rows) {
            for (int num = 1; num <= 22; num++) {
                seats.add(ShowSeat.builder().show(show).seatCode(row + num).tier(tier).price(price).build());
            }
        }
    }
}
