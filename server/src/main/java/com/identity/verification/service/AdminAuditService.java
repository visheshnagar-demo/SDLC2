package com.identity.verification.service;

import com.identity.verification.domain.AuditLog;
import com.identity.verification.domain.SystemConfiguration;
import com.identity.verification.domain.User;
import com.identity.verification.dto.AdminDtos.*;
import com.identity.verification.repository.AuditLogRepository;
import com.identity.verification.repository.SystemConfigurationRepository;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminAuditService {

    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";
    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS");

    private final AuditLogRepository auditLogRepository;
    private final SystemConfigurationRepository systemConfigurationRepository;
    private final UserRepository userRepository;
    private final CryptoService cryptoService;

    @Transactional
    public synchronized AuditLog logAction(
            User actor,
            String action,
            String entityType,
            String entityId,
            String ipAddress,
            String userAgent,
            String payloadBefore,
            String payloadAfter
    ) {
        String actorEmail = actor != null ? actor.getEmail() : "SYSTEM";
        String actorRole = actor != null ? actor.getRole() : "SYSTEM";
        UUID actorId = actor != null ? actor.getId() : null;

        // Fetch latest audit log for hash chaining
        Optional<AuditLog> latestLog = auditLogRepository.findLatestAuditLog();
        String previousHash = latestLog.map(AuditLog::getCurrentHash).orElse(GENESIS_HASH);

        LocalDateTime now = LocalDateTime.now().truncatedTo(ChronoUnit.MILLIS);
        String timestampStr = now.format(ISO_FORMATTER);

        String rawChainData = String.format("%s|%s|%s|%s|%s|%s|%s",
                previousHash,
                timestampStr,
                actorEmail,
                action,
                entityType,
                entityId,
                payloadAfter != null ? payloadAfter : ""
        );
        String currentHash = cryptoService.sha256Hex(rawChainData);

        AuditLog auditLog = AuditLog.builder()
                .eventTimestamp(now)
                .timestampStr(timestampStr)
                .actorId(actorId)
                .actorEmail(actorEmail)
                .actorRole(actorRole)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .payloadBefore(payloadBefore)
                .payloadAfter(payloadAfter)
                .previousHash(previousHash)
                .currentHash(currentHash)
                .build();

        AuditLog saved = auditLogRepository.save(auditLog);
        log.info("Appended immutable audit log [{}]: action={}, entity={}:{}, hash={}",
                saved.getId(), action, entityType, entityId, currentHash);
        return saved;
    }

    public List<AuditLogDto> getAllAuditLogs() {
        List<AuditLog> logs = auditLogRepository.findAllByOrderByEventTimestampDesc();
        return logs.stream().map(this::toDto).collect(Collectors.toList());
    }

    public AuditTrailVerificationResult verifyAuditTrailIntegrity() {
        List<AuditLog> allLogs = auditLogRepository.findAll();
        if (allLogs.isEmpty()) {
            return AuditTrailVerificationResult.builder()
                    .chainValid(true)
                    .totalRecords(0)
                    .build();
        }

        // Map by previousHash to walk the linked chain
        Map<String, AuditLog> byPrevHash = new HashMap<>();
        for (AuditLog l : allLogs) {
            byPrevHash.put(l.getPreviousHash(), l);
        }

        String currentPointer = GENESIS_HASH;
        int verifiedCount = 0;

        while (byPrevHash.containsKey(currentPointer)) {
            AuditLog logItem = byPrevHash.get(currentPointer);

            String timeString = logItem.getTimestampStr() != null
                    ? logItem.getTimestampStr()
                    : logItem.getEventTimestamp().format(ISO_FORMATTER);

            String rawChainData = String.format("%s|%s|%s|%s|%s|%s|%s",
                    logItem.getPreviousHash(),
                    timeString,
                    logItem.getActorEmail(),
                    logItem.getAction(),
                    logItem.getEntityType(),
                    logItem.getEntityId(),
                    logItem.getPayloadAfter() != null ? logItem.getPayloadAfter() : ""
            );
            String computedHash = cryptoService.sha256Hex(rawChainData);

            if (!logItem.getCurrentHash().equals(computedHash)) {
                return AuditTrailVerificationResult.builder()
                        .chainValid(false)
                        .totalRecords(allLogs.size())
                        .errorDetail(String.format("Hash mismatch at log ID %s: stored %s vs computed %s",
                                logItem.getId(), logItem.getCurrentHash(), computedHash))
                        .build();
            }

            currentPointer = logItem.getCurrentHash();
            verifiedCount++;
        }

        boolean allLinked = (verifiedCount == allLogs.size());

        return AuditTrailVerificationResult.builder()
                .chainValid(allLinked)
                .totalRecords(allLogs.size())
                .errorDetail(allLinked ? null : String.format("Chain incomplete: verified %d of %d records", verifiedCount, allLogs.size()))
                .build();
    }

    public List<SystemConfigurationDto> getConfigurations() {
        return systemConfigurationRepository.findAll().stream()
                .map(c -> SystemConfigurationDto.builder()
                        .configKey(c.getConfigKey())
                        .configValue(c.getConfigValue())
                        .description(c.getDescription())
                        .updatedBy(c.getUpdatedBy() != null ? c.getUpdatedBy().getId() : null)
                        .updatedAt(c.getUpdatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public List<SystemConfigurationDto> updateConfigurations(Map<String, String> updates, User adminUser) {
        List<SystemConfigurationDto> results = new ArrayList<>();

        for (Map.Entry<String, String> entry : updates.entrySet()) {
            String key = entry.getKey();
            String newValue = entry.getValue();

            Optional<SystemConfiguration> opt = systemConfigurationRepository.findByConfigKey(key);
            String oldValue = opt.map(SystemConfiguration::getConfigValue).orElse(null);

            SystemConfiguration config = opt.orElseGet(() -> SystemConfiguration.builder()
                    .configKey(key)
                    .description("Dynamic system configuration parameter")
                    .build());

            config.setConfigValue(newValue);
            config.setUpdatedBy(adminUser);
            SystemConfiguration saved = systemConfigurationRepository.save(config);

            logAction(
                    adminUser,
                    "SYSTEM_CONFIGURATION_UPDATED",
                    "SYSTEM_CONFIGURATION",
                    key,
                    null,
                    null,
                    oldValue,
                    newValue
            );

            results.add(SystemConfigurationDto.builder()
                    .configKey(saved.getConfigKey())
                    .configValue(saved.getConfigValue())
                    .description(saved.getDescription())
                    .updatedBy(adminUser != null ? adminUser.getId() : null)
                    .updatedAt(saved.getUpdatedAt())
                    .build());
        }

        return results;
    }

    public double getNumericConfig(String key, double defaultValue) {
        return systemConfigurationRepository.findByConfigKey(key)
                .map(c -> {
                    try {
                        return Double.parseDouble(c.getConfigValue());
                    } catch (NumberFormatException e) {
                        return defaultValue;
                    }
                })
                .orElse(defaultValue);
    }

    private AuditLogDto toDto(AuditLog log) {
        return AuditLogDto.builder()
                .id(log.getId())
                .eventTimestamp(log.getEventTimestamp())
                .actorId(log.getActorId())
                .actorEmail(log.getActorEmail())
                .actorRole(log.getActorRole())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .ipAddress(log.getIpAddress())
                .userAgent(log.getUserAgent())
                .payloadBefore(log.getPayloadBefore())
                .payloadAfter(log.getPayloadAfter())
                .previousHash(log.getPreviousHash())
                .currentHash(log.getCurrentHash())
                .hashVerified(true)
                .build();
    }
}
