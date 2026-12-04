package com.identity.verification.controller;

import com.identity.verification.domain.AuditLog;
import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.domain.User;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.service.AdminAuditService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminAuditService adminAuditService;
    private final UserRepository userRepository;

    @Data
    public static class ConfigUpdateRequestDto {
        private String configKey;
        private String configValue;
    }

    @GetMapping({"/audit-logs", "/audit-trail"})
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(adminAuditService.getAuditLogs());
    }

    @GetMapping("/audit-trail/verify")
    public ResponseEntity<Map<String, Object>> verifyAuditTrail() {
        return ResponseEntity.ok(adminAuditService.verifyAuditTrailIntegrity());
    }

    @GetMapping("/configurations")
    public ResponseEntity<List<SystemConfiguration>> getConfigurations() {
        return ResponseEntity.ok(adminAuditService.getConfigurations());
    }

    @PutMapping("/configurations")
    public ResponseEntity<SystemConfiguration> updateConfiguration(
            @RequestBody ConfigUpdateRequestDto request,
            Authentication authentication) {
        UUID adminId = null;
        if (authentication != null) {
            adminId = userRepository.findByEmail(authentication.getName())
                    .map(User::getId)
                    .orElse(null);
        }
        SystemConfiguration updated = adminAuditService.updateConfiguration(
                request.getConfigKey(),
                request.getConfigValue(),
                adminId
        );
        return ResponseEntity.ok(updated);
    }
}
