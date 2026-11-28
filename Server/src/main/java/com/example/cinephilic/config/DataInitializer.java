package com.example.cinephilic.config;

import com.example.cinephilic.users.User;
import com.example.cinephilic.users.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("admin@cinephilic.com")) {
            userRepository.save(User.builder()
                    .name("Cinephilic Admin")
                    .email("admin@cinephilic.com")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .phone("+919999999999")
                    .city("Delhi NCR")
                    .gender("Other")
                    .role("ROLE_ADMIN")
                    .authProvider("LOCAL")
                    .walletBalance(0)
                    .rewardPoints(0)
                    .build());
        }

        if (!userRepository.existsByEmailIgnoreCase("deepanshu13442@gmail.com")) {
            userRepository.save(User.builder()
                    .name("Deepanshu")
                    .email("deepanshu13442@gmail.com")
                    .passwordHash(passwordEncoder.encode("User@123"))
                    .phone("+917529099420")
                    .city("Delhi NCR")
                    .gender("Male")
                    .role("ROLE_USER")
                    .authProvider("LOCAL")
                    .walletBalance(450)
                    .rewardPoints(1280)
                    .build());
        }
    }
}
