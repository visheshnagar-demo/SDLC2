package com.identity.auth.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.auth.dto.DocumentUploadRequest;
import com.identity.auth.model.User;
import com.identity.auth.model.VerificationApplication;
import com.identity.auth.repository.IdentityDocumentRepository;
import com.identity.auth.repository.UserRepository;
import com.identity.auth.repository.VerificationApplicationRepository;
import com.identity.auth.security.JwtTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class VerificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VerificationApplicationRepository applicationRepository;

    @Autowired
    private IdentityDocumentRepository documentRepository;

    @Autowired
    private JwtTokenService jwtTokenService;

    private User testUser;
    private String authToken;

    @BeforeEach
    void setUp() {
        documentRepository.deleteAll();
        applicationRepository.deleteAll();

        testUser = userRepository.findByEmail("test@example.com")
                .orElseGet(() -> {
                    User u = new User("test@example.com", "hash", "Test Customer", "CUSTOMER");
                    return userRepository.save(u);
                });

        authToken = "Bearer " + jwtTokenService.generateToken(testUser.getId(), testUser.getEmail(), testUser.getRole());
    }

    @Test
    void testCreateOrGetVerificationApplication() throws Exception {
        mockMvc.perform(post("/api/v1/verifications")
                        .header("Authorization", authToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.userId").value(testUser.getId().toString()))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void testGetMyApplication() throws Exception {
        // First create
        mockMvc.perform(post("/api/v1/verifications")
                        .header("Authorization", authToken))
                .andExpect(status().isCreated());

        // Then get
        mockMvc.perform(get("/api/v1/verifications/me")
                        .header("Authorization", authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.userId").value(testUser.getId().toString()));
    }

    @Test
    void testUploadDocumentJsonAndOCR() throws Exception {
        VerificationApplication app = applicationRepository.save(new VerificationApplication(testUser.getId()));

        DocumentUploadRequest uploadRequest = new DocumentUploadRequest("PASSPORT", "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");

        mockMvc.perform(post("/api/v1/verifications/" + app.getId() + "/documents")
                        .header("Authorization", authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(uploadRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.applicationId").value(app.getId().toString()))
                .andExpect(jsonPath("$.documentType").value("PASSPORT"))
                .andExpect(jsonPath("$.documentNumber", notNullValue()))
                .andExpect(jsonPath("$.extractedName").value("Test Customer"))
                .andExpect(jsonPath("$.ocrStatus").value("SUCCESS"));
    }

    @Test
    void testUploadDocumentMultipartAndOCR() throws Exception {
        VerificationApplication app = applicationRepository.save(new VerificationApplication(testUser.getId()));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "passport.jpg",
                "image/jpeg",
                "test-image-content".getBytes()
        );

        mockMvc.perform(multipart("/api/v1/verifications/" + app.getId() + "/documents")
                        .file(file)
                        .param("documentType", "DRIVERS_LICENSE")
                        .header("Authorization", authToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.documentType").value("DRIVERS_LICENSE"))
                .andExpect(jsonPath("$.documentNumber", startsWith("DL-")))
                .andExpect(jsonPath("$.ocrStatus").value("SUCCESS"));
    }

    @Test
    void testGetDocumentsForApplication() throws Exception {
        VerificationApplication app = applicationRepository.save(new VerificationApplication(testUser.getId()));

        DocumentUploadRequest uploadRequest = new DocumentUploadRequest("NATIONAL_ID", "dummy-content");
        mockMvc.perform(post("/api/v1/verifications/" + app.getId() + "/documents")
                        .header("Authorization", authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(uploadRequest)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/verifications/" + app.getId() + "/documents")
                        .header("Authorization", authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].documentType").value("NATIONAL_ID"));
    }
}
