package com.identity.auth.service;

import com.identity.auth.dto.DocumentResponse;
import com.identity.auth.dto.DocumentUploadRequest;
import com.identity.auth.dto.OcrExtractionResult;
import com.identity.auth.dto.VerificationApplicationResponse;
import com.identity.auth.model.AuditLog;
import com.identity.auth.model.IdentityDocument;
import com.identity.auth.model.User;
import com.identity.auth.model.VerificationApplication;
import com.identity.auth.repository.AuditLogRepository;
import com.identity.auth.repository.IdentityDocumentRepository;
import com.identity.auth.repository.UserRepository;
import com.identity.auth.repository.VerificationApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class VerificationService {

    private final VerificationApplicationRepository applicationRepository;
    private final IdentityDocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final OcrService ocrService;
    private final StorageService storageService;

    public VerificationService(
            VerificationApplicationRepository applicationRepository,
            IdentityDocumentRepository documentRepository,
            UserRepository userRepository,
            AuditLogRepository auditLogRepository,
            OcrService ocrService,
            StorageService storageService) {
        this.applicationRepository = applicationRepository;
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.ocrService = ocrService;
        this.storageService = storageService;
    }

    @Transactional
    public VerificationApplicationResponse createOrGetActiveApplication(UUID userId, String clientIp) {
        VerificationApplication app = applicationRepository
                .findFirstByUserIdOrderByCreatedAtDesc(userId)
                .orElseGet(() -> {
                    VerificationApplication newApp = new VerificationApplication(userId);
                    newApp.setStatus("PENDING");
                    VerificationApplication saved = applicationRepository.save(newApp);
                    
                    auditLogRepository.save(new AuditLog(
                            userId,
                            "CUSTOMER",
                            "APPLICATION_CREATE",
                            "APPLICATION",
                            saved.getId(),
                            clientIp,
                            "Created verification application"
                    ));
                    return saved;
                });

        return mapToApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public VerificationApplicationResponse getApplicationById(UUID applicationId) {
        VerificationApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Verification application not found"));
        return mapToApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public VerificationApplicationResponse getLatestUserApplication(UUID userId) {
        VerificationApplication app = applicationRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new IllegalArgumentException("No verification application found for user"));
        return mapToApplicationResponse(app);
    }

    @Transactional
    public DocumentResponse uploadDocumentMultipart(UUID applicationId, String documentType, MultipartFile file, UUID currentUserId, String clientIp) {
        VerificationApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Verification application not found"));

        byte[] bytes;
        String filename = "doc.jpg";
        if (file != null && !file.isEmpty()) {
            try {
                bytes = file.getBytes();
                filename = file.getOriginalFilename();
            } catch (IOException e) {
                bytes = new byte[0];
            }
        } else {
            bytes = new byte[0];
        }

        return processAndSaveDocument(app, documentType, bytes, filename, null, currentUserId, clientIp);
    }

    @Transactional
    public DocumentResponse uploadDocumentJson(UUID applicationId, DocumentUploadRequest request, UUID currentUserId, String clientIp) {
        VerificationApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Verification application not found"));

        return processAndSaveDocument(app, request.getDocumentType(), null, "doc.jpg", request.getDocumentImageBase64(), currentUserId, clientIp);
    }

    private DocumentResponse processAndSaveDocument(
            VerificationApplication app,
            String documentType,
            byte[] bytes,
            String filename,
            String base64Content,
            UUID currentUserId,
            String clientIp) {

        String storagePath;
        if (bytes != null && bytes.length > 0) {
            storagePath = storageService.storeDocument(app.getId(), documentType, bytes, filename);
        } else {
            storagePath = storageService.storeBase64Document(app.getId(), documentType, base64Content);
        }

        User user = userRepository.findById(app.getUserId()).orElse(null);
        String userName = user != null ? user.getFullName() : "VERIFICATION APPLICANT";

        OcrExtractionResult ocrResult = ocrService.processDocument(documentType, bytes, userName);

        IdentityDocument doc = new IdentityDocument(app.getId(), ocrResult.getDocumentType(), storagePath);
        doc.setDocumentNumber(ocrResult.getDocumentNumber());
        doc.setExtractedName(ocrResult.getExtractedName());
        doc.setExtractedDob(ocrResult.getExtractedDob());
        doc.setOcrStatus(ocrResult.getOcrStatus());
        doc.setOcrRawPayload(ocrResult.getRawPayload());

        IdentityDocument savedDoc = documentRepository.save(doc);

        // Update application state if still PENDING
        if ("PENDING".equals(app.getStatus())) {
            app.setStatus("IN_REVIEW");
            applicationRepository.save(app);
        }

        // Audit Logging
        auditLogRepository.save(new AuditLog(
                currentUserId != null ? currentUserId : app.getUserId(),
                "CUSTOMER",
                "DOC_UPLOAD_OCR",
                "DOCUMENT",
                savedDoc.getId(),
                clientIp,
                "Uploaded " + documentType + " and completed OCR extraction"
        ));

        return mapToDocumentResponse(savedDoc);
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> getDocumentsByApplicationId(UUID applicationId) {
        if (!applicationRepository.existsById(applicationId)) {
            throw new IllegalArgumentException("Verification application not found");
        }
        return documentRepository.findByApplicationIdOrderByCreatedAtDesc(applicationId)
                .stream()
                .map(this::mapToDocumentResponse)
                .collect(Collectors.toList());
    }

    private VerificationApplicationResponse mapToApplicationResponse(VerificationApplication app) {
        VerificationApplicationResponse response = new VerificationApplicationResponse();
        response.setId(app.getId());
        response.setUserId(app.getUserId());
        response.setStatus(app.getStatus());
        response.setRiskScore(app.getRiskScore());
        response.setFlaggedReasons(app.getFlaggedReasons());
        response.setReviewerId(app.getReviewerId());
        response.setReviewerNotes(app.getReviewerNotes());
        response.setCreatedAt(app.getCreatedAt());
        response.setUpdatedAt(app.getUpdatedAt());

        List<DocumentResponse> docs = documentRepository.findByApplicationIdOrderByCreatedAtDesc(app.getId())
                .stream()
                .map(this::mapToDocumentResponse)
                .collect(Collectors.toList());
        response.setDocuments(docs);

        return response;
    }

    private DocumentResponse mapToDocumentResponse(IdentityDocument doc) {
        DocumentResponse response = new DocumentResponse();
        response.setId(doc.getId());
        response.setApplicationId(doc.getApplicationId());
        response.setDocumentType(doc.getDocumentType());
        response.setDocumentNumber(doc.getDocumentNumber());
        response.setExtractedName(doc.getExtractedName());
        response.setExtractedDob(doc.getExtractedDob());
        response.setDocumentImagePath(doc.getDocumentImagePath());
        response.setOcrStatus(doc.getOcrStatus());
        response.setOcrRawPayload(doc.getOcrRawPayload());
        response.setCreatedAt(doc.getCreatedAt());
        return response;
    }
}
