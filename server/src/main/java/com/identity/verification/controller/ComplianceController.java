package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.ComplianceDtos.*;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.service.ComplianceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Compliance & Verifications", description = "Verification Application Lifecycle and Compliance Triage Workbench")
public class ComplianceController {

    private final ComplianceService complianceService;

    public ComplianceController(ComplianceService complianceService) {
        this.complianceService = complianceService;
    }

    @PostMapping("/api/v1/verifications")
    @Operation(summary = "Initialize a verification application")
    public ResponseEntity<VerificationApplicationDto> createVerification(
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) CreateVerificationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(complianceService.createVerification(user, request));
    }

    @GetMapping("/api/v1/verifications/{id}")
    @Operation(summary = "Get verification application details")
    public ResponseEntity<VerificationApplicationDto> getVerification(@PathVariable UUID id) {
        return ResponseEntity.ok(complianceService.getVerification(id));
    }

    @GetMapping("/api/v1/compliance/applications")
    @Operation(summary = "Get flagged applications pending review")
    public ResponseEntity<List<FlaggedApplicationDto>> getFlaggedApplications() {
        return ResponseEntity.ok(complianceService.getFlaggedApplications());
    }

    @PostMapping("/api/v1/compliance/applications/{id}/decision")
    @Operation(summary = "Submit compliance officer adjudication decision")
    public ResponseEntity<ComplianceDecisionResponse> submitDecision(
            @PathVariable UUID id,
            @RequestBody ComplianceDecisionRequest request,
            @AuthenticationPrincipal User officer) {
        return ResponseEntity.ok(complianceService.submitDecision(id, request, officer));
    }
}
