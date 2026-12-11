package com.identity.auth.dto;

import java.time.LocalDate;

public class OcrExtractionResult {

    private String documentType;
    private String documentNumber;
    private String extractedName;
    private LocalDate extractedDob;
    private String ocrStatus;
    private String rawPayload;

    public OcrExtractionResult() {}

    public OcrExtractionResult(String documentType, String documentNumber, String extractedName, LocalDate extractedDob, String ocrStatus, String rawPayload) {
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        this.extractedName = extractedName;
        this.extractedDob = extractedDob;
        this.ocrStatus = ocrStatus;
        this.rawPayload = rawPayload;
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

    public String getOcrStatus() {
        return ocrStatus;
    }

    public void setOcrStatus(String ocrStatus) {
        this.ocrStatus = ocrStatus;
    }

    public String getRawPayload() {
        return rawPayload;
    }

    public void setRawPayload(String rawPayload) {
        this.rawPayload = rawPayload;
    }
}
