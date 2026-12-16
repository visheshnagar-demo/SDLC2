package com.identity.verification.dto;

import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

public class ComplianceDtos {

    @Builder
    public record FlaggedApplicationDto(
            UUID applicationId,
            UUID id,
            String applicantEmail,
            Double riskScore,
            Double risk_score,
            String riskTier,
            String risk_tier,
            String status,
            LocalDateTime createdAt
    ) {}

    public record ComplianceDecisionRequest(
            String decision,
            String reason
    ) {}

    @Builder
    public record ComplianceDecisionResponse(
            UUID applicationId,
            String status,
            LocalDateTime decidedAt
    ) {}
}
