package com.identity.verification.service;

import com.identity.verification.domain.PartnerWebhook;
import com.identity.verification.domain.User;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.repository.PartnerWebhookRepository;
import com.identity.verification.security.CryptoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class WebhookDispatcherService {

    private final PartnerWebhookRepository webhookRepository;
    private final CryptoService cryptoService;

    public WebhookDispatcherService(PartnerWebhookRepository webhookRepository,
                                  CryptoService cryptoService) {
        this.webhookRepository = webhookRepository;
        this.cryptoService = cryptoService;
    }

    @Transactional
    public PartnerWebhookResponse registerWebhook(PartnerWebhookRegisterRequest request, User partner) {
        PartnerWebhook webhook = PartnerWebhook.builder()
                .id(UUID.randomUUID())
                .partner(partner)
                .targetUrl(request.targetUrl())
                .secretKeyHash(cryptoService.sha256Hex(request.secretKey() != null ? request.secretKey() : "default-secret"))
                .eventTypes(request.eventTypes() != null ? request.eventTypes() : "[\"VERIFICATION_STATUS_CHANGED\"]")
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        webhook = webhookRepository.save(webhook);

        return PartnerWebhookResponse.builder()
                .id(webhook.getId())
                .targetUrl(webhook.getTargetUrl())
                .isActive(webhook.getIsActive())
                .createdAt(webhook.getCreatedAt())
                .build();
    }

    public List<PartnerWebhookResponse> getPartnerWebhooks(User partner) {
        return webhookRepository.findByPartnerId(partner.getId()).stream()
                .map(w -> PartnerWebhookResponse.builder()
                        .id(w.getId())
                        .targetUrl(w.getTargetUrl())
                        .isActive(w.getIsActive())
                        .createdAt(w.getCreatedAt())
                        .build())
                .toList();
    }
}
