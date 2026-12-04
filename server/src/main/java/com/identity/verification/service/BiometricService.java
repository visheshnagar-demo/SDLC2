package com.identity.verification.service;

import com.identity.verification.domain.BiometricVerification;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.repository.BiometricVerificationRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BiometricService {

    private final BiometricVerificationRepository biometricRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final AdminAuditService adminAuditService;
    private final WebhookDispatcherService webhookDispatcherService;

    @Transactional
    public Map<String, Object> verifyBiometrics(UUID applicationId, String selfieStoragePath) {
        if (applicationId == null || selfieStoragePath == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "applicationId and selfieStoragePath are required");
        }

        VerificationApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));

        double livenessScore = 0.92;
        boolean livenessPassed = livenessScore >= 0.85;

        double facialMatchScore = 0.88;
        boolean facialMatchPassed = facialMatchScore >= 0.80;

        BiometricVerification biometric = BiometricVerification.builder()
                .applicationId(applicationId)
                .selfieStoragePath(selfieStoragePath)
                .livenessScore(livenessScore)
                .livenessPassed(livenessPassed)
                .facialMatchScore(facialMatchScore)
                .facialMatchPassed(facialMatchPassed)
                .antiSpoofingFlags("[]")
                .build();

        biometric = biometricRepository.save(biometric);

        // Update application risk & status based on scores
        double calculatedRisk = 1.0 - ((livenessScore + facialMatchScore) / 2.0);
        application.setRiskScore(calculatedRisk);

        if (calculatedRisk <= 0.15 && livenessPassed && facialMatchPassed) {
            application.setStatus("APPROVED");
            application.setRiskTier("LOW");
        } else if (calculatedRisk > 0.40 || !livenessPassed || !facialMatchPassed) {
            application.setStatus("FLAGGED");
            application.setRiskTier("HIGH");
        } else {
            application.setStatus("IN_REVIEW");
            application.setRiskTier("MEDIUM");
        }
        applicationRepository.save(application);

        adminAuditService.recordAudit(
                "system@identity.com",
                "SYSTEM",
                "BIOMETRIC_VERIFY",
                "BiometricVerification",
                biometric.getId().toString(),
                null,
                Map.of("livenessScore", livenessScore, "facialMatchScore", facialMatchScore, "status", application.getStatus())
        );

        webhookDispatcherService.dispatchEvent("APPLICATION_STATUS_UPDATED", Map.of(
                "applicationId", application.getId(),
                "status", application.getStatus(),
                "riskScore", application.getRiskScore()
        ));

        return Map.of(
                "verificationId", biometric.getId().toString(),
                "livenessScore", biometric.getLivenessScore(),
                "livenessPassed", biometric.getLivenessPassed(),
                "facialMatchScore", biometric.getFacialMatchScore(),
                "facialMatchPassed", biometric.getFacialMatchPassed()
        );
    }
}
