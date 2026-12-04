package com.identity.verification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

public class BiometricDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BiometricVerifyRequest {
        @NotNull(message = "applicationId is required")
        private UUID applicationId;

        @NotBlank(message = "selfieStoragePath is required")
        private String selfieStoragePath;

        private Double customLivenessScore; // Optional for testing / simulated capture
        private Double customFacialMatchScore; // Optional for testing / simulated capture
        private String antiSpoofingFlags;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BiometricVerifyResponse {
        private UUID verificationId;
        private UUID applicationId;
        private Double livenessScore;
        private Boolean livenessPassed;
        private Double facialMatchScore;
        private Boolean facialMatchPassed;
        private String antiSpoofingFlags;
        private Double overallRiskScore;
        private String riskTier;
        private String applicationStatus;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BiometricDetailDto {
        private UUID id;
        private UUID applicationId;
        private String selfieStoragePath;
        private Double livenessScore;
        private Boolean livenessPassed;
        private Double facialMatchScore;
        private Boolean facialMatchPassed;
        private String antiSpoofingFlags;
        private LocalDateTime createdAt;
    }
}
