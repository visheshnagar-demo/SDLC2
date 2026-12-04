package com.identity.verification.repository;

import com.identity.verification.domain.IdentityDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface IdentityDocumentRepository extends JpaRepository<IdentityDocument, UUID> {
    List<IdentityDocument> findByApplicationId(UUID applicationId);
    Optional<IdentityDocument> findFirstByApplicationId(UUID applicationId);
}
