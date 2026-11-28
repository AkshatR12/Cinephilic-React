package com.example.cinephilic.theatres;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TheatreRepository extends JpaRepository<Theatre, String> {
    List<Theatre> findByCityIgnoreCaseOrderByNameAsc(String city);

    @Query("SELECT DISTINCT t.city FROM Theatre t ORDER BY t.city ASC")
    List<String> findAllDistinctCities();
}
