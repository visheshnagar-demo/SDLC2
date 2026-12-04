package com.identity.verification.service;

import com.identity.verification.domain.BiometricVerification;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.BiometricDtos.*;
import com.identity.verification.repository.BiometricVerificationRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class BiometricService {

    private final BiometricVerificationRepository biometricRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final AdminAuditService adminAuditService;
    private final WebhookDispatcherService webhookDispatcherService;

    @Transactional
    public BiometricVerifyResponse verifyBiometrics(BiometricVerifyRequest request) {
        VerificationApplication application = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new IllegalArgumentException("Application not found with ID: " + request.getApplicationId()));

        double livenessThreshold = adminAuditService.getNumericConfig("liveness_threshold", 0.85);
        double facialMatchThreshold = adminAuditService.getNumericConfig("facial_match_threshold", 0.80);
        double autoApproveCutoff = adminAuditService.getNumericConfig("risk_score_auto_approve_cutoff", 0.30);
        double flagCutoff = adminAuditService.getNumericConfig("risk_score_flag_cutoff", 0.70);

        // Scores (simulated with support for custom test scores)
        double livenessScore = request.getCustomLivenessScore() != null
                ? request.getCustomLivenessScore()
                : 0.92;

        double facialMatchScore = request.getCustomFacialMatchScore() != null
                ? request.getCustomFacialMatchScore()
                : 0.88;

        boolean livenessPassed = livenessScore >= livenessThreshold;
        boolean facialMatchPassed = facialMatchScore >= facialMatchThreshold;

        String antiSpoofingFlags = request.getAntiSpoofingFlags() != null
                ? request.getAntiSpoofingFlags()
                : "{\"3d_depth\": \"PASS\", \"texture_analysis\": \"PASS\", \"eye_blink\": \"PASS\"}";

        BiometricVerification bio = BiometricVerification.builder()
                .application(application)
                .selfieStoragePath(request.getSelfieStoragePath())
                .livenessScore(livenessScore)
                .livenessPassed(livenessPassed)
                .facialMatchScore(facialMatchScore)
                .facialMatchPassed(facialMatchPassed)
                .antiSpoofingFlags(antiSpoofingFlags)
                .build();

        BiometricVerification savedBio = biometricRepository.save(bio);

        // Calculate overall risk score & tier
        double riskScore;
        String riskTier;
        String newStatus;

        if (livenessPassed && facialMatchPassed) {
            riskScore = Math.max(0.05, 1.0 - ((livenessScore + facialMatchScore) / 2.0));
            if (riskScore <= autoApproveCutoff) {
                riskTier = "LOW";
                newStatus = "APPROVED";
                application.setDecidedAt(LocalDateTime.now());
                application.setDecisionReason("Automated KYC approval: high biometric and document confidence.");
            } else {
                riskTier = "MEDIUM";
                newStatus = "IN_REVIEW";
            }
        } else {
            riskScore = Math.min(0.95, 1.0 - ((livenessScore + facialMatchScore) / 2.0) + 0.35);
            riskTier = "HIGH";
            newStatus = "FLAGGED";
            application.setDecisionReason("Flagged for manual compliance review: biometric threshold not met.");
        }

        application.setRiskScore(riskScore);
        application.setRiskTier(riskTier);
        application.setStatus(newStatus);
        applicationRepository.save(application);

        // Log audit trail
        adminAuditService.logAction(
                application.getUser(),
                "BIOMETRIC_VERIFICATION_EVALUATED",
                "BIOMETRIC_VERIFICATION",
                savedBio.getId().toString(),
                null,
                null,
                null,
                String.format("{\"livenessScore\":%.2f,\"livenessPassed\":%b,\"facialMatchScore\":%.2f,\"facialMatchPassed\":%b,\"riskScore\":%.2f,\"status\":\"%s\"}",
                        livenessScore, livenessPassed, facialMatchScore, facialMatchPassed, riskScore, newStatus)
        );

        // Notify partner webhooks if status changed to APPROVED or FLAGGED
        if ("APPROVED".equals(newStatus) || "FLAGGED".equals(newStatus)) {
            webhookDispatcherService.dispatchApplicationEvent(
                    "APPROVED".equals(newStatus) ? "VERIFICATION_COMPLETED" : "VERIFICATION_FLAGGED",
                    application
            );
        }

        return BiometricVerifyResponse.builder()
                .verificationId(savedBio.getId())
                .applicationId(application.getId())
                .livenessScore(livenessScore)
                .livenessPassed(livenessPassed)
                .facialMatchScore(facialMatchScore)
                .facialMatchPassed(facialMatchPassed)
                .antiSpoofingFlags(antiSpoofingFlags)
                .overallRiskScore(riskScore)
                .riskTier(riskTier)
                .applicationStatus(newStatus)
                .build();
    }
}
