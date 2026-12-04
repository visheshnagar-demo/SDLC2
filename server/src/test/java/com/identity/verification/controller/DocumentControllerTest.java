package com.identity.verification.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.dto.DocumentDtos.*;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class DocumentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VerificationApplicationRepository applicationRepository;

    private String customerToken;
    private VerificationApplication testApp;

    @BeforeEach
    void setUp() throws Exception {
        LoginRequest loginRequest = LoginRequest.builder()
                .email("test@example.com")
                .password("testpassword")
                .build();

        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        AuthResponse authResponse = objectMapper.readValue(response, AuthResponse.class);
        customerToken = authResponse.getToken();

        User user = userRepository.findByEmail("test@example.com").orElseThrow();
        testApp = applicationRepository.save(VerificationApplication.builder()
                .user(user)
                .externalReferenceId("DOC-TEST-" + UUID.randomUUID())
                .status("SUBMITTED")
                .build());
    }

    @Test
    @DisplayName("POST /api/v1/documents/upload-intent returns presigned upload URL and path")
    void testUploadIntent() throws Exception {
        UploadIntentRequest request = UploadIntentRequest.builder()
                .applicationId(testApp.getId())
                .documentType("PASSPORT")
                .fileName("passport_scan.jpg")
                .build();

        mockMvc.perform(post("/api/v1/documents/upload-intent")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.uploadUrl", containsString("storage.googleapis.com")))
                .andExpect(jsonPath("$.storagePath", containsString("passport_scan.jpg")));
    }

    @Test
    @DisplayName("POST /api/v1/documents/process-ocr extracts data, validates MRZ, and encrypts PII")
    void testProcessOcr() throws Exception {
        ProcessOcrRequest request = ProcessOcrRequest.builder()
                .applicationId(testApp.getId())
                .documentType("PASSPORT")
                .storagePath("documents/2026/03/passport.jpg")
                .documentNumber("P12345678")
                .issuingCountry("USA")
                .expiryDate(LocalDate.now().plusYears(5))
                .build();

        mockMvc.perform(post("/api/v1/documents/process-ocr")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.documentId", notNullValue()))
                .andExpect(jsonPath("$.issuingCountry", is("USA")))
                .andExpect(jsonPath("$.mrzValid", is(true)))
                .andExpect(jsonPath("$.ocrConfidence", greaterThanOrEqualTo(0.80)))
                .andExpect(jsonPath("$.extractedDocumentNumber", is("****5678")));
    }
}
