package com.identity.verification.repository;

import com.identity.verification.domain.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    
    @Query("SELECT a FROM AuditLog a ORDER BY a.eventTimestamp DESC")
    List<AuditLog> findAllOrderByEventTimestampDesc();

    @Query(value = "SELECT * FROM audit_logs ORDER BY event_timestamp DESC LIMIT 1", nativeQuery = true)
    Optional<AuditLog> findLatestLog();
}
