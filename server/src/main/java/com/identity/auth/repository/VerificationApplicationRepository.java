package com.identity.auth.repository;

import com.identity.auth.model.VerificationApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface VerificationApplicationRepository extends JpaRepository<VerificationApplication, UUID> {
    List<VerificationApplication> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<VerificationApplication> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);
    List<VerificationApplication> findByStatus(String status);
}
