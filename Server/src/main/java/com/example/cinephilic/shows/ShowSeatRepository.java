package com.example.cinephilic.shows;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ShowSeatRepository extends JpaRepository<ShowSeat, Long> {

    List<ShowSeat> findByShowIdOrderByIdAsc(Long showId);

    boolean existsByShowId(Long showId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT ss FROM ShowSeat ss WHERE ss.show.id = :showId AND ss.seatCode IN :seatCodes")
    List<ShowSeat> findForUpdate(@Param("showId") Long showId, @Param("seatCodes") List<String> seatCodes);

    @Modifying
    @Query("UPDATE ShowSeat ss SET ss.status = 'AVAILABLE', ss.lockedByUserId = NULL, ss.lockedUntil = NULL " +
           "WHERE ss.show.id = :showId AND ss.status = 'LOCKED' AND ss.lockedUntil < :now")
    int releaseExpiredLocksForShow(@Param("showId") Long showId, @Param("now") Instant now);

    @Modifying
    @Query("UPDATE ShowSeat ss SET ss.status = 'AVAILABLE', ss.lockedByUserId = NULL, ss.lockedUntil = NULL " +
           "WHERE ss.status = 'LOCKED' AND ss.lockedUntil < :now")
    int releaseAllExpiredLocks(@Param("now") Instant now);
}
