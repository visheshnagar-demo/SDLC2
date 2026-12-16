package com.identity.verification.dto;

import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

public class AuditDtos {

    @Builder
    public record AuditLogDto(
            UUID id,
            LocalDateTime eventTimestamp,
            String actorEmail,
            String actorRole,
            String action,
            String entityType,
            String entityId,
            String previousHash,
            String currentHash
    ) {}

    public record SystemConfigurationUpdateRequest(
            String configKey,
            String configValue,
            String description
    ) {}

    @Builder
    public record SystemConfigurationDto(
            String configKey,
            String configValue,
            String description,
            LocalDateTime updatedAt
    ) {}
}
