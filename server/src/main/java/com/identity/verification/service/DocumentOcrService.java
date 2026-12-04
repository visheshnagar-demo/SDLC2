package com.identity.verification.service;

import com.identity.verification.domain.IdentityDocument;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.repository.IdentityDocumentRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentOcrService {

    private final IdentityDocumentRepository documentRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final CryptoService cryptoService;
    private final AdminAuditService adminAuditService;

    public Map<String, String> generateUploadIntent(UUID applicationId, String documentType, String fileName) {
        if (applicationId == null || documentType == null || fileName == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "applicationId, documentType, and fileName are required");
        }

        String sanitizedFileName = fileName.replaceAll("[^a-zA-Z0-9.-]", "_");
        String storagePath = "documents/" + applicationId + "/" + sanitizedFileName;
        String uploadUrl = "https://storage.googleapis.com/identity-docs/upload-intent/" + UUID.randomUUID() + "/" + sanitizedFileName;

        return Map.of(
                "uploadUrl", uploadUrl,
                "storagePath", storagePath
        );
    }

    @Transactional
    public Map<String, Object> processOcr(UUID applicationId, String documentType, String storagePath) {
        if (applicationId == null || documentType == null || storagePath == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "applicationId, documentType, and storagePath are required");
        }

        VerificationApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification application not found"));

        // Simulated high-fidelity OCR & MRZ Parsing
        String simulatedDocNumber = "PASS" + Math.abs(applicationId.hashCode() % 10000000);
        String docNumberHash = cryptoService.sha256Hex(simulatedDocNumber);
        String docNumberEncrypted = cryptoService.encryptAesGcm(simulatedDocNumber);
        String ocrPayloadEncrypted = cryptoService.encryptAesGcm("{\"document_number\":\"" + simulatedDocNumber + "\",\"country\":\"USA\",\"mrz_lines\":[\"P<USADOE<<JOHN<<<<<<<<<<<<<<<<<<<<<\",\"1234567897USA7001014M2801014<<<<<<<<<<<<<<04\"]}");

        boolean mrzValid = true;
        double ocrConfidence = 0.95;
        String issuingCountry = "USA";

        IdentityDocument doc = IdentityDocument.builder()
                .applicationId(applicationId)
                .documentType(documentType)
                .documentNumberEncrypted(docNumberEncrypted)
                .documentNumberHash(docNumberHash)
                .issuingCountry(issuingCountry)
                .expiryDate(LocalDate.now().plusYears(5))
                .storagePathFront(storagePath)
                .ocrRawPayloadEncrypted(ocrPayloadEncrypted)
                .ocrConfidence(ocrConfidence)
                .mrzValid(mrzValid)
                .build();

        doc = documentRepository.save(doc);

        adminAuditService.recordAudit(
                "system@identity.com",
                "SYSTEM",
                "PROCESS_DOCUMENT_OCR",
                "IdentityDocument",
                doc.getId().toString(),
                null,
                Map.of("documentId", doc.getId(), "confidence", ocrConfidence, "mrzValid", mrzValid)
        );

        return Map.of(
                "documentId", doc.getId().toString(),
                "issuingCountry", doc.getIssuingCountry(),
                "ocrConfidence", doc.getOcrConfidence(),
                "mrzValid", doc.getMrzValid(),
                "documentType", doc.getDocumentType()
        );
    }
}
