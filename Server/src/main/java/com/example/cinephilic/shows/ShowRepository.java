package com.example.cinephilic.shows;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ShowRepository extends JpaRepository<Show, Long> {

    @Query("SELECT s FROM Show s JOIN FETCH s.movie JOIN FETCH s.theatre WHERE s.id = :id")
    Optional<Show> findByIdWithMovieAndTheatre(@Param("id") Long id);

    @Query("SELECT s FROM Show s JOIN FETCH s.movie JOIN FETCH s.theatre " +
           "WHERE (:movieId IS NULL OR s.movie.id = :movieId) " +
           "AND (:theatreId IS NULL OR s.theatre.id = :theatreId) " +
           "AND (:showDate IS NULL OR s.showDate = :showDate) " +
           "ORDER BY s.showDate ASC, s.id ASC")
    List<Show> findFilteredShows(
            @Param("movieId") Long movieId,
            @Param("theatreId") String theatreId,
            @Param("showDate") LocalDate showDate
    );

    List<Show> findByMovieIdAndTheatreId(Long movieId, String theatreId);

    @Query("SELECT s FROM Show s JOIN FETCH s.movie JOIN FETCH s.theatre " +
           "WHERE s.movie.id = :movieId AND s.theatre.id = :theatreId AND s.showTime = :showTime " +
           "ORDER BY s.showDate ASC, s.id ASC")
    List<Show> findMatchingShows(
            @Param("movieId") Long movieId,
            @Param("theatreId") String theatreId,
            @Param("showTime") String showTime
    );
}
