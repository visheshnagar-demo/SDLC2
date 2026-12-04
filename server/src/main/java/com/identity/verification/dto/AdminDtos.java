package com.identity.verification.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public class AdminDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditLogDto {
        private UUID id;
        private LocalDateTime eventTimestamp;
        private UUID actorId;
        private String actorEmail;
        private String actorRole;
        private String action;
        private String entityType;
        private String entityId;
        private String ipAddress;
        private String userAgent;
        private String payloadBefore;
        private String payloadAfter;
        private String previousHash;
        private String currentHash;
        private Boolean hashVerified;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SystemConfigurationDto {
        private String configKey;
        private String configValue;
        private String description;
        private UUID updatedBy;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateConfigurationsRequest {
        private Map<String, String> configurations;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditTrailVerificationResult {
        private boolean chainValid;
        private int totalRecords;
        private String errorDetail;
    }
}
