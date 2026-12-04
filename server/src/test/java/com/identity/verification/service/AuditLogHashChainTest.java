package com.identity.verification.service;

import com.identity.verification.domain.AuditLog;
import com.identity.verification.domain.User;
import com.identity.verification.dto.AdminDtos.AuditTrailVerificationResult;
import com.identity.verification.repository.AuditLogRepository;
import com.identity.verification.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
public class AuditLogHashChainTest {

    @Autowired
    private AdminAuditService adminAuditService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("Audit logs must maintain valid SHA-256 cryptographic hash chain integrity")
    @Transactional
    void testAuditLogHashChainIntegrity() {
        User admin = userRepository.findByEmail("admin@example.com").orElse(null);

        AuditLog log1 = adminAuditService.logAction(admin, "TEST_ACTION_1", "ENTITY_A", "1001", "127.0.0.1", "TestAgent", null, "{\"val\": 1}");
        AuditLog log2 = adminAuditService.logAction(admin, "TEST_ACTION_2", "ENTITY_A", "1001", "127.0.0.1", "TestAgent", "{\"val\": 1}", "{\"val\": 2}");

        assertNotNull(log1.getCurrentHash());
        assertNotNull(log2.getCurrentHash());
        assertEquals(log1.getCurrentHash(), log2.getPreviousHash());

        AuditTrailVerificationResult result = adminAuditService.verifyAuditTrailIntegrity();
        assertTrue(result.isChainValid(), "Expected audit trail hash chain to be cryptographically valid");
    }
}
