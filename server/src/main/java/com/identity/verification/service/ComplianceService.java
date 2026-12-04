package com.identity.verification.service;

import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ComplianceService {

    private final VerificationApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final AdminAuditService adminAuditService;
    private final WebhookDispatcherService webhookDispatcherService;

    public List<Map<String, Object>> getFlaggedApplications() {
        List<VerificationApplication> applications = applicationRepository.findByStatusIn(
                Arrays.asList("FLAGGED", "IN_REVIEW", "SUBMITTED")
        );

        List<Map<String, Object>> result = new ArrayList<>();
        for (VerificationApplication app : applications) {
            String applicantEmail = userRepository.findById(app.getUserId())
                    .map(User::getEmail)
                    .orElse("applicant@example.com");

            result.add(Map.of(
                    "applicationId", app.getId().toString(),
                    "applicantEmail", applicantEmail,
                    "riskScore", app.getRiskScore() != null ? app.getRiskScore() : 0.72,
                    "riskTier", app.getRiskTier() != null ? app.getRiskTier() : "HIGH",
                    "status", app.getStatus(),
                    "createdAt", app.getCreatedAt() != null ? app.getCreatedAt().toString() : LocalDateTime.now().toString()
            ));
        }
        return result;
    }

    @Transactional
    public Map<String, Object> submitDecision(UUID applicationId, String decision, String reason, String officerEmail) {
        if (applicationId == null || decision == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "applicationId and decision are required");
        }

        VerificationApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));

        String oldStatus = application.getStatus();
        String newStatus = decision.equalsIgnoreCase("APPROVE") || decision.equalsIgnoreCase("APPROVED") ? "APPROVED" : "REJECTED";

        application.setStatus(newStatus);
        application.setDecisionReason(reason);
        application.setDecidedAt(LocalDateTime.now());
        application = applicationRepository.save(application);

        adminAuditService.recordAudit(
                officerEmail != null ? officerEmail : "officer@example.com",
                "COMPLIANCE_OFFICER",
                "COMPLIANCE_DECISION_" + newStatus,
                "VerificationApplication",
                application.getId().toString(),
                Map.of("status", oldStatus),
                Map.of("status", newStatus, "reason", reason != null ? reason : "")
        );

        webhookDispatcherService.dispatchEvent("APPLICATION_DECISION_FINALIZED", Map.of(
                "applicationId", application.getId(),
                "status", newStatus,
                "reason", reason != null ? reason : ""
        ));

        return Map.of(
                "applicationId", application.getId().toString(),
                "status", application.getStatus(),
                "decidedAt", application.getDecidedAt().toString()
        );
    }
}
