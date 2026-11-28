package com.example.cinephilic.shows;

import com.example.cinephilic.auth.UserPrincipal;
import com.example.cinephilic.common.ApiResponse;
import com.example.cinephilic.shows.ShowDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ShowController {

    private final ShowService showService;

    @GetMapping("/shows")
    public ResponseEntity<ApiResponse<List<ShowResponse>>> getShows(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) String theatreId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Shows fetched", showService.getShows(movieId, theatreId, date)));
    }

    @GetMapping("/shows/{showId}")
    public ResponseEntity<ApiResponse<ShowResponse>> getShowById(@PathVariable Long showId) {
        return ResponseEntity.ok(ApiResponse.ok("Show fetched", showService.getShowById(showId)));
    }

    @GetMapping("/shows/resolve")
    public ResponseEntity<ApiResponse<SeatMapResponse>> resolveShowSeats(
            @RequestParam(required = false) Long showId,
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) String theatreId,
            @RequestParam(required = false) String time,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Long userId = principal != null ? principal.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok("Seat map resolved",
                showService.resolveSeatMap(showId, movieId, theatreId, time, userId)));
    }

    @GetMapping("/shows/{showId}/seats")
    public ResponseEntity<ApiResponse<SeatMapResponse>> getSeatMap(
            @PathVariable Long showId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Seat map fetched",
                showService.getSeatMap(showId, principal != null ? principal.getId() : null)));
    }

    @PostMapping("/shows/{showId}/seats/lock")
    public ResponseEntity<ApiResponse<SeatLockResponse>> lockSeats(
            @PathVariable Long showId,
            @Valid @RequestBody SeatLockRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Seats locked", showService.lockSeats(showId, principal.getId(), request.seatCodes())));
    }

    @PostMapping("/shows/{showId}/seats/release")
    public ResponseEntity<ApiResponse<Void>> releaseSeats(
            @PathVariable Long showId,
            @Valid @RequestBody SeatLockRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        showService.releaseSeats(showId, principal.getId(), request.seatCodes());
        return ResponseEntity.ok(ApiResponse.ok("Seats released", null));
    }

    @PostMapping("/admin/shows")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShowResponse>> create(@Valid @RequestBody ShowUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Show created", showService.createShow(request)));
    }

    @PutMapping("/admin/shows/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShowResponse>> update(@PathVariable Long id, @Valid @RequestBody ShowUpsertRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Show updated", showService.updateShow(id, request)));
    }

    @DeleteMapping("/admin/shows/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        showService.deleteShow(id);
        return ResponseEntity.ok(ApiResponse.ok("Show deleted", null));
    }
}
