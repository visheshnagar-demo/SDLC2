package com.identity.verification;

import com.identity.verification.domain.User;
import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.repository.SystemConfigurationRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.UUID;

@SpringBootApplication
public class IdentityVerificationApplication {

    public static void main(String[] args) {
        SpringApplication.run(IdentityVerificationApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository,
                                      SystemConfigurationRepository configRepository,
                                      PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed regular customer
            if (userRepository.findByEmail("test@example.com").isEmpty()) {
                User customer = User.builder()
                        .id(UUID.randomUUID())
                        .email("test@example.com")
                        .passwordHash(passwordEncoder.encode("testpassword"))
                        .phoneNumber("+1234567890")
                        .role("CUSTOMER")
                        .status("ACTIVE")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(customer);
            }

            // Seed admin
            if (userRepository.findByEmail("admin@example.com").isEmpty()) {
                User admin = User.builder()
                        .id(UUID.randomUUID())
                        .email("admin@example.com")
                        .passwordHash(passwordEncoder.encode("adminpassword"))
                        .phoneNumber("+1987654321")
                        .role("ADMIN")
                        .status("ACTIVE")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(admin);
            }

            // Seed compliance officer
            if (userRepository.findByEmail("officer@example.com").isEmpty()) {
                User officer = User.builder()
                        .id(UUID.randomUUID())
                        .email("officer@example.com")
                        .passwordHash(passwordEncoder.encode("officerpassword"))
                        .phoneNumber("+1555444333")
                        .role("COMPLIANCE_OFFICER")
                        .status("ACTIVE")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(officer);
            }

            // Seed default system configurations
            if (configRepository.findById("LIVENESS_THRESHOLD").isEmpty()) {
                configRepository.save(SystemConfiguration.builder()
                        .configKey("LIVENESS_THRESHOLD")
                        .configValue("0.85")
                        .description("Minimum confidence score for biometric liveness verification")
                        .updatedAt(LocalDateTime.now())
                        .build());
            }

            if (configRepository.findById("FACIAL_MATCH_THRESHOLD").isEmpty()) {
                configRepository.save(SystemConfiguration.builder()
                        .configKey("FACIAL_MATCH_THRESHOLD")
                        .configValue("0.80")
                        .description("Minimum 1:1 facial matching threshold")
                        .updatedAt(LocalDateTime.now())
                        .build());
            }
        };
    }
}
