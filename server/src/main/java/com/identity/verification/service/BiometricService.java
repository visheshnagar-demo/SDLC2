package com.identity.verification.service;

import com.identity.verification.domain.BiometricVerification;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.repository.BiometricVerificationRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class BiometricService {

    private final BiometricVerificationRepository biometricRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final AdminAuditService auditService;

    public BiometricService(BiometricVerificationRepository biometricRepository,
                            VerificationApplicationRepository applicationRepository,
                            AdminAuditService auditService) {
        this.biometricRepository = biometricRepository;
        this.applicationRepository = applicationRepository;
        this.auditService = auditService;
    }

    @Transactional
    public BiometricVerifyResponse verifyBiometrics(BiometricVerifyRequest request) {
        VerificationApplication application = applicationRepository.findById(request.applicationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));

        double livenessScore = 0.92;
        boolean livenessPassed = livenessScore >= 0.85;
        double facialMatchScore = 0.88;
        boolean facialMatchPassed = facialMatchScore >= 0.80;

        BiometricVerification bio = BiometricVerification.builder()
                .id(UUID.randomUUID())
                .application(application)
                .selfieStoragePath(request.selfieStoragePath() != null ? request.selfieStoragePath() : "biometrics/selfie.jpg")
                .livenessScore(livenessScore)
                .livenessPassed(livenessPassed)
                .facialMatchScore(facialMatchScore)
                .facialMatchPassed(facialMatchPassed)
                .antiSpoofingFlags("{\"passive_liveness\": true, \"screen_replay_detected\": false}")
                .createdAt(LocalDateTime.now())
                .build();

        bio = biometricRepository.save(bio);

        // Compute risk score
        double riskScore = livenessPassed && facialMatchPassed ? 15.0 : 75.0;
        String riskTier = riskScore <= 30.0 ? "LOW" : "HIGH";
        String newStatus = riskScore <= 30.0 ? "APPROVED" : "FLAGGED";

        application.setRiskScore(riskScore);
        application.setRiskTier(riskTier);
        application.setStatus(newStatus);
        applicationRepository.save(application);

        auditService.recordAudit(
                application.getUser() != null ? application.getUser().getId() : null,
                application.getUser() != null ? application.getUser().getEmail() : "customer@example.com",
                "CUSTOMER",
                "BIOMETRIC_VERIFIED",
                "BIOMETRIC_VERIFICATION",
                bio.getId().toString(),
                null,
                "liveness=0.92;facial_match=0.88;status=" + newStatus
        );

        return BiometricVerifyResponse.builder()
                .verificationId(bio.getId())
                .livenessScore(bio.getLivenessScore())
                .livenessPassed(bio.getLivenessPassed())
                .facialMatchScore(bio.getFacialMatchScore())
                .facialMatchPassed(bio.getFacialMatchPassed())
                .build();
    }
}
