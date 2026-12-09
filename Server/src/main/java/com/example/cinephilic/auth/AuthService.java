package com.example.cinephilic.auth;

import com.example.cinephilic.auth.AuthDtos.*;
import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.UnauthorizedException;
import com.example.cinephilic.users.User;
import com.example.cinephilic.users.UserDtos.UserProfile;
import com.example.cinephilic.users.UserRepository;
import com.example.cinephilic.users.UserService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.time.LocalDate;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        User user = userRepository.save(User.builder()
                .name(req.name().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(req.password()))
                .phone(req.phone() != null ? req.phone().trim() : "")
                .city(req.city() != null && !req.city().isBlank() ? req.city().trim() : "Delhi NCR")
                .dob(LocalDate.of(2000, 1, 1))
                .build());
        return issueTokens(user);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse googleSignIn(GoogleAuthRequest req) {
        Map<String, Object> info = verifyGoogleCredentials(req);
        String email = String.valueOf(info.get("email")).trim().toLowerCase();
        String name = info.get("name") != null ? String.valueOf(info.get("name")) : email.split("@")[0];
        String picture = info.get("picture") != null ? String.valueOf(info.get("picture")) : "assets/images/avatars/avatar_1.png";

        User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> userRepository.save(User.builder()
                .name(name).email(email)
                .city(req.city() != null && !req.city().isBlank() ? req.city().trim() : "Delhi NCR")
                .avatarUrl(picture).authProvider("GOOGLE")
                .build()));

        if ("assets/images/avatars/avatar_1.png".equals(user.getAvatarUrl()) && !picture.isBlank()) {
            user.setAvatarUrl(picture);
            user = userRepository.save(user);
        }
        return issueTokens(user);
    }

    public AuthResponse refresh(RefreshTokenRequest req) {
        try {
            if (!jwtService.isRefreshToken(req.refreshToken())) {
                throw new UnauthorizedException("Invalid refresh token");
            }
            User user = userRepository.findByEmailIgnoreCase(jwtService.extractUsername(req.refreshToken()))
                    .orElseThrow(() -> new UnauthorizedException("User not found"));
            if (!jwtService.isTokenValid(req.refreshToken(), new UserPrincipal(user))) {
                throw new UnauthorizedException("Refresh token expired");
            }
            return issueTokens(user);
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new UnauthorizedException("Invalid refresh token");
        }
    }

    @Transactional(readOnly = true)
    public UserProfile getCurrentUser(Long userId) {
        return UserProfile.from(userService.findById(userId));
    }

    private Map<String, Object> verifyGoogleCredentials(GoogleAuthRequest req) {
        if (req.idToken() != null && !req.idToken().isBlank()) {
            return verifyGoogleIdToken(req.idToken().trim());
        }
        if (req.accessToken() != null && !req.accessToken().isBlank()) {
            return verifyGoogleAccessToken(req.accessToken().trim());
        }
        throw new IllegalArgumentException("Either Google idToken or accessToken is required");
    }

    private Map<String, Object> verifyGoogleIdToken(String idToken) {
        Map<String, Object> info = fetchGoogleMap("https://oauth2.googleapis.com/tokeninfo?id_token={token}", idToken, null);
        if (!"true".equalsIgnoreCase(String.valueOf(info.get("email_verified")))) {
            throw new UnauthorizedException("Google email is not verified");
        }
        validateAudience(info.get("aud"));
        return info;
    }

    private Map<String, Object> verifyGoogleAccessToken(String accessToken) {
        if (googleClientId != null && !googleClientId.isBlank()) {
            Map<String, Object> tokenInfo = fetchGoogleMap("https://oauth2.googleapis.com/tokeninfo?access_token={token}", accessToken, null);
            validateAudience(tokenInfo.get("aud"));
        }
        Map<String, Object> userInfo = fetchGoogleMap("https://www.googleapis.com/oauth2/v3/userinfo", null, accessToken);
        Object verified = userInfo.get("email_verified");
        if (verified != null && !"true".equalsIgnoreCase(String.valueOf(verified))) {
            throw new UnauthorizedException("Google email is not verified");
        }
        if (userInfo.get("email") == null) {
            throw new UnauthorizedException("Google account email unavailable");
        }
        return userInfo;
    }

    private Map<String, Object> fetchGoogleMap(String uri, String queryParam, String bearerToken) {
        try {
            var spec = bearerToken != null
                    ? RestClient.create().get().uri(uri).header("Authorization", "Bearer " + bearerToken)
                    : RestClient.create().get().uri(uri, queryParam);
            Map<String, Object> body = spec.retrieve().body(new ParameterizedTypeReference<>() {});
            if (body == null) throw new UnauthorizedException("Empty Google verification response");
            return body;
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            log.warn("Google token verification endpoint returned HTTP {}", status);
            throw new UnauthorizedException("Google rejected the sign-in token (HTTP " + status + ")");
        } catch (RestClientException ex) {
            log.error("Google token verification request failed ({})", ex.getClass().getSimpleName());
            throw new UnauthorizedException("Could not reach Google to verify the sign-in token");
        }
    }

    private void validateAudience(Object aud) {
        if (googleClientId != null && !googleClientId.isBlank() && !googleClientId.equals(String.valueOf(aud))) {
            throw new UnauthorizedException("Google token audience mismatch");
        }
    }

    private AuthResponse issueTokens(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        return new AuthResponse(
                jwtService.generateAccessToken(principal),
                jwtService.generateRefreshToken(principal),
                "Bearer",
                UserProfile.from(user)
        );
    }
}
