package com.example.cinephilic.shows;

import com.example.cinephilic.movies.Movie;
import com.example.cinephilic.theatres.Theatre;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "shows")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Show {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "movie_id", nullable = false)
    private Movie movie;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "theatre_id", nullable = false)
    private Theatre theatre;

    @Column(name = "screen_name", nullable = false, length = 80)
    @Builder.Default
    private String screenName = "Screen 1";

    @Column(name = "show_date", nullable = false)
    private LocalDate showDate;

    @Column(name = "show_time", nullable = false, length = 20)
    private String showTime;

    @Column(nullable = false, length = 80)
    private String format;

    @Column(name = "base_price", nullable = false)
    private Integer basePrice;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "AVAILABLE";
}
