package com.identity.verification;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.controller.ComplianceController;
import com.identity.verification.controller.DocumentController;
import com.identity.verification.controller.BiometricController;
import com.identity.verification.controller.VerificationController;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.LoginRequest;
import com.identity.verification.dto.RegisterRequest;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import com.identity.verification.security.CryptoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class VerificationApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VerificationApplicationRepository applicationRepository;

    @Autowired
    private CryptoService cryptoService;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        applicationRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void testGenerateOpenApiJson() throws Exception {
        String openApiJson = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        java.nio.file.Files.writeString(java.nio.file.Path.of("../openapi.json"), openApiJson);
    }

    @Test
    void testAuthRegistrationAndLogin() throws Exception {
        RegisterRequest regReq = RegisterRequest.builder()
                .email("test@example.com")
                .password("Password123!")
                .phoneNumber("+1234567890")
                .build();

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.access_token").exists())
                .andExpect(jsonPath("$.userId").exists());

        // Duplicate registration should return 409
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regReq)))
                .andExpect(status().isConflict());

        // Login
        LoginRequest loginReq = LoginRequest.builder()
                .email("test@example.com")
                .password("Password123!")
                .build();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.access_token").exists());
    }

    @Test
    void testVerificationWorkflowAndOcrBiometrics() throws Exception {
        // Register user
        User user = User.builder()
                .email("applicant@example.com")
                .passwordHash(cryptoService.hashPassword("secret"))
                .role("CUSTOMER")
                .status("ACTIVE")
                .build();
        user = userRepository.save(user);

        // Create application
        VerificationController.CreateVerificationRequestDto appReq = new VerificationController.CreateVerificationRequestDto();
        appReq.setUserId(user.getId());
        appReq.setExternalReferenceId("REF-123");

        String appRes = mockMvc.perform(post("/api/v1/verifications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(appReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andReturn().getResponse().getContentAsString();

        VerificationApplication app = objectMapper.readValue(appRes, VerificationApplication.class);
        UUID appId = app.getId();

        // Upload intent
        DocumentController.UploadIntentRequestDto uploadIntent = new DocumentController.UploadIntentRequestDto();
        uploadIntent.setApplicationId(appId);
        uploadIntent.setDocumentType("PASSPORT");
        uploadIntent.setFileName("passport.jpg");

        mockMvc.perform(post("/api/v1/documents/upload-intent")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(uploadIntent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.uploadUrl").exists())
                .andExpect(jsonPath("$.storagePath").exists());

        // Process OCR
        DocumentController.ProcessOcrRequestDto ocrReq = new DocumentController.ProcessOcrRequestDto();
        ocrReq.setApplicationId(appId);
        ocrReq.setDocumentType("PASSPORT");
        ocrReq.setStoragePath("documents/passport.jpg");

        mockMvc.perform(post("/api/v1/documents/process-ocr")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(ocrReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mrzValid").value(true));

        // Biometrics
        BiometricController.BiometricVerifyRequestDto bioReq = new BiometricController.BiometricVerifyRequestDto();
        bioReq.setApplicationId(appId);
        bioReq.setSelfieStoragePath("biometrics/selfie.jpg");

        mockMvc.perform(post("/api/v1/biometrics/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bioReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.livenessPassed").value(true));

        // Compliance Queue
        mockMvc.perform(get("/api/v1/compliance/applications"))
                .andExpect(status().isOk());

        // Compliance Decision
        ComplianceController.DecisionRequestDto decisionReq = new ComplianceController.DecisionRequestDto();
        decisionReq.setDecision("APPROVED");
        decisionReq.setReason("Visual check passed");

        mockMvc.perform(post("/api/v1/compliance/applications/" + appId + "/decision")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(decisionReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Audit Trail
        mockMvc.perform(get("/api/v1/admin/audit-trail"))
                .andExpect(status().isOk());

        // Audit Trail Verify
        mockMvc.perform(get("/api/v1/admin/audit-trail/verify"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(true));
    }
}
