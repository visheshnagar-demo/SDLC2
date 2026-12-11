package com.identity.auth.dto;

import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.UUID;

public class DocumentResponse {

    private UUID id;
    private UUID applicationId;
    private String documentType;
    private String documentNumber;
    private String extractedName;
    private LocalDate extractedDob;
    private String documentImagePath;
    private String ocrStatus;
    private String ocrRawPayload;
    private ZonedDateTime createdAt;

    public DocumentResponse() {}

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
