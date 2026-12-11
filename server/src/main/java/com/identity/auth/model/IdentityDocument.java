package com.identity.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "identity_documents")
public class IdentityDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "application_id", nullable = false)
    private UUID applicationId;

    @Column(name = "document_type", nullable = false, length = 50)
    private String documentType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

    @Column(name = "document_number", length = 100)
    private String documentNumber;

    @Column(name = "extracted_name", length = 255)
    private String extractedName;

    @Column(name = "extracted_dob")
    private LocalDate extractedDob;

    @Column(name = "document_image_path", nullable = false, length = 512)
    private String documentImagePath;

    @Column(name = "ocr_status", nullable = false, length = 50)
    private String ocrStatus = "PENDING"; // PENDING, SUCCESS, FAILED

    @Column(name = "ocr_raw_payload", columnDefinition = "TEXT")
    private String ocrRawPayload;

    @Column(name = "created_at", nullable = false)
    private ZonedDateTime createdAt;

    public IdentityDocument() {}

    public IdentityDocument(UUID applicationId, String documentType, String documentImagePath) {
        this.applicationId = applicationId;
        this.documentType = documentType;
        this.documentImagePath = documentImagePath;
        this.ocrStatus = "PENDING";
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = ZonedDateTime.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getApplicationId() {
        return applicationId;
    }

    public void setApplicationId(UUID applicationId) {
        this.applicationId = applicationId;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }

    public String getExtractedName() {
        return extractedName;
    }

    public void setExtractedName(String extractedName) {
        this.extractedName = extractedName;
    }

    public LocalDate getExtractedDob() {
        return extractedDob;
    }

    public void setExtractedDob(LocalDate extractedDob) {
        this.extractedDob = extractedDob;
    }

    public String getDocumentImagePath() {
        return documentImagePath;
    }

    public void setDocumentImagePath(String documentImagePath) {
        this.documentImagePath = documentImagePath;
    }

    public String getOcrStatus() {
        return ocrStatus;
    }

    public void setOcrStatus(String ocrStatus) {
        this.ocrStatus = ocrStatus;
    }

    public String getOcrRawPayload() {
        return ocrRawPayload;
    }

    public void setOcrRawPayload(String ocrRawPayload) {
        this.ocrRawPayload = ocrRawPayload;
    }

    public ZonedDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(ZonedDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
