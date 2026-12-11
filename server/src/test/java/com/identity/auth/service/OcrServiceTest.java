package com.identity.auth.service;

import com.identity.auth.dto.OcrExtractionResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class OcrServiceTest {

    private OcrService ocrService;

    @BeforeEach
    void setUp() {
        ocrService = new OcrService();
    }

    @Test
    void testProcessPassportDocument() {
        OcrExtractionResult result = ocrService.processDocument("PASSPORT", new byte[]{1, 2, 3}, "Johnathan Doe");

        assertNotNull(result);
        assertEquals("PASSPORT", result.getDocumentType());
        assertNotNull(result.getDocumentNumber());
        assertTrue(result.getDocumentNumber().startsWith("P"));
        assertEquals("Johnathan Doe", result.getExtractedName());
        assertEquals(LocalDate.of(1990, 5, 15), result.getExtractedDob());
        assertEquals("SUCCESS", result.getOcrStatus());
        assertNotNull(result.getRawPayload());
        assertTrue(result.getRawPayload().contains("confidence"));
    }

    @Test
    void testProcessDriversLicense() {
        OcrExtractionResult result = ocrService.processDocument("DRIVERS_LICENSE", null, "Jane Smith");

        assertNotNull(result);
        assertEquals("DRIVERS_LICENSE", result.getDocumentType());
        assertTrue(result.getDocumentNumber().startsWith("DL-"));
        assertEquals("Jane Smith", result.getExtractedName());
    }

    @Test
    void testProcessNationalId() {
        OcrExtractionResult result = ocrService.processDocument("NATIONAL_ID", new byte[0], "");

        assertNotNull(result);
        assertEquals("NATIONAL_ID", result.getDocumentType());
        assertTrue(result.getDocumentNumber().startsWith("NID-"));
        assertEquals("JANE DOE", result.getExtractedName());
    }
}
