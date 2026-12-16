package com.identity.verification.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "identity_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IdentityDocument {

    @Id
    @Column(columnDefinition = "UUID")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private VerificationApplication application;

    @Column(name = "document_type", nullable = false)
    private String documentType;

    @Column(name = "document_number_encrypted", nullable = false, columnDefinition = "TEXT")
    private String documentNumberEncrypted;

    @Column(name = "document_number_hash", nullable = false)
    private String documentNumberHash;

    @Column(name = "issuing_country", nullable = false, length = 10)
    private String issuingCountry;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "storage_path_front", nullable = false, length = 512)
    private String storagePathFront;

    @Column(name = "storage_path_back", length = 512)
    private String storagePathBack;

    @Column(name = "ocr_raw_payload_encrypted", columnDefinition = "TEXT")
    private String ocrRawPayloadEncrypted;

    @Column(name = "ocr_confidence")
    private Double ocrConfidence;

    @Column(name = "mrz_valid", nullable = false)
    @Builder.Default
    private Boolean mrzValid = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (mrzValid == null) {
            mrzValid = false;
        }
    }
}
