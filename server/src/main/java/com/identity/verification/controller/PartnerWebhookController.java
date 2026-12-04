package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.ExternalDtos.*;
import com.identity.verification.service.VerificationService;
import com.identity.verification.service.WebhookDispatcherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/external")
@RequiredArgsConstructor
@Tag(name = "External B2B Integration & Webhooks", description = "Endpoints for B2B partner verification triggers and signed webhook registrations")
public class PartnerWebhookController {

    private final VerificationService verificationService;
    private final WebhookDispatcherService webhookDispatcherService;

    @PostMapping("/verifications")
    @Operation(summary = "Trigger verification flow from external B2B partner system")
    public ResponseEntity<PartnerVerificationTriggerResponse> triggerVerification(
            @Valid @RequestBody PartnerVerificationTriggerRequest request,
            @AuthenticationPrincipal User partner
    ) {
        PartnerVerificationTriggerResponse response = verificationService.triggerPartnerVerification(partner, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/webhooks/register")
    @Operation(summary = "Register B2B partner webhook URL for asynchronous event notifications")
    public ResponseEntity<WebhookResponse> registerWebhook(
            @Valid @RequestBody RegisterWebhookRequest request,
            @AuthenticationPrincipal User partner
    ) {
        WebhookResponse response = webhookDispatcherService.registerWebhook(partner, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/webhooks")
    @Operation(summary = "Get list of registered webhooks for partner")
    public ResponseEntity<List<WebhookResponse>> getWebhooks(@AuthenticationPrincipal User partner) {
        List<WebhookResponse> webhooks = webhookDispatcherService.getPartnerWebhooks(partner.getId());
        return ResponseEntity.ok(webhooks);
    }
}
