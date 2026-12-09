package com.example.cinephilic.users;

import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.users.UserDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.otp.expose-demo:true}")
    private boolean exposeDemoOtp;

    @Value("${app.upload-dir:uploads/avatars}")
    private String uploadDir;

    public User findById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public OtpSendResponse sendProfileOtp(Long userId, OtpSendRequest request) {
        findById(userId);
        String email = request.email().trim().toLowerCase();
        String code = String.valueOf(100000 + RANDOM.nextInt(900000));

        otpRepository.save(OtpVerification.builder()
                .userId(userId)
                .targetEmail(email)
                .otpHash(passwordEncoder.encode(code))
                .expiresAt(Instant.now().plus(5, ChronoUnit.MINUTES))
                .build());

        sendOtpEmailIfConfigured(email, code);
        return new OtpSendResponse(email, 300, exposeDemoOtp ? code : null);
    }

    @Transactional
    public UserProfile updateProfile(Long userId, UpdateProfileRequest req) {
        User user = findById(userId);
        String newEmail = req.email().trim().toLowerCase();
        boolean emailChanged = !newEmail.equalsIgnoreCase(user.getEmail());

        if (emailChanged && userRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ConflictException("Another account is already using this email address");
        }
        if (emailChanged || (req.otpCode() != null && !req.otpCode().isBlank())) {
            verifyOtp(userId, newEmail, req.otpCode());
        }

        user.setName(req.name().trim());
        user.setEmail(newEmail);
        if (req.phone() != null && !req.phone().isBlank()) user.setPhone(req.phone().trim());
        if (req.city() != null && !req.city().isBlank()) user.setCity(req.city().trim());
        if (req.gender() != null && !req.gender().isBlank()) user.setGender(req.gender().trim());
        if (req.dob() != null) user.setDob(req.dob());
        if (req.maritalStatus() != null && !req.maritalStatus().isBlank()) user.setMaritalStatus(req.maritalStatus().trim());
        if (req.addressLine() != null && !req.addressLine().isBlank()) user.setAddressLine(req.addressLine().trim());
        if (req.landmark() != null && !req.landmark().isBlank()) user.setLandmark(req.landmark().trim());
        if (req.pincode() != null && !req.pincode().isBlank()) user.setPincode(req.pincode().trim());
        if (req.state() != null && !req.state().isBlank()) user.setStateName(req.state().trim());
        if (req.preferredLanguage() != null && !req.preferredLanguage().isBlank()) user.setPreferredLanguage(req.preferredLanguage().trim());
        if (req.preferredFormat() != null && !req.preferredFormat().isBlank()) user.setPreferredFormat(req.preferredFormat().trim());
        if (req.bio() != null && !req.bio().isBlank()) user.setBio(req.bio().trim());
        if (req.avatar() != null && !req.avatar().isBlank()) user.setAvatarUrl(req.avatar().trim());

        return UserProfile.from(userRepository.save(user));
    }

    @Transactional
    public String uploadAvatar(Long userId, MultipartFile file) {
        User user = findById(userId);
        if (file == null || file.isEmpty() || file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Valid image file is required");
        }

        String original = file.getOriginalFilename();
        String ext = (original != null && original.contains(".")) ? original.substring(original.lastIndexOf('.')).toLowerCase() : ".png";
        String filename = "avatar-" + userId + "-" + UUID.randomUUID() + ext;

        try {
            Path targetDir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(targetDir);
            Files.copy(file.getInputStream(), targetDir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store avatar image", ex);
        }

        String publicUrl = "/uploads/avatars/" + filename;
        user.setAvatarUrl(publicUrl);
        userRepository.save(user);
        return publicUrl;
    }

    @Transactional(readOnly = true)
    public List<UserProfile> getAllUsers() {
        return userRepository.findAll().stream().map(UserProfile::from).toList();
    }

    @Transactional
    public UserProfile updateUserRole(Long id, String role) {
        User user = findById(id);
        String normalized = role.trim().toUpperCase();
        if (!"ROLE_USER".equals(normalized) && !"ROLE_ADMIN".equals(normalized)) {
            throw new IllegalArgumentException("Role must be ROLE_USER or ROLE_ADMIN");
        }
        user.setRole(normalized);
        return UserProfile.from(userRepository.save(user));
    }

    private void verifyOtp(Long userId, String targetEmail, String otpCode) {
        if (otpCode == null || otpCode.isBlank()) {
            throw new IllegalArgumentException("6-digit OTP verification code is required");
        }
        OtpVerification latest = otpRepository
                .findTopByUserIdAndTargetEmailIgnoreCaseAndVerifiedFalseOrderByCreatedAtDesc(userId, targetEmail)
                .orElseThrow(() -> new IllegalArgumentException("No active OTP found. Request a new code."));

        if (latest.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("OTP has expired. Request a new code.");
        }
        if (!passwordEncoder.matches(otpCode.trim(), latest.getOtpHash())) {
            throw new IllegalArgumentException("Invalid OTP code");
        }
        latest.setVerified(true);
        otpRepository.save(latest);
    }

    private void sendOtpEmailIfConfigured(String email, String code) {
        if (mailSender == null || mailHost == null || mailHost.isBlank()) return;
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(email);
            msg.setSubject("Cinephilic Security Verification OTP");
            msg.setText("Your 6-digit verification OTP is: " + code + " (valid for 5 minutes).");
            mailSender.send(msg);
        } catch (Exception ignored) {}
    }
}
