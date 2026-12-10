package com.identity.auth.config;

import com.identity.auth.model.User;
import com.identity.auth.repository.UserRepository;
import com.identity.auth.service.PasswordService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository, PasswordService passwordService) {
        return args -> {
            // Seed default customer
            if (!userRepository.existsByEmail("test@example.com")) {
                User testUser = new User(
                        "test@example.com",
                        passwordService.hashPassword("testpassword"),
                        "Test Customer",
                        "CUSTOMER"
                );
                testUser.setActive(true);
                userRepository.save(testUser);
            }

            // Seed default admin
            if (!userRepository.existsByEmail("admin@example.com")) {
                User adminUser = new User(
                        "admin@example.com",
                        passwordService.hashPassword("adminpassword"),
                        "Admin User",
                        "ADMIN"
                );
                adminUser.setActive(true);
                userRepository.save(adminUser);
            }
        };
    }
}
