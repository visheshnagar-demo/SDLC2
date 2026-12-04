package com.identity.verification.controller;

import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.repository.VerificationApplicationRepository;
import com.identity.verification.service.AdminAuditService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/verifications")
@RequiredArgsConstructor
public class VerificationController {

    private final VerificationApplicationRepository applicationRepository;
    private final AdminAuditService adminAuditService;

    @Data
    public static class CreateVerificationRequestDto {
        private UUID userId;
        private String externalReferenceId;
    }

    @PostMapping
    public ResponseEntity<VerificationApplication> createApplication(@RequestBody CreateVerificationRequestDto request) {
        if (request.getUserId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }

        VerificationApplication application = VerificationApplication.builder()
                .userId(request.getUserId())
                .externalReferenceId(request.getExternalReferenceId())
                .status("SUBMITTED")
                .riskScore(0.50)
                .riskTier("MEDIUM")
                .build();

        application = applicationRepository.save(application);

        adminAuditService.recordAudit(
                "customer@example.com",
                "CUSTOMER",
                "CREATE_VERIFICATION_APPLICATION",
                "VerificationApplication",
                application.getId().toString(),
                null,
                Map.of("applicationId", application.getId(), "status", application.getStatus())
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(application);
    }

    @GetMapping("/{id}")
    public ResponseEntity<VerificationApplication> getApplication(@PathVariable("id") UUID id) {
        VerificationApplication application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        return ResponseEntity.ok(application);
    }
}
