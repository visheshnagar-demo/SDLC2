package com.identity.verification.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

public class VerificationDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateApplicationRequest {
        private UUID userId; // Optional if derived from SecurityContext
        private String externalReferenceId;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ApplicationResponse {
        private UUID id;
        private UUID userId;
        private String userEmail;
        private String externalReferenceId;
        private String status;
        private Double riskScore;
        private String riskTier;
        private UUID assignedOfficerId;
        private String assignedOfficerEmail;
        private String decisionReason;
        private LocalDateTime decidedAt;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Object latestDocument;
        private Object latestBiometric;
    }
}
