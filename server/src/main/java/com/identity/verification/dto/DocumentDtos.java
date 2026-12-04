package com.identity.verification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class DocumentDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UploadIntentRequest {
        @NotNull(message = "applicationId is required")
        private UUID applicationId;

        @NotBlank(message = "documentType is required")
        private String documentType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

        @NotBlank(message = "fileName is required")
        private String fileName;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UploadIntentResponse {
        private String uploadUrl;
        private String storagePath;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProcessOcrRequest {
        @NotNull(message = "applicationId is required")
        private UUID applicationId;

        @NotBlank(message = "documentType is required")
        private String documentType;

        @NotBlank(message = "storagePath is required")
        private String storagePath;

        private String rawTextOverride; // Optional manual / test input
        private String documentNumber;  // Optional manual / test input
        private String issuingCountry;   // Optional manual / test input
        private LocalDate expiryDate;    // Optional manual / test input
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProcessOcrResponse {
        private UUID documentId;
        private UUID applicationId;
        private String documentType;
        private String issuingCountry;
        private Double ocrConfidence;
        private Boolean mrzValid;
        private String extractedDocumentNumber;
        private LocalDate expiryDate;
        private String status;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DocumentDetailDto {
        private UUID id;
        private UUID applicationId;
        private String documentType;
        private String issuingCountry;
        private LocalDate expiryDate;
        private String storagePathFront;
        private String storagePathBack;
        private Double ocrConfidence;
        private Boolean mrzValid;
        private String documentNumberMasked;
        private LocalDateTime createdAt;
    }
}
