package com.identity.verification.repository;

import com.identity.verification.domain.VerificationApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface VerificationApplicationRepository extends JpaRepository<VerificationApplication, UUID> {
    List<VerificationApplication> findByUserId(UUID userId);
    List<VerificationApplication> findByStatus(String status);
    List<VerificationApplication> findByStatusIn(List<String> statuses);
}
