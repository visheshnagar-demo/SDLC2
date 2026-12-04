package com.identity.verification.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

public class ExternalDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PartnerVerificationTriggerRequest {
        @NotBlank(message = "customerEmail is required")
        private String customerEmail;

        private String externalReferenceId;
        private String documentType;
        private String documentNumber;
        private String issuingCountry;
        private String callbackUrl;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PartnerVerificationTriggerResponse {
        private UUID applicationId;
        private UUID customerId;
        private String customerEmail;
        private String externalReferenceId;
        private String status;
        private String verificationPortalUrl;
        private LocalDateTime createdAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RegisterWebhookRequest {
        @NotBlank(message = "targetUrl is required")
        private String targetUrl;

        private String secretKey;
        private String eventTypes; // e.g. ["VERIFICATION_COMPLETED", "VERIFICATION_FLAGGED"]
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WebhookResponse {
        private UUID id;
        private UUID partnerId;
        private String targetUrl;
        private String eventTypes;
        private Boolean isActive;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
