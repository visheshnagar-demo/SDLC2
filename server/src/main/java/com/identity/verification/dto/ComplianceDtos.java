package com.identity.verification.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

public class ComplianceDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ComplianceDecisionRequest {
        @NotBlank(message = "decision is required (APPROVED or REJECTED)")
        private String decision; // APPROVED or REJECTED

        private String reason;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ComplianceApplicationSummaryDto {
        private UUID applicationId;
        private String applicantEmail;
        private String externalReferenceId;
        private Double riskScore;
        private String riskTier;
        private String status;
        private UUID assignedOfficerId;
        private String assignedOfficerEmail;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private String documentType;
        private String issuingCountry;
        private Double ocrConfidence;
        private Boolean mrzValid;
        private Double livenessScore;
        private Double facialMatchScore;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ComplianceDecisionResponse {
        private UUID applicationId;
        private String status;
        private String decisionReason;
        private UUID assignedOfficerId;
        private LocalDateTime decidedAt;
    }
}
