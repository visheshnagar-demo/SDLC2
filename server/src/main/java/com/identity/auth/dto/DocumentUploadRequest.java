package com.identity.auth.dto;

import jakarta.validation.constraints.NotBlank;

public class DocumentUploadRequest {

    @NotBlank(message = "Document type is required (e.g. PASSPORT, DRIVERS_LICENSE, NATIONAL_ID)")
    private String documentType;

    private String documentImageBase64;

    public DocumentUploadRequest() {}

    public DocumentUploadRequest(String documentType, String documentImageBase64) {
        this.documentType = documentType;
        this.documentImageBase64 = documentImageBase64;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentImageBase64() {
        return documentImageBase64;
    }

    public void setDocumentImageBase64(String documentImageBase64) {
        this.documentImageBase64 = documentImageBase64;
    }
}
