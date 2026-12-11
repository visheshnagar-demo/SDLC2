package com.identity.auth.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.auth.dto.OcrExtractionResult;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class OcrService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Random random = new Random();

    public OcrExtractionResult processDocument(String documentType, byte[] imageBytes, String userFullName) {
        String docType = documentType != null ? documentType.toUpperCase() : "PASSPORT";
        String docNumber;
        String name = (userFullName != null && !userFullName.isBlank()) ? userFullName : "JANE DOE";
        LocalDate dob = LocalDate.of(1990, 5, 15);
        double confidence = 0.95 + (random.nextDouble() * 0.04);

        switch (docType) {
            case "PASSPORT":
                docNumber = "P" + (10000000 + random.nextInt(90000000));
                break;
            case "DRIVERS_LICENSE":
                docNumber = "DL-" + (1000000 + random.nextInt(9000000));
                break;
            case "NATIONAL_ID":
                docNumber = "NID-" + (100000000 + random.nextInt(900000000));
                break;
            default:
                docType = "PASSPORT";
                docNumber = "DOC-" + (100000 + random.nextInt(900000));
                break;
        }

        Map<String, Object> payloadMap = new HashMap<>();
        payloadMap.put("document_type", docType);
        payloadMap.put("document_number", docNumber);
        payloadMap.put("extracted_name", name);
        payloadMap.put("extracted_dob", dob.toString());
        payloadMap.put("confidence", confidence);
        payloadMap.put("engine", "MOCK_AI_OCR_ENGINE_V2");

        String rawJson;
        try {
            rawJson = objectMapper.writeValueAsString(payloadMap);
        } catch (JsonProcessingException e) {
            rawJson = "{\"document_type\":\"" + docType + "\",\"document_number\":\"" + docNumber + "\"}";
        }

        return new OcrExtractionResult(
                docType,
                docNumber,
                name,
                dob,
                "SUCCESS",
                rawJson
        );
    }
}
