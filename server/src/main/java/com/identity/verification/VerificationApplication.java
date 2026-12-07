package com.identity.verification;

import com.identity.verification.entity.User;
import com.identity.verification.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.UUID;

@SpringBootApplication
public class VerificationApplication {

    public static void main(String[] args) {
        SpringApplication.run(VerificationApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed standard test user if not present
            if (!userRepository.existsByEmail("test@example.com")) {
                User testUser = User.builder()
                        .id(UUID.fromString("c39a3f2d-8b4e-4f10-901a-8e2b1f8021a4"))
                        .email("test@example.com")
                        .passwordHash(passwordEncoder.encode("testpassword"))
                        .phoneNumber("+1234567890")
                        .role("CUSTOMER")
                        .status("ACTIVE")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(testUser);
            }

            // Seed admin user if not present
            if (!userRepository.existsByEmail("admin@example.com")) {
                User adminUser = User.builder()
                        .id(UUID.fromString("a11a3f2d-8b4e-4f10-901a-8e2b1f8021a1"))
                        .email("admin@example.com")
                        .passwordHash(passwordEncoder.encode("adminpassword"))
                        .phoneNumber("+1987654321")
                        .role("ADMIN")
                        .status("ACTIVE")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(adminUser);
            }
        };
    }
}
