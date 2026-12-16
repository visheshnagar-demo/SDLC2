package com.identity.verification.controller;

import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.service.DocumentOcrService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/documents")
@Tag(name = "Document Ingestion & OCR", description = "Secure Document Upload Intent and OCR Processing")
public class DocumentController {

    private final DocumentOcrService documentService;

    public DocumentController(DocumentOcrService documentService) {
        this.documentService = documentService;
    }

    @PostMapping("/upload-intent")
    @Operation(summary = "Generate pre-signed upload URL for identity document")
    public ResponseEntity<UploadIntentResponse> uploadIntent(@RequestBody UploadIntentRequest request) {
        return ResponseEntity.ok(documentService.createUploadIntent(request));
    }

    @PostMapping("/process-ocr")
    @Operation(summary = "Trigger OCR processing and MRZ checksum validation")
    public ResponseEntity<ProcessOcrResponse> processOcr(@RequestBody ProcessOcrRequest request) {
        return ResponseEntity.ok(documentService.processOcr(request));
    }
}
