package com.identity.verification.controller;

import com.identity.verification.service.DocumentOcrService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentOcrService documentOcrService;

    @Data
    public static class UploadIntentRequestDto {
        private UUID applicationId;
        private String documentType;
        private String fileName;
    }

    @Data
    public static class ProcessOcrRequestDto {
        private UUID applicationId;
        private String documentType;
        private String storagePath;
    }

    @PostMapping("/upload-intent")
    public ResponseEntity<Map<String, String>> uploadIntent(@RequestBody UploadIntentRequestDto request) {
        Map<String, String> response = documentOcrService.generateUploadIntent(
                request.getApplicationId(),
                request.getDocumentType(),
                request.getFileName()
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/process-ocr")
    public ResponseEntity<Map<String, Object>> processOcr(@RequestBody ProcessOcrRequestDto request) {
        Map<String, Object> response = documentOcrService.processOcr(
                request.getApplicationId(),
                request.getDocumentType(),
                request.getStoragePath()
        );
        return ResponseEntity.ok(response);
    }
}
