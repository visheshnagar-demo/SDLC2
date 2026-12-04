package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.ComplianceDtos.*;
import com.identity.verification.service.ComplianceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/compliance")
@RequiredArgsConstructor
@Tag(name = "Compliance Management", description = "Endpoints for compliance officer triage workbench and manual review decisions")
public class ComplianceController {

    private final ComplianceService complianceService;

    @GetMapping("/applications")
    @Operation(summary = "Get list of flagged applications pending manual compliance review")
    @PreAuthorize("hasAnyRole('COMPLIANCE_OFFICER', 'ADMIN')")
    public ResponseEntity<List<ComplianceApplicationSummaryDto>> getFlaggedApplications() {
        List<ComplianceApplicationSummaryDto> applications = complianceService.getFlaggedApplications();
        return ResponseEntity.ok(applications);
    }

    @PostMapping("/applications/{id}/decision")
    @Operation(summary = "Submit compliance officer review decision (APPROVED/REJECTED) with rationale")
    @PreAuthorize("hasAnyRole('COMPLIANCE_OFFICER', 'ADMIN')")
    public ResponseEntity<ComplianceDecisionResponse> submitDecision(
            @PathVariable UUID id,
            @Valid @RequestBody ComplianceDecisionRequest request,
            @AuthenticationPrincipal User officer
    ) {
        ComplianceDecisionResponse response = complianceService.submitDecision(id, request, officer);
        return ResponseEntity.ok(response);
    }
}
