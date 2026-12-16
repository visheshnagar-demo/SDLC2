package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.service.ComplianceService;
import com.identity.verification.service.WebhookDispatcherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/external")
@Tag(name = "External Integration & Webhooks", description = "B2B Partner API and Webhook Subscriptions")
public class PartnerWebhookController {

    private final WebhookDispatcherService webhookService;
    private final ComplianceService complianceService;

    public PartnerWebhookController(WebhookDispatcherService webhookService,
                                    ComplianceService complianceService) {
        this.webhookService = webhookService;
        this.complianceService = complianceService;
    }

    @PostMapping("/webhooks/register")
    @Operation(summary = "Register B2B partner webhook endpoint")
    public ResponseEntity<PartnerWebhookResponse> registerWebhook(
            @RequestBody PartnerWebhookRegisterRequest request,
            @AuthenticationPrincipal User partner) {
        return ResponseEntity.status(HttpStatus.CREATED).body(webhookService.registerWebhook(request, partner));
    }

    @GetMapping("/webhooks")
    @Operation(summary = "List registered webhooks for partner")
    public ResponseEntity<List<PartnerWebhookResponse>> getWebhooks(@AuthenticationPrincipal User partner) {
        return ResponseEntity.ok(webhookService.getPartnerWebhooks(partner));
    }

    @PostMapping("/verifications")
    @Operation(summary = "Trigger external partner verification")
    public ResponseEntity<VerificationApplicationDto> triggerExternalVerification(
            @RequestBody ExternalVerificationRequest request,
            @AuthenticationPrincipal User partner) {
        CreateVerificationRequest createReq = new CreateVerificationRequest(request.externalReferenceId());
        return ResponseEntity.status(HttpStatus.CREATED).body(complianceService.createVerification(partner, createReq));
    }
}
