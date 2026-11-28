package com.example.cinephilic.movies;

import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.movies.MovieDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MovieService {

    private final MovieRepository movieRepository;

    @Transactional(readOnly = true)
    public List<MovieResponse> getMovies(String category, String status, String genre, String language, String q, String sort) {
        String cat = norm(category), st = norm(status), gen = norm(genre), lang = norm(language), query = norm(q);
        return movieRepository.findAllWithGenres().stream()
                .filter(m -> isAll(cat) || eq(m.getCategory(), cat))
                .filter(m -> isAll(st) || eq(m.getStatus(), st))
                .filter(m -> isAll(gen) || (m.getGenres() != null && m.getGenres().stream().anyMatch(g -> eq(g, gen))))
                .filter(m -> matchesLanguage(m, lang))
                .filter(m -> query == null || contains(m.getTitle(), query) || contains(m.getOverview(), query) || contains(m.getDirector(), query))
                .sorted(buildComparator(sort))
                .map(m -> MovieResponse.from(m, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MovieResponse> getFeaturedMovies() {
        return movieRepository.findFeaturedWithGenres().stream().limit(8).map(m -> MovieResponse.from(m, false)).toList();
    }

    @Transactional(readOnly = true)
    public MovieResponse getMovieById(Long id) {
        return MovieResponse.from(movieRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + id)), true);
    }

    @Transactional(readOnly = true)
    public MovieFiltersResponse getFilterOptions() {
        Set<String> langs = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        movieRepository.findAll().forEach(m -> {
            if (m.getLanguage() != null) {
                Arrays.stream(m.getLanguage().split("•")).map(String::trim).filter(s -> !s.isEmpty()).forEach(langs::add);
            }
        });
        return new MovieFiltersResponse(movieRepository.findAllDistinctCategories(), movieRepository.findAllDistinctGenres(), List.copyOf(langs));
    }

    @Transactional
    public MovieResponse createMovie(MovieUpsertRequest req) {
        Movie movie = new Movie();
        applyFields(movie, req);
        movie.setCreatedAt(Instant.now());
        movie.setUpdatedAt(Instant.now());
        return MovieResponse.from(movieRepository.save(movie), true);
    }

    @Transactional
    public MovieResponse updateMovie(Long id, MovieUpsertRequest req) {
        Movie movie = movieRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + id));
        applyFields(movie, req);
        movie.setUpdatedAt(Instant.now());
        return MovieResponse.from(movieRepository.save(movie), true);
    }

    @Transactional
    public void deleteMovie(Long id) {
        if (!movieRepository.existsById(id)) throw new ResourceNotFoundException("Movie not found: " + id);
        movieRepository.deleteById(id);
    }

    @Transactional
    public MovieResponse addCastMember(Long movieId, CastCreateRequest req) {
        Movie movie = movieRepository.findByIdWithDetails(movieId)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + movieId));
        movie.getCast().add(CastMember.builder()
                .movie(movie).name(req.name().trim()).characterName(req.character().trim())
                .photoUrl(req.photo() != null ? req.photo().trim() : "assets/images/avatars/avatar_1.png")
                .displayOrder(req.displayOrder() != null ? req.displayOrder() : movie.getCast().size() + 1)
                .build());
        return MovieResponse.from(movieRepository.save(movie), true);
    }

    private void applyFields(Movie m, MovieUpsertRequest req) {
        m.setTitle(req.title().trim());
        m.setTagline(req.tagline());
        m.setCategory(req.category().trim().toLowerCase());
        m.setLanguage(req.language().trim());
        m.setRating(req.rating() != null ? req.rating() : BigDecimal.valueOf(8.0));
        m.setRuntime(req.runtime());
        m.setReleaseYear(req.year());
        m.setReleaseDate(req.releaseDate());
        m.setPrice(req.price());
        m.setStatus(req.status().trim());
        m.setFormat(req.format());
        m.setOverview(req.overview());
        m.setPosterPath(req.posterPath());
        m.setBannerPath(req.bannerPath());
        m.setBackdropPath(req.backdropPath());
        m.setDirector(req.director());
        m.setTrailerKey(req.trailerKey());
        if (req.genres() != null) {
            Set<String> genres = new LinkedHashSet<>();
            req.genres().stream().filter(g -> g != null && !g.isBlank()).map(String::trim).forEach(genres::add);
            m.setGenres(genres);
        }
    }

    private boolean matchesLanguage(Movie m, String lang) {
        if (isAll(lang)) return true;
        if (m.getLanguage() == null) return false;
        String ml = m.getLanguage().toLowerCase(Locale.ROOT);
        return ml.contains(lang) || ("en".equals(lang) && ml.contains("english")) || ("hi".equals(lang) && ml.contains("hindi"));
    }

    private Comparator<Movie> buildComparator(String sort) {
        if ("title-asc".equalsIgnoreCase(sort)) return Comparator.comparing(Movie::getTitle, String.CASE_INSENSITIVE_ORDER);
        if ("price-asc".equalsIgnoreCase(sort)) return Comparator.comparing(m -> m.getPrice() != null ? m.getPrice() : 280);
        return Comparator.comparing((Movie m) -> m.getRating() != null ? m.getRating().doubleValue() : 0.0).reversed();
    }

    private String norm(String v) { return (v == null || v.isBlank()) ? null : v.trim().toLowerCase(Locale.ROOT); }
    private boolean isAll(String v) { return v == null || "all".equals(v); }
    private boolean eq(String a, String b) { return a != null && a.equalsIgnoreCase(b); }
    private boolean contains(String s, String q) { return s != null && s.toLowerCase(Locale.ROOT).contains(q); }
}
