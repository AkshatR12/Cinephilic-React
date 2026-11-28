package com.example.cinephilic.movies;

import com.example.cinephilic.common.ApiResponse;
import com.example.cinephilic.movies.MovieDtos.*;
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
public class MovieController {

    private final MovieService movieService;

    @GetMapping("/movies")
    public ResponseEntity<ApiResponse<List<MovieResponse>>> getMovies(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String q,
            @RequestParam(required = false, defaultValue = "rating-desc") String sort
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Movies fetched", movieService.getMovies(category, status, genre, language, q, sort)));
    }

    @GetMapping("/movies/featured")
    public ResponseEntity<ApiResponse<List<MovieResponse>>> getFeatured() {
        return ResponseEntity.ok(ApiResponse.ok("Featured movies fetched", movieService.getFeaturedMovies()));
    }

    @GetMapping("/movies/filters")
    public ResponseEntity<ApiResponse<MovieFiltersResponse>> getFilters() {
        return ResponseEntity.ok(ApiResponse.ok("Movie filters fetched", movieService.getFilterOptions()));
    }

    @GetMapping("/movies/{id}")
    public ResponseEntity<ApiResponse<MovieResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Movie fetched", movieService.getMovieById(id)));
    }

    @PostMapping("/admin/movies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MovieResponse>> create(@Valid @RequestBody MovieUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Movie created", movieService.createMovie(request)));
    }

    @PutMapping("/admin/movies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MovieResponse>> update(@PathVariable Long id, @Valid @RequestBody MovieUpsertRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Movie updated", movieService.updateMovie(id, request)));
    }

    @DeleteMapping("/admin/movies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        movieService.deleteMovie(id);
        return ResponseEntity.ok(ApiResponse.ok("Movie deleted", null));
    }

    @PostMapping("/admin/movies/{id}/cast")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MovieResponse>> addCast(@PathVariable Long id, @Valid @RequestBody CastCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Cast member added", movieService.addCastMember(id, request)));
    }
}
