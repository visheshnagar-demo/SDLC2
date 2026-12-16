package com.identity.verification;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.dto.ComplianceDtos.*;
import com.identity.verification.dto.VerificationDtos.*;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class IdentityVerificationApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static String customerToken;
    private static UUID createdAppId;

    @Test
    @Order(1)
    void contextLoads() {
    }

    @Test
    @Order(2)
    void testCustomerRegistrationSuccess() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "newcustomer" + System.currentTimeMillis() + "@example.com",
                "StrongPass123!",
                "+1234567890"
        );

        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").isNotEmpty())
                .andExpect(jsonPath("$.email").value(request.email()))
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        RegisterResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), RegisterResponse.class);
        customerToken = response.token();
    }

    @Test
    @Order(3)
    void testDuplicateRegistrationFailsWith409() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "test@example.com",
                "Password123!",
                "+111222333"
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict());
    }

    @Test
    @Order(4)
    void testCustomerLoginSuccess() throws Exception {
        LoginRequest request = new LoginRequest("test@example.com", "testpassword");

        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("test@example.com"))
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();

        AuthResponse auth = objectMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class);
        customerToken = auth.token();
    }

    @Test
    @Order(5)
    void testGetProfile() throws Exception {
        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("test@example.com"));
    }

    @Test
    @Order(6)
    void testCreateVerificationApplication() throws Exception {
        CreateVerificationRequest request = new CreateVerificationRequest("EXT-REF-1001");

        MvcResult result = mockMvc.perform(post("/api/v1/verifications")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn();

        VerificationApplicationDto dto = objectMapper.readValue(result.getResponse().getContentAsString(), VerificationApplicationDto.class);
        createdAppId = dto.id();
    }

    @Test
    @Order(7)
    void testDocumentUploadIntent() throws Exception {
        UploadIntentRequest request = new UploadIntentRequest(createdAppId, "PASSPORT", "passport.jpg");

        mockMvc.perform(post("/api/v1/documents/upload-intent")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.uploadUrl").isNotEmpty())
                .andExpect(jsonPath("$.storagePath").isNotEmpty());
    }

    @Test
    @Order(8)
    void testDocumentProcessOcr() throws Exception {
        ProcessOcrRequest request = new ProcessOcrRequest(createdAppId, "PASSPORT", "documents/2026/03/passport.jpg");

        mockMvc.perform(post("/api/v1/documents/process-ocr")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentId").isNotEmpty())
                .andExpect(jsonPath("$.issuingCountry").value("USA"))
                .andExpect(jsonPath("$.ocrConfidence").value(0.95))
                .andExpect(jsonPath("$.mrzValid").value(true));
    }

    @Test
    @Order(9)
    void testBiometricVerification() throws Exception {
        BiometricVerifyRequest request = new BiometricVerifyRequest(createdAppId, "biometrics/2026/03/selfie.jpg");

        mockMvc.perform(post("/api/v1/biometrics/verify")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificationId").isNotEmpty())
                .andExpect(jsonPath("$.livenessScore").value(0.92))
                .andExpect(jsonPath("$.livenessPassed").value(true))
                .andExpect(jsonPath("$.facialMatchScore").value(0.88))
                .andExpect(jsonPath("$.facialMatchPassed").value(true));
    }

    @Test
    @Order(10)
    void testComplianceGetFlaggedApplications() throws Exception {
        mockMvc.perform(get("/api/v1/compliance/applications")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());
    }

    @Test
    @Order(11)
    void testComplianceSubmitDecision() throws Exception {
        ComplianceDecisionRequest request = new ComplianceDecisionRequest("APPROVED", "ID and Selfie match");

        mockMvc.perform(post("/api/v1/compliance/applications/" + createdAppId + "/decision")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.applicationId").value(createdAppId.toString()))
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    @Order(12)
    void testAdminGetAuditLogs() throws Exception {
        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @Order(13)
    void testRegisterPartnerWebhook() throws Exception {
        PartnerWebhookRegisterRequest request = new PartnerWebhookRegisterRequest(
                "https://partner.example.com/webhook",
                "secret-hmac-123",
                "[\"VERIFICATION_APPROVED\"]"
        );

        mockMvc.perform(post("/api/v1/external/webhooks/register")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.targetUrl").value("https://partner.example.com/webhook"))
                .andExpect(jsonPath("$.isActive").value(true));
    }
}
