package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.AdminDtos.*;
import com.identity.verification.service.AdminAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin & Audit Subsystem", description = "Endpoints for immutable SHA-256 hash-chained audit trails and threshold calibration")
public class AdminController {

    private final AdminAuditService adminAuditService;

    @GetMapping({"/audit-logs", "/audit-trail"})
    @Operation(summary = "Retrieve tamper-evident audit logs with cryptographic hash chaining")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDto>> getAuditLogs() {
        List<AuditLogDto> logs = adminAuditService.getAllAuditLogs();
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/audit-trail/verify")
    @Operation(summary = "Cryptographically verify the integrity of the entire audit hash chain")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuditTrailVerificationResult> verifyAuditTrail() {
        AuditTrailVerificationResult result = adminAuditService.verifyAuditTrailIntegrity();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/configurations")
    @Operation(summary = "Get current system scoring thresholds and rule parameters")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SystemConfigurationDto>> getConfigurations() {
        List<SystemConfigurationDto> configs = adminAuditService.getConfigurations();
        return ResponseEntity.ok(configs);
    }

    @PutMapping("/configurations")
    @Operation(summary = "Update system scoring thresholds and rule parameters with audit tracking")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SystemConfigurationDto>> updateConfigurations(
            @RequestBody UpdateConfigurationsRequest request,
            @AuthenticationPrincipal User adminUser
    ) {
        List<SystemConfigurationDto> updated = adminAuditService.updateConfigurations(request.getConfigurations(), adminUser);
        return ResponseEntity.ok(updated);
    }
}
