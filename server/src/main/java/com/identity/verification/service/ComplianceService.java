package com.identity.verification.service;

import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.ComplianceDtos.*;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.repository.VerificationApplicationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ComplianceService {

    private final VerificationApplicationRepository applicationRepository;
    private final AdminAuditService auditService;

    public ComplianceService(VerificationApplicationRepository applicationRepository,
                             AdminAuditService auditService) {
        this.applicationRepository = applicationRepository;
        this.auditService = auditService;
    }

    public List<FlaggedApplicationDto> getFlaggedApplications() {
        List<VerificationApplication> apps = applicationRepository.findByStatusIn(List.of("FLAGGED", "IN_REVIEW", "SUBMITTED"));
        return apps.stream()
                .map(app -> FlaggedApplicationDto.builder()
                        .applicationId(app.getId())
                        .id(app.getId())
                        .applicantEmail(app.getUser() != null ? app.getUser().getEmail() : "applicant@example.com")
                        .riskScore(app.getRiskScore() != null ? app.getRiskScore() : 50.0)
                        .risk_score(app.getRiskScore() != null ? app.getRiskScore() : 50.0)
                        .riskTier(app.getRiskTier() != null ? app.getRiskTier() : "MEDIUM")
                        .risk_tier(app.getRiskTier() != null ? app.getRiskTier() : "MEDIUM")
                        .status(app.getStatus())
                        .createdAt(app.getCreatedAt())
                        .build())
                .toList();
    }

    @Transactional
    public ComplianceDecisionResponse submitDecision(UUID applicationId, ComplianceDecisionRequest request, User officer) {
        VerificationApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));

        String decision = request.decision() != null ? request.decision().toUpperCase() : "APPROVED";
        if (!decision.equals("APPROVED") && !decision.equals("REJECTED")) {
            decision = "APPROVED";
        }

        application.setStatus(decision);
        application.setDecisionReason(request.reason());
        application.setAssignedOfficer(officer);
        application.setDecidedAt(LocalDateTime.now());

        application = applicationRepository.save(application);

        auditService.recordAudit(
                officer != null ? officer.getId() : null,
                officer != null ? officer.getEmail() : "officer@example.com",
                officer != null ? officer.getRole() : "COMPLIANCE_OFFICER",
                "COMPLIANCE_DECISION_" + decision,
                "VERIFICATION_APPLICATION",
                application.getId().toString(),
                "FLAGGED",
                decision + " - " + request.reason()
        );

        return ComplianceDecisionResponse.builder()
                .applicationId(application.getId())
                .status(application.getStatus())
                .decidedAt(application.getDecidedAt())
                .build();
    }

    @Transactional
    public VerificationApplicationDto createVerification(User user, CreateVerificationRequest request) {
        VerificationApplication app = VerificationApplication.builder()
                .id(UUID.randomUUID())
                .user(user)
                .externalReferenceId(request != null ? request.externalReferenceId() : null)
                .status("SUBMITTED")
                .riskScore(0.0)
                .riskTier("LOW")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        app = applicationRepository.save(app);

        return mapToDto(app);
    }

    public VerificationApplicationDto getVerification(UUID id) {
        VerificationApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));
        return mapToDto(app);
    }

    private VerificationApplicationDto mapToDto(VerificationApplication app) {
        return VerificationApplicationDto.builder()
                .id(app.getId())
                .userId(app.getUser() != null ? app.getUser().getId() : null)
                .externalReferenceId(app.getExternalReferenceId())
                .status(app.getStatus())
                .riskScore(app.getRiskScore())
                .risk_score(app.getRiskScore())
                .riskTier(app.getRiskTier())
                .risk_tier(app.getRiskTier())
                .decisionReason(app.getDecisionReason())
                .decidedAt(app.getDecidedAt())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
