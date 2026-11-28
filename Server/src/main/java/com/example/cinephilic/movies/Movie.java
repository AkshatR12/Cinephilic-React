package com.example.cinephilic.movies;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "movies")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 350)
    private String tagline;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, length = 150)
    private String language;

    @Column(precision = 3, scale = 1)
    private BigDecimal rating;

    @Column(length = 40)
    private String runtime;

    @Column(name = "release_year")
    private Integer releaseYear;

    @Column(name = "release_date", length = 60)
    private String releaseDate;

    @Column(nullable = false)
    private Integer price;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(length = 150)
    private String format;

    @Column(columnDefinition = "TEXT")
    private String overview;

    @Column(name = "poster_path", length = 500)
    private String posterPath;

    @Column(name = "banner_path", length = 500)
    private String bannerPath;

    @Column(name = "backdrop_path", length = 500)
    private String backdropPath;

    @Column(length = 150)
    private String director;

    @Column(name = "trailer_key", length = 80)
    private String trailerKey;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "movie_genres", joinColumns = @JoinColumn(name = "movie_id"))
    @Column(name = "genre", length = 60)
    @Builder.Default
    private Set<String> genres = new LinkedHashSet<>();

    @OneToMany(mappedBy = "movie", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<CastMember> cast = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;
}
