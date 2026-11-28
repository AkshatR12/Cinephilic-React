package com.example.cinephilic.shows;

import com.example.cinephilic.theatres.Theatre;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ShowDtos {

    private ShowDtos() {}

    public record ShowResponse(
            Long id, Long movieId, String movieTitle, String moviePoster,
            String theatreId, String theatreName, String theatreCity,
            String screenName, LocalDate showDate, String showTime, String format,
            Integer basePrice, Integer execPrice, Integer vipPrice, Integer clubPrice, String status
    ) {
        public static ShowResponse from(Show s) {
            Theatre t = s.getTheatre();
            return new ShowResponse(
                    s.getId(), s.getMovie().getId(), s.getMovie().getTitle(), s.getMovie().getPosterPath(),
                    t.getId(), t.getName(), t.getCity(), s.getScreenName(), s.getShowDate(), s.getShowTime(),
                    s.getFormat(), s.getBasePrice(), t.getExecPrice(), t.getVipPrice(), t.getClubPrice(), s.getStatus()
            );
        }
    }

    public record SeatResponse(
            String seatCode, String row, Integer number, String tier,
            Integer price, String status, boolean lockedByCurrentUser, Instant lockedUntil
    ) {
        public static SeatResponse from(ShowSeat ss, Long currentUserId) {
            String code = ss.getSeatCode();
            boolean mine = "LOCKED".equals(ss.getStatus()) && currentUserId != null && currentUserId.equals(ss.getLockedByUserId());
            return new SeatResponse(code, code.substring(0, 1), Integer.parseInt(code.substring(1)),
                    ss.getTier(), ss.getPrice(), ss.getStatus(), mine, ss.getLockedUntil());
        }
    }

    public record SeatMapResponse(ShowResponse show, List<SeatResponse> seats, long availableCount, long lockedCount, long bookedCount) {}

    public record SeatLockRequest(@NotEmpty @Size(max = 10) List<String> seatCodes) {}

    public record SeatLockResponse(Long showId, List<String> seatCodes, Integer totalAmount, Instant lockedUntil) {}

    public record ShowUpsertRequest(
            @NotNull Long movieId,
            @NotBlank String theatreId,
            @NotBlank String screenName,
            @NotNull LocalDate showDate,
            @NotBlank String showTime,
            @NotBlank String format,
            @NotNull @Min(1) Integer basePrice,
            String status
    ) {}
}
