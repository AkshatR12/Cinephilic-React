package com.example.cinephilic.movies;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "movie_cast")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CastMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "movie_id", nullable = false)
    private Movie movie;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "character_name", nullable = false, length = 180)
    private String characterName;

    @Column(name = "photo_url", columnDefinition = "TEXT")
    private String photoUrl;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;
}
