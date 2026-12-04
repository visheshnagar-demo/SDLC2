package com.identity.verification.service;

import com.identity.verification.domain.PartnerWebhook;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.ExternalDtos.*;
import com.identity.verification.repository.PartnerWebhookRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebhookDispatcherService {

    private final PartnerWebhookRepository webhookRepository;
    private final CryptoService cryptoService;

    @Transactional
    public WebhookResponse registerWebhook(User partner, RegisterWebhookRequest request) {
        String secretKey = request.getSecretKey() != null && !request.getSecretKey().isBlank()
                ? request.getSecretKey()
                : UUID.randomUUID().toString();

        String secretHash = cryptoService.sha256Hex(secretKey);
        String eventTypes = request.getEventTypes() != null ? request.getEventTypes() : "[\"VERIFICATION_COMPLETED\",\"VERIFICATION_FLAGGED\"]";

        PartnerWebhook webhook = PartnerWebhook.builder()
                .partner(partner)
                .targetUrl(request.getTargetUrl())
                .secretKeyHash(secretHash)
                .eventTypes(eventTypes)
                .isActive(true)
                .build();

        PartnerWebhook saved = webhookRepository.save(webhook);
        log.info("Registered B2B webhook [{}] for partner {}", saved.getId(), partner.getEmail());

        return WebhookResponse.builder()
                .id(saved.getId())
                .partnerId(partner.getId())
                .targetUrl(saved.getTargetUrl())
                .eventTypes(saved.getEventTypes())
                .isActive(saved.getIsActive())
                .createdAt(saved.getCreatedAt())
                .updatedAt(saved.getUpdatedAt())
                .build();
    }

    public List<WebhookResponse> getPartnerWebhooks(UUID partnerId) {
        return webhookRepository.findByPartnerId(partnerId).stream()
                .map(w -> WebhookResponse.builder()
                        .id(w.getId())
                        .partnerId(w.getPartner().getId())
                        .targetUrl(w.getTargetUrl())
                        .eventTypes(w.getEventTypes())
                        .isActive(w.getIsActive())
                        .createdAt(w.getCreatedAt())
                        .updatedAt(w.getUpdatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    public void dispatchApplicationEvent(String eventType, VerificationApplication app) {
        List<PartnerWebhook> activeWebhooks = webhookRepository.findByIsActiveTrue();
        for (PartnerWebhook webhook : activeWebhooks) {
            if (webhook.getEventTypes().contains(eventType)) {
                log.info("Dispatching webhook event '{}' for application [{}] to URL: {}",
                        eventType, app.getId(), webhook.getTargetUrl());
            }
        }
    }
}
