package com.identity.verification.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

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
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "application_id", nullable = false)
    private VerificationApplication application;

    @Column(name = "document_type", nullable = false)
    private String documentType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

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

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
