package com.identity.verification.repository;

import com.identity.verification.domain.BiometricVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BiometricVerificationRepository extends JpaRepository<BiometricVerification, UUID> {
    List<BiometricVerification> findByApplicationIdOrderByCreatedAtDesc(UUID applicationId);
    Optional<BiometricVerification> findFirstByApplicationIdOrderByCreatedAtDesc(UUID applicationId);
}
