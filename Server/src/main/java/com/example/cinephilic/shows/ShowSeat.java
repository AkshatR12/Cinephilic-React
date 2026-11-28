package com.example.cinephilic.shows;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "show_seats", uniqueConstraints = @UniqueConstraint(name = "uk_show_seat", columnNames = {"show_id", "seat_code"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShowSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "show_id", nullable = false)
    private Show show;

    @Column(name = "seat_code", nullable = false, length = 10)
    private String seatCode;

    @Column(nullable = false, length = 30)
    private String tier;

    @Column(nullable = false)
    private Integer price;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "AVAILABLE";

    @Column(name = "locked_by_user_id")
    private Long lockedByUserId;

    @Column(name = "locked_until")
    private Instant lockedUntil;
}
