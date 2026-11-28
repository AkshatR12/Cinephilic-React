package com.example.cinephilic.movies;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public final class MovieDtos {

    private MovieDtos() {}

    public record CastMemberResponse(Long id, String name, String character, String photo) {
        public static CastMemberResponse from(CastMember c) {
            return new CastMemberResponse(c.getId(), c.getName(), c.getCharacterName(), c.getPhotoUrl());
        }
    }

    public record MovieResponse(
            Long id, String title, String tagline, String category, List<String> genre,
            String language, BigDecimal rating, String runtime, @JsonProperty("year") Integer releaseYear,
            String releaseDate, Integer price, String status, String format, String overview,
            @JsonProperty("poster_path") String posterPath,
            @JsonProperty("banner_path") String bannerPath,
            @JsonProperty("backdrop_path") String backdropPath,
            String director, @JsonProperty("trailer_key") String trailerKey,
            List<CastMemberResponse> cast
    ) {
        public static MovieResponse from(Movie m, boolean includeCast) {
            List<CastMemberResponse> castList = includeCast && m.getCast() != null
                    ? m.getCast().stream().map(CastMemberResponse::from).toList()
                    : null;
            return new MovieResponse(
                    m.getId(), m.getTitle(), m.getTagline(), m.getCategory(),
                    m.getGenres() != null ? List.copyOf(m.getGenres()) : List.of(),
                    m.getLanguage(), m.getRating(), m.getRuntime(), m.getReleaseYear(),
                    m.getReleaseDate(), m.getPrice(), m.getStatus(), m.getFormat(), m.getOverview(),
                    m.getPosterPath(), m.getBannerPath(), m.getBackdropPath(),
                    m.getDirector(), m.getTrailerKey(), castList
            );
        }
    }

    public record MovieFiltersResponse(List<String> categories, List<String> genres, List<String> languages) {}

    public record MovieUpsertRequest(
            @NotBlank String title, String tagline, @NotBlank String category, @NotBlank String language,
            @DecimalMin("0.0") @DecimalMax("10.0") BigDecimal rating, String runtime, Integer year,
            String releaseDate, @NotNull @Min(1) Integer price, @NotBlank String status, String format,
            String overview, String posterPath, String bannerPath, String backdropPath,
            String director, String trailerKey, List<String> genres
    ) {}

    public record CastCreateRequest(@NotBlank String name, @NotBlank String character, String photo, Integer displayOrder) {}
}
