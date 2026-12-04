package com.identity.verification.repository;

import com.identity.verification.domain.PartnerWebhook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PartnerWebhookRepository extends JpaRepository<PartnerWebhook, UUID> {
    List<PartnerWebhook> findByPartnerId(UUID partnerId);
    List<PartnerWebhook> findByIsActiveTrue();
}
