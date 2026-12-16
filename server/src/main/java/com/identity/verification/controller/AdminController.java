package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.AuditDtos.*;
import com.identity.verification.service.AdminAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Admin Portal", description = "Immutable Audit Trail and System Configuration")
public class AdminController {

    private final AdminAuditService auditService;

    public AdminController(AdminAuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping({"/audit-logs", "/audit-trail"})
    @Operation(summary = "Retrieve SHA-256 hash-chained immutable audit logs")
    public ResponseEntity<List<AuditLogDto>> getAuditLogs() {
        return ResponseEntity.ok(auditService.getAuditLogs());
    }

    @PutMapping("/configurations")
    @Operation(summary = "Update system threshold calibration and configuration")
    public ResponseEntity<SystemConfigurationDto> updateConfiguration(
            @RequestBody SystemConfigurationUpdateRequest request,
            @AuthenticationPrincipal User admin) {
        return ResponseEntity.ok(auditService.updateConfiguration(request, admin));
    }
}
