package com.identity.verification.service;

import com.identity.verification.domain.PartnerWebhook;
import com.identity.verification.repository.PartnerWebhookRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebhookDispatcherService {

    private final PartnerWebhookRepository webhookRepository;
    private final CryptoService cryptoService;

    @Transactional
    public PartnerWebhook registerWebhook(UUID partnerId, String targetUrl, List<String> eventTypes) {
        String secretKey = UUID.randomUUID().toString().replace("-", "");
        String secretKeyHash = cryptoService.sha256Hex(secretKey);

        PartnerWebhook webhook = PartnerWebhook.builder()
                .partnerId(partnerId)
                .targetUrl(targetUrl)
                .secretKeyHash(secretKeyHash)
                .eventTypes(eventTypes != null ? eventTypes.toString() : "[\"ALL\"]")
                .isActive(true)
                .build();

        return webhookRepository.save(webhook);
    }

    public List<PartnerWebhook> getWebhooks(UUID partnerId) {
        if (partnerId == null) {
            return webhookRepository.findAll();
        }
        return webhookRepository.findByPartnerId(partnerId);
    }

    public void dispatchEvent(String eventType, Map<String, Object> payload) {
        List<PartnerWebhook> activeWebhooks = webhookRepository.findByIsActiveTrue();
        for (PartnerWebhook webhook : activeWebhooks) {
            try {
                String payloadStr = payload.toString();
                String hmacSignature = cryptoService.sha256Hex(webhook.getSecretKeyHash() + ":" + payloadStr);
                log.info("Simulating Webhook Delivery to {} for event {} with HMAC Signature {}",
                        webhook.getTargetUrl(), eventType, hmacSignature);
            } catch (Exception e) {
                log.warn("Failed to dispatch webhook to {}: {}", webhook.getTargetUrl(), e.getMessage());
            }
        }
    }
}
