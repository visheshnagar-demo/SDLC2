package com.identity.verification.service;

import com.identity.verification.domain.BiometricVerification;
import com.identity.verification.domain.IdentityDocument;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.ComplianceDtos.*;
import com.identity.verification.repository.BiometricVerificationRepository;
import com.identity.verification.repository.IdentityDocumentRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ComplianceService {

    private final VerificationApplicationRepository applicationRepository;
    private final IdentityDocumentRepository documentRepository;
    private final BiometricVerificationRepository biometricRepository;
    private final AdminAuditService adminAuditService;
    private final WebhookDispatcherService webhookDispatcherService;

    public List<ComplianceApplicationSummaryDto> getFlaggedApplications() {
        List<VerificationApplication> applications = applicationRepository.findAllByOrderByCreatedAtDesc();

        return applications.stream()
                .map(app -> {
                    Optional<IdentityDocument> docOpt = documentRepository.findFirstByApplicationIdOrderByCreatedAtDesc(app.getId());
                    Optional<BiometricVerification> bioOpt = biometricRepository.findFirstByApplicationIdOrderByCreatedAtDesc(app.getId());

                    return ComplianceApplicationSummaryDto.builder()
                            .applicationId(app.getId())
                            .applicantEmail(app.getUser().getEmail())
                            .externalReferenceId(app.getExternalReferenceId())
                            .riskScore(app.getRiskScore())
                            .riskTier(app.getRiskTier())
                            .status(app.getStatus())
                            .assignedOfficerId(app.getAssignedOfficer() != null ? app.getAssignedOfficer().getId() : null)
                            .assignedOfficerEmail(app.getAssignedOfficer() != null ? app.getAssignedOfficer().getEmail() : null)
                            .createdAt(app.getCreatedAt())
                            .updatedAt(app.getUpdatedAt())
                            .documentType(docOpt.map(IdentityDocument::getDocumentType).orElse(null))
                            .issuingCountry(docOpt.map(IdentityDocument::getIssuingCountry).orElse(null))
                            .ocrConfidence(docOpt.map(IdentityDocument::getOcrConfidence).orElse(null))
                            .mrzValid(docOpt.map(IdentityDocument::getMrzValid).orElse(null))
                            .livenessScore(bioOpt.map(BiometricVerification::getLivenessScore).orElse(null))
                            .facialMatchScore(bioOpt.map(BiometricVerification::getFacialMatchScore).orElse(null))
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public ComplianceDecisionResponse submitDecision(UUID applicationId, ComplianceDecisionRequest request, User officer) {
        VerificationApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Verification application not found with ID: " + applicationId));

        String decision = request.getDecision().toUpperCase().trim();
        if (!"APPROVED".equals(decision) && !"REJECTED".equals(decision)) {
            throw new IllegalArgumentException("Invalid compliance decision: " + decision + ". Must be APPROVED or REJECTED");
        }

        String previousStatus = application.getStatus();
        LocalDateTime now = LocalDateTime.now();

        application.setStatus(decision);
        application.setAssignedOfficer(officer);
        application.setDecisionReason(request.getReason() != null ? request.getReason().trim() : "Compliance officer decision: " + decision);
        application.setDecidedAt(now);

        VerificationApplication saved = applicationRepository.save(application);

        // Record immutable audit log
        adminAuditService.logAction(
                officer,
                "COMPLIANCE_DECISION_" + decision,
                "VERIFICATION_APPLICATION",
                saved.getId().toString(),
                null,
                null,
                "{\"previousStatus\":\"" + previousStatus + "\"}",
                "{\"newStatus\":\"" + decision + "\",\"reason\":\"" + saved.getDecisionReason() + "\",\"officer\":\"" + officer.getEmail() + "\"}"
        );

        // Webhook dispatch
        webhookDispatcherService.dispatchApplicationEvent("VERIFICATION_COMPLETED", saved);

        return ComplianceDecisionResponse.builder()
                .applicationId(saved.getId())
                .status(saved.getStatus())
                .decisionReason(saved.getDecisionReason())
                .assignedOfficerId(officer.getId())
                .decidedAt(saved.getDecidedAt())
                .build();
    }
}
