package com.identity.verification.repository;

import com.identity.verification.domain.VerificationApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface VerificationApplicationRepository extends JpaRepository<VerificationApplication, UUID> {
    List<VerificationApplication> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<VerificationApplication> findByStatusOrderByCreatedAtDesc(String status);
    List<VerificationApplication> findByStatusInOrderByCreatedAtDesc(List<String> statuses);
    List<VerificationApplication> findAllByOrderByCreatedAtDesc();
}
