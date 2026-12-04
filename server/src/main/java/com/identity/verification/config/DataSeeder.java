package com.identity.verification.config;

import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.domain.User;
import com.identity.verification.repository.SystemConfigurationRepository;
import com.identity.verification.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SystemConfigurationRepository systemConfigurationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedConfigurations();
    }

    private void seedUsers() {
        seedUserIfMissing("test@example.com", "testpassword", "CUSTOMER", "+12025550101");
        seedUserIfMissing("admin@example.com", "adminpassword", "ADMIN", "+12025550102");
        seedUserIfMissing("officer@example.com", "officerpassword", "COMPLIANCE_OFFICER", "+12025550103");
    }

    private User seedUserIfMissing(String email, String rawPassword, String role, String phone) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User user = User.builder()
                    .email(email)
                    .passwordHash(passwordEncoder.encode(rawPassword))
                    .role(role)
                    .status("ACTIVE")
                    .phoneNumber(phone)
                    .build();
            User saved = userRepository.save(user);
            log.info("Seeded user: {} with role: {}", email, role);
            return saved;
        });
    }

    private void seedConfigurations() {
        User admin = userRepository.findByEmail("admin@example.com").orElse(null);

        Map<String, String[]> defaults = Map.of(
                "liveness_threshold", new String[]{"0.85", "Minimum confidence score required to pass 3D biometric liveness check (0.0 - 1.0)"},
                "facial_match_threshold", new String[]{"0.80", "Minimum similarity score required to pass 1:1 facial comparison against ID photo (0.0 - 1.0)"},
                "risk_score_auto_approve_cutoff", new String[]{"0.30", "Maximum risk score for automatic approval without manual compliance triage"},
                "risk_score_flag_cutoff", new String[]{"0.70", "Risk score threshold above which applications are flagged for manual officer triage"}
        );

        defaults.forEach((key, valDesc) -> {
            if (systemConfigurationRepository.findByConfigKey(key).isEmpty()) {
                SystemConfiguration config = SystemConfiguration.builder()
                        .configKey(key)
                        .configValue(valDesc[0])
                        .description(valDesc[1])
                        .updatedBy(admin)
                        .build();
                systemConfigurationRepository.save(config);
                log.info("Seeded system config: {} = {}", key, valDesc[0]);
            }
        });
    }
}
