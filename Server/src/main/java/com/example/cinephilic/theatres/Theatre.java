package com.example.cinephilic.theatres;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "theatres")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Theatre {

    @Id
    @Column(length = 32)
    private String id;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 255)
    private String location;

    @Column(nullable = false, length = 150)
    private String format;

    @Column(name = "distance_label", length = 40)
    private String distanceLabel;

    @Column(name = "exec_price", nullable = false)
    private Integer execPrice;

    @Column(name = "vip_price", nullable = false)
    private Integer vipPrice;

    @Column(name = "club_price", nullable = false)
    private Integer clubPrice;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
