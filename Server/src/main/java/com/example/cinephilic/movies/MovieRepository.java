package com.example.cinephilic.movies;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long> {

    @Query("SELECT DISTINCT m FROM Movie m LEFT JOIN FETCH m.genres")
    List<Movie> findAllWithGenres();

    @Query("SELECT DISTINCT m FROM Movie m LEFT JOIN FETCH m.genres LEFT JOIN FETCH m.cast WHERE m.id = :id")
    Optional<Movie> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT DISTINCT m FROM Movie m LEFT JOIN FETCH m.genres WHERE m.bannerPath IS NOT NULL AND m.bannerPath <> '' ORDER BY m.rating DESC")
    List<Movie> findFeaturedWithGenres();

    @Query(value = "SELECT DISTINCT genre FROM movie_genres ORDER BY genre ASC", nativeQuery = true)
    List<String> findAllDistinctGenres();

    @Query(value = "SELECT DISTINCT category FROM movies ORDER BY category ASC", nativeQuery = true)
    List<String> findAllDistinctCategories();
}
