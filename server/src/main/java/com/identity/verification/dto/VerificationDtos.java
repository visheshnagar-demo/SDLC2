package com.identity.verification.dto;

import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

public class VerificationDtos {

    public record CreateVerificationRequest(
            String externalReferenceId
    ) {}

    @Builder
    public record VerificationApplicationDto(
            UUID id,
            UUID userId,
            String externalReferenceId,
            String status,
            Double riskScore,
            Double risk_score,
            String riskTier,
            String risk_tier,
            String decisionReason,
            LocalDateTime decidedAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record UploadIntentRequest(
            UUID applicationId,
            String documentType,
            String fileName
    ) {}

    @Builder
    public record UploadIntentResponse(
            String uploadUrl,
            String storagePath
    ) {}

    public record ProcessOcrRequest(
            UUID applicationId,
            String documentType,
            String storagePath
    ) {}

    @Builder
    public record ProcessOcrResponse(
            UUID documentId,
            String issuingCountry,
            Double ocrConfidence,
            Boolean mrzValid
    ) {}

    public record BiometricVerifyRequest(
            UUID applicationId,
            String selfieStoragePath
    ) {}

    @Builder
    public record BiometricVerifyResponse(
            UUID verificationId,
            Double livenessScore,
            Boolean livenessPassed,
            Double facialMatchScore,
            Boolean facialMatchPassed
    ) {}

    public record ExternalVerificationRequest(
            String externalReferenceId,
            String customerEmail,
            String documentType,
            String documentStoragePath,
            String selfieStoragePath
    ) {}

    public record PartnerWebhookRegisterRequest(
            String targetUrl,
            String secretKey,
            String eventTypes
    ) {}

    @Builder
    public record PartnerWebhookResponse(
            UUID id,
            String targetUrl,
            Boolean isActive,
            LocalDateTime createdAt
    ) {}
}
