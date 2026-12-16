package com.identity.verification.service;

import com.identity.verification.domain.AuditLog;
import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.domain.User;
import com.identity.verification.dto.AuditDtos.*;
import com.identity.verification.repository.AuditLogRepository;
import com.identity.verification.repository.SystemConfigurationRepository;
import com.identity.verification.security.CryptoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AdminAuditService {

    private final AuditLogRepository auditLogRepository;
    private final SystemConfigurationRepository configRepository;
    private final CryptoService cryptoService;

    public AdminAuditService(AuditLogRepository auditLogRepository,
                             SystemConfigurationRepository configRepository,
                             CryptoService cryptoService) {
        this.auditLogRepository = auditLogRepository;
        this.configRepository = configRepository;
        this.cryptoService = cryptoService;
    }

    @Transactional
    public synchronized AuditLog recordAudit(UUID actorId,
                                            String actorEmail,
                                            String actorRole,
                                            String action,
                                            String entityType,
                                            String entityId,
                                            String payloadBefore,
                                            String payloadAfter) {
        Optional<AuditLog> latestLog = auditLogRepository.findLatestLog();
        String previousHash = latestLog.map(AuditLog::getCurrentHash).orElse("0000000000000000000000000000000000000000000000000000000000000000");

        LocalDateTime now = LocalDateTime.now();
        String currentHash = cryptoService.computeAuditHash(previousHash, (payloadBefore != null ? payloadBefore : "") + "->" + (payloadAfter != null ? payloadAfter : ""), now.toString());

        AuditLog log = AuditLog.builder()
                .id(UUID.randomUUID())
                .eventTimestamp(now)
                .actorId(actorId)
                .actorEmail(actorEmail != null ? actorEmail : "system@sdlc.local")
                .actorRole(actorRole != null ? actorRole : "SYSTEM")
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .payloadBefore(payloadBefore)
                .payloadAfter(payloadAfter)
                .previousHash(previousHash)
                .currentHash(currentHash)
                .build();

        return auditLogRepository.save(log);
    }

    public List<AuditLogDto> getAuditLogs() {
        return auditLogRepository.findAllOrderByEventTimestampDesc().stream()
                .map(a -> AuditLogDto.builder()
                        .id(a.getId())
                        .eventTimestamp(a.getEventTimestamp())
                        .actorEmail(a.getActorEmail())
                        .actorRole(a.getActorRole())
                        .action(a.getAction())
                        .entityType(a.getEntityType())
                        .entityId(a.getEntityId())
                        .previousHash(a.getPreviousHash())
                        .currentHash(a.getCurrentHash())
                        .build())
                .toList();
    }

    @Transactional
    public SystemConfigurationDto updateConfiguration(SystemConfigurationUpdateRequest request, User admin) {
        SystemConfiguration config = configRepository.findById(request.configKey())
                .orElse(SystemConfiguration.builder().configKey(request.configKey()).build());

        String previousValue = config.getConfigValue();
        config.setConfigValue(request.configValue());
        if (request.description() != null) {
            config.setDescription(request.description());
        }
        config.setUpdatedBy(admin);
        config.setUpdatedAt(LocalDateTime.now());

        config = configRepository.save(config);

        recordAudit(
                admin != null ? admin.getId() : null,
                admin != null ? admin.getEmail() : "admin@example.com",
                admin != null ? admin.getRole() : "ADMIN",
                "CONFIGURATION_UPDATED",
                "SYSTEM_CONFIG",
                config.getConfigKey(),
                previousValue,
                config.getConfigValue()
        );

        return SystemConfigurationDto.builder()
                .configKey(config.getConfigKey())
                .configValue(config.getConfigValue())
                .description(config.getDescription())
                .updatedAt(config.getUpdatedAt())
                .build();
    }
}
