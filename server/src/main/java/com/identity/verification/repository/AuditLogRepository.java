package com.identity.verification.repository;

import com.identity.verification.domain.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    Optional<AuditLog> findTopByOrderByEventTimestampDesc();
    List<AuditLog> findAllByOrderByEventTimestampDesc();
    List<AuditLog> findAllByOrderByEventTimestampAsc();
}
