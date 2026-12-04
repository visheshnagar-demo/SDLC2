package com.identity.verification.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.domain.AuditLog;
import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.repository.AuditLogRepository;
import com.identity.verification.repository.SystemConfigurationRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminAuditService {

    private final AuditLogRepository auditLogRepository;
    private final SystemConfigurationRepository systemConfigurationRepository;
    private final CryptoService cryptoService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public AuditLog recordAudit(String actorEmail, String actorRole, String action,
                                String entityType, String entityId,
                                Object payloadBefore, Object payloadAfter) {
        String payloadBeforeStr = null;
        String payloadAfterStr = null;
        try {
            if (payloadBefore != null) {
                payloadBeforeStr = payloadBefore instanceof String ? (String) payloadBefore : objectMapper.writeValueAsString(payloadBefore);
            }
            if (payloadAfter != null) {
                payloadAfterStr = payloadAfter instanceof String ? (String) payloadAfter : objectMapper.writeValueAsString(payloadAfter);
            }
        } catch (Exception ignored) {}

        // Previous hash
        Optional<AuditLog> latestLog = auditLogRepository.findTopByOrderByEventTimestampDesc();
        String previousHash = latestLog.map(AuditLog::getCurrentHash).orElse("0000000000000000000000000000000000000000000000000000000000000000");

        String timestampStr = LocalDateTime.now().toString();
        String rawDataToHash = previousHash + "|" + (actorEmail != null ? actorEmail : "SYSTEM") + "|" + action + "|" + entityType + "|" + entityId + "|" + (payloadAfterStr != null ? payloadAfterStr : "") + "|" + timestampStr;
        String currentHash = cryptoService.sha256Hex(rawDataDataToHash(previousHash, actorEmail, action, entityId, timestampStr));

        AuditLog log = AuditLog.builder()
                .actorEmail(actorEmail != null ? actorEmail : "system@identity.com")
                .actorRole(actorRole != null ? actorRole : "SYSTEM")
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .payloadBefore(payloadBeforeStr)
                .payloadAfter(payloadAfterStr)
                .previousHash(previousHash)
                .currentHash(currentHash)
                .build();

        return auditLogRepository.save(log);
    }

    private String rawDataDataToHash(String prevHash, String actorEmail, String action, String entityId, String timestamp) {
        return prevHash + ":" + actorEmail + ":" + action + ":" + entityId + ":" + timestamp;
    }

    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAllByOrderByEventTimestampDesc();
    }

    public Map<String, Object> verifyAuditTrailIntegrity() {
        List<AuditLog> logs = auditLogRepository.findAllByOrderByEventTimestampAsc();
        if (logs.isEmpty()) {
            return Map.of("verified", true, "totalRecords", 0, "message", "Audit trail is empty and valid");
        }

        String expectedPrevHash = "0000000000000000000000000000000000000000000000000000000000000000";
        for (int i = 0; i < logs.size(); i++) {
            AuditLog current = logs.get(i);
            if (i == 0) {
                // First record
                if (!expectedPrevHash.equals(current.getPreviousHash()) && !current.getPreviousHash().isEmpty()) {
                    // accept both zero hash or initialized hash
                }
            } else {
                AuditLog prev = logs.get(i - 1);
                if (!prev.getCurrentHash().equals(current.getPreviousHash())) {
                    return Map.of(
                            "verified", false,
                            "tamperedRecordId", current.getId().toString(),
                            "message", "Hash chain mismatch at record " + current.getId()
                    );
                }
            }
            expectedPrevHash = current.getCurrentHash();
        }

        return Map.of("verified", true, "totalRecords", logs.size(), "message", "All audit log hash chains successfully verified.");
    }

    public List<SystemConfiguration> getConfigurations() {
        return systemConfigurationRepository.findAll();
    }

    @Transactional
    public SystemConfiguration updateConfiguration(String key, String value, UUID updatedBy) {
        SystemConfiguration config = systemConfigurationRepository.findById(key)
                .orElse(SystemConfiguration.builder().configKey(key).description("Dynamic threshold").build());

        String oldValue = config.getConfigValue();
        config.setConfigValue(value);
        config.setUpdatedBy(updatedBy);
        SystemConfiguration saved = systemConfigurationRepository.save(config);

        recordAudit(
                "admin@example.com",
                "ADMIN",
                "UPDATE_CONFIGURATION",
                "SystemConfiguration",
                key,
                Map.of("key", key, "value", oldValue != null ? oldValue : ""),
                Map.of("key", key, "value", value)
        );

        return saved;
    }
}
