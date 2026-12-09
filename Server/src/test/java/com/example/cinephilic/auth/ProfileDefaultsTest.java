package com.example.cinephilic.auth;

import com.example.cinephilic.auth.AuthDtos.AuthResponse;
import com.example.cinephilic.auth.AuthDtos.LoginRequest;
import com.example.cinephilic.auth.AuthDtos.RegisterRequest;
import com.example.cinephilic.users.User;
import com.example.cinephilic.users.UserDtos.UserProfile;
import com.example.cinephilic.users.UserDtos.UpdateProfileRequest;
import com.example.cinephilic.users.OtpVerificationRepository;
import com.example.cinephilic.users.UserRepository;
import com.example.cinephilic.users.UserService;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProfileDefaultsTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private OtpVerificationRepository otpRepository;

    @Mock
    private UserService userService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registrationLeavesUnprovidedProfileFieldsUnset() {
        when(userRepository.existsByEmailIgnoreCase("new@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtService.generateAccessToken(any(UserPrincipal.class))).thenReturn("access-token");
        when(jwtService.generateRefreshToken(any(UserPrincipal.class))).thenReturn("refresh-token");

        AuthResponse response = authService.register(
                new RegisterRequest("New User", "New@Example.com", "password123", null, null)
        );
        UserProfile profile = response.user();

        assertEquals("New User", profile.name());
        assertEquals("new@example.com", profile.email());
        assertNull(profile.phone());
        assertNull(profile.city());
        assertNull(profile.gender());
        assertNull(profile.dob());
        assertNull(profile.maritalStatus());
        assertNull(profile.addressLine());
        assertNull(profile.preferredLanguage());
        assertNull(profile.preferredFormat());
        assertNull(profile.bio());
    }

    @Test
    void loginReturnsTheSavedProfile() {
        User existing = User.builder()
                .id(1L)
                .name("Saved User")
                .email("saved@example.com")
                .passwordHash("encoded-password")
                .build();
        when(authenticationManager.authenticate(any(Authentication.class)))
                .thenReturn(mock(Authentication.class));
        when(userRepository.findByEmailIgnoreCase("saved@example.com")).thenReturn(Optional.of(existing));
        when(jwtService.generateAccessToken(any(UserPrincipal.class))).thenReturn("access-token");
        when(jwtService.generateRefreshToken(any(UserPrincipal.class))).thenReturn("refresh-token");

        AuthResponse response = authService.login(new LoginRequest("Saved@Example.com", "password123"));

        assertEquals("Saved User", response.user().name());
        assertEquals("saved@example.com", response.user().email());
    }

    @Test
    void blankOptionalUpdatesPreservePreviouslySavedProfileValues() {
        User existing = User.builder()
                .id(1L)
                .name("Saved User")
                .email("saved@example.com")
                .phone("9876543210")
                .city("Chandigarh")
                .gender("Female")
                .dob(LocalDate.of(1995, 6, 12))
                .maritalStatus("Married")
                .addressLine("12 Saved Street")
                .landmark("Central Mall")
                .pincode("160001")
                .stateName("Punjab")
                .preferredLanguage("Punjabi")
                .preferredFormat("2D Standard")
                .bio("Movie fan")
                .build();
        when(userRepository.findById(1L)).thenReturn(java.util.Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        UserService profileService = new UserService(userRepository, otpRepository, passwordEncoder);

        UserProfile profile = profileService.updateProfile(
                1L,
                new UpdateProfileRequest(
                        "Updated Name", "saved@example.com", "", "", "", null, "",
                        "", "", "", "", "", "", "", null, null
                )
        );

        assertEquals("Updated Name", profile.name());
        assertEquals("9876543210", profile.phone());
        assertEquals("Chandigarh", profile.city());
        assertEquals("Female", profile.gender());
        assertEquals(LocalDate.of(1995, 6, 12), profile.dob());
        assertEquals("Married", profile.maritalStatus());
        assertEquals("12 Saved Street", profile.addressLine());
        assertEquals("Central Mall", profile.landmark());
        assertEquals("160001", profile.pincode());
        assertEquals("Punjab", profile.state());
        assertEquals("Punjabi", profile.preferredLanguage());
        assertEquals("2D Standard", profile.preferredFormat());
        assertEquals("Movie fan", profile.bio());
    }
}
