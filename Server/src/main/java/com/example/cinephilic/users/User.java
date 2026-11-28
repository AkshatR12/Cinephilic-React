package com.example.cinephilic.users;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    @Column(length = 30)
    private String phone;

    @Column(length = 80)
    @Builder.Default
    private String city = "Delhi NCR";

    @Column(length = 20)
    @Builder.Default
    private String gender = "Male";

    private LocalDate dob;

    @Column(name = "marital_status", length = 30)
    @Builder.Default
    private String maritalStatus = "Single";

    @Column(name = "address_line", length = 255)
    private String addressLine;

    @Column(length = 150)
    private String landmark;

    @Column(length = 12)
    private String pincode;

    @Column(name = "state_name", length = 80)
    private String stateName;

    @Column(name = "preferred_language", length = 80)
    @Builder.Default
    private String preferredLanguage = "Hindi";

    @Column(name = "preferred_format", length = 80)
    @Builder.Default
    private String preferredFormat = "IMAX 3D";

    @Column(length = 300)
    private String bio;

    @Column(name = "avatar_url", length = 500)
    @Builder.Default
    private String avatarUrl = "assets/images/avatars/avatar_1.png";

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String role = "ROLE_USER";

    @Column(name = "auth_provider", nullable = false, length = 30)
    @Builder.Default
    private String authProvider = "LOCAL";

    @Column(name = "wallet_balance", nullable = false)
    @Builder.Default
    private Integer walletBalance = 450;

    @Column(name = "reward_points", nullable = false)
    @Builder.Default
    private Integer rewardPoints = 1280;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = updatedAt = Instant.now();
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
