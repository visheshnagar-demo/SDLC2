package com.identity.verification;

import com.identity.verification.entity.User;
import com.identity.verification.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class IdentityVerificationApplication {

    public static void main(String[] args) {
        SpringApplication.run(IdentityVerificationApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed default customer test user
            if (!userRepository.existsByEmailIgnoreCase("test@example.com")) {
                userRepository.save(User.builder()
                        .email("test@example.com")
                        .passwordHash(passwordEncoder.encode("testpassword"))
                        .fullName("Test Customer")
                        .phoneNumber("+1234567890")
                        .role("CUSTOMER")
                        .status("ACTIVE")
                        .build());
            }

            // Seed default admin test user
            if (!userRepository.existsByEmailIgnoreCase("admin@example.com")) {
                userRepository.save(User.builder()
                        .email("admin@example.com")
                        .passwordHash(passwordEncoder.encode("adminpassword"))
                        .fullName("Admin User")
                        .phoneNumber("+1987654321")
                        .role("ADMIN")
                        .status("ACTIVE")
                        .build());
            }
        };
    }
}
