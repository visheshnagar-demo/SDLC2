package com.identity.verification.service;

import com.identity.verification.domain.IdentityDocument;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.repository.IdentityDocumentRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import com.identity.verification.security.CryptoService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class DocumentOcrService {

    private final IdentityDocumentRepository documentRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final CryptoService cryptoService;
    private final AdminAuditService auditService;

    public DocumentOcrService(IdentityDocumentRepository documentRepository,
                              VerificationApplicationRepository applicationRepository,
                              CryptoService cryptoService,
                              AdminAuditService auditService) {
        this.documentRepository = documentRepository;
        this.applicationRepository = applicationRepository;
        this.cryptoService = cryptoService;
        this.auditService = auditService;
    }

    public UploadIntentResponse createUploadIntent(UploadIntentRequest request) {
        String fileName = request.fileName() != null ? request.fileName() : "document.jpg";
        String storagePath = "documents/" + LocalDate.now().getYear() + "/" + UUID.randomUUID() + "-" + fileName;
        String uploadUrl = "https://storage.googleapis.com/identity-docs/" + storagePath;

        return UploadIntentResponse.builder()
                .uploadUrl(uploadUrl)
                .storagePath(storagePath)
                .build();
    }

    @Transactional
    public ProcessOcrResponse processOcr(ProcessOcrRequest request) {
        VerificationApplication application = applicationRepository.findById(request.applicationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));

        // Simulated high-fidelity OCR & MRZ processing
        String dummyDocNumber = "PASS-" + System.currentTimeMillis();
        String encryptedDocNumber = cryptoService.encrypt(dummyDocNumber);
        String docNumberHash = cryptoService.sha256Hex(dummyDocNumber);
        String rawOcrPayload = "{\"document_type\":\"" + request.documentType() + "\",\"country\":\"USA\",\"doc_num\":\"" + dummyDocNumber + "\"}";
        String encryptedOcrPayload = cryptoService.encrypt(rawOcrPayload);

        IdentityDocument doc = IdentityDocument.builder()
                .id(UUID.randomUUID())
                .application(application)
                .documentType(request.documentType() != null ? request.documentType() : "PASSPORT")
                .documentNumberEncrypted(encryptedDocNumber)
                .documentNumberHash(docNumberHash)
                .issuingCountry("USA")
                .expiryDate(LocalDate.now().plusYears(5))
                .storagePathFront(request.storagePath() != null ? request.storagePath() : "documents/default.jpg")
                .ocrRawPayloadEncrypted(encryptedOcrPayload)
                .ocrConfidence(0.95)
                .mrzValid(true)
                .createdAt(LocalDateTime.now())
                .build();

        doc = documentRepository.save(doc);

        auditService.recordAudit(
                application.getUser() != null ? application.getUser().getId() : null,
                application.getUser() != null ? application.getUser().getEmail() : "customer@example.com",
                "CUSTOMER",
                "DOCUMENT_OCR_PROCESSED",
                "IDENTITY_DOCUMENT",
                doc.getId().toString(),
                null,
                "confidence=0.95;mrz_valid=true"
        );

        return ProcessOcrResponse.builder()
                .documentId(doc.getId())
                .issuingCountry(doc.getIssuingCountry())
                .ocrConfidence(doc.getOcrConfidence())
                .mrzValid(doc.getMrzValid())
                .build();
    }
}
