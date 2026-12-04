package com.identity.verification.controller;

import com.identity.verification.dto.DocumentDtos.*;
import com.identity.verification.service.DocumentOcrService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/documents")
@RequiredArgsConstructor
@Tag(name = "Documents & OCR", description = "Endpoints for document upload intent and automated OCR parsing with MRZ verification")
public class DocumentController {

    private final DocumentOcrService documentOcrService;

    @PostMapping("/upload-intent")
    @Operation(summary = "Generate pre-signed URL for direct secure document upload")
    public ResponseEntity<UploadIntentResponse> getUploadIntent(@Valid @RequestBody UploadIntentRequest request) {
        UploadIntentResponse response = documentOcrService.generateUploadIntent(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/process-ocr")
    @Operation(summary = "Trigger OCR extraction, MRZ checksum validation, and AES-256-GCM envelope encryption")
    public ResponseEntity<ProcessOcrResponse> processOcr(@Valid @RequestBody ProcessOcrRequest request) {
        ProcessOcrResponse response = documentOcrService.processOcr(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
