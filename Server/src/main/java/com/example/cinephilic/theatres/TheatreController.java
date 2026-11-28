package com.example.cinephilic.theatres;

import com.example.cinephilic.common.ApiResponse;
import com.example.cinephilic.theatres.TheatreDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TheatreController {

    private final TheatreService theatreService;

    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<List<String>>> getCities() {
        return ResponseEntity.ok(ApiResponse.ok("Cities fetched", theatreService.getAllCities()));
    }

    @GetMapping("/theatres")
    public ResponseEntity<ApiResponse<List<TheatreResponse>>> getTheatres(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Long movieId
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Theatres fetched", theatreService.getTheatres(city, movieId)));
    }

    @PostMapping("/admin/theatres")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TheatreResponse>> create(@Valid @RequestBody TheatreUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Theatre created", theatreService.createTheatre(request)));
    }

    @PutMapping("/admin/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TheatreResponse>> update(@PathVariable String id, @Valid @RequestBody TheatreUpsertRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Theatre updated", theatreService.updateTheatre(id, request)));
    }

    @DeleteMapping("/admin/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        theatreService.deleteTheatre(id);
        return ResponseEntity.ok(ApiResponse.ok("Theatre deleted", null));
    }
}
