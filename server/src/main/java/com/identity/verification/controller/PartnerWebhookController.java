package com.identity.verification.controller;

import com.identity.verification.domain.PartnerWebhook;
import com.identity.verification.service.WebhookDispatcherService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/external")
@RequiredArgsConstructor
public class PartnerWebhookController {

    private final WebhookDispatcherService webhookDispatcherService;

    @Data
    public static class WebhookRegisterRequestDto {
        private String targetUrl;
        private List<String> eventTypes;
    }

    @GetMapping("/webhooks")
    public ResponseEntity<List<PartnerWebhook>> getWebhooks() {
        return ResponseEntity.ok(webhookDispatcherService.getWebhooks(null));
    }

    @PostMapping({"/webhooks", "/webhooks/register"})
    public ResponseEntity<PartnerWebhook> registerWebhook(@RequestBody WebhookRegisterRequestDto request) {
        UUID partnerId = UUID.randomUUID();
        PartnerWebhook webhook = webhookDispatcherService.registerWebhook(
                partnerId,
                request.getTargetUrl(),
                request.getEventTypes()
        );
        return ResponseEntity.ok(webhook);
    }
}
