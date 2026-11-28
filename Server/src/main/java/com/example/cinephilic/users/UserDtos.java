package com.example.cinephilic.users;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class UserDtos {

    private UserDtos() {}

    public record UserProfile(
            Long id, String name, String email, String phone, String city, String gender,
            LocalDate dob, String maritalStatus, String addressLine, String landmark,
            String pincode, String state, String preferredLanguage, String preferredFormat, String bio,
            String avatar, String role, String authMethod,
            Integer walletBalance, Integer rewardPoints, Instant joinedAt
    ) {
        public static UserProfile from(User u) {
            return new UserProfile(
                    u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getCity(),
                    u.getGender(), u.getDob(), u.getMaritalStatus(), u.getAddressLine(),
                    u.getLandmark(), u.getPincode(), u.getStateName(), u.getPreferredLanguage(),
                    u.getPreferredFormat(), u.getBio(), u.getAvatarUrl(), u.getRole(),
                    u.getAuthProvider(), u.getWalletBalance(), u.getRewardPoints(), u.getCreatedAt()
            );
        }
    }

    public record OtpSendRequest(@NotBlank @Email String email) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OtpSendResponse(String targetEmail, Integer expiresInSeconds, String demoOtp) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email String email,
            @Size(max = 30) String phone,
            @Size(max = 80) String city,
            @Size(max = 20) String gender,
            LocalDate dob,
            @Size(max = 30) String maritalStatus,
            @Size(max = 255) String addressLine,
            @Size(max = 150) String landmark,
            @Size(max = 12) String pincode,
            @Size(max = 80) String state,
            @Size(max = 80) String preferredLanguage,
            @Size(max = 80) String preferredFormat,
            @Size(max = 300) String bio,
            String avatar,
            String otpCode
    ) {}

    public record RoleUpdateRequest(@NotBlank String role) {}
}
