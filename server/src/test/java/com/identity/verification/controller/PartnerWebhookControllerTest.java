package com.identity.verification.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.dto.ExternalDtos.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class PartnerWebhookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String partnerToken;

    @BeforeEach
    void setUp() throws Exception {
        LoginRequest loginRequest = LoginRequest.builder()
                .email("admin@example.com")
                .password("adminpassword")
                .build();

        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        AuthResponse authResponse = objectMapper.readValue(response, AuthResponse.class);
        partnerToken = authResponse.getToken();
    }

    @Test
    @DisplayName("POST /api/v1/external/verifications triggers B2B partner application")
    void testTriggerVerification() throws Exception {
        PartnerVerificationTriggerRequest request = PartnerVerificationTriggerRequest.builder()
                .customerEmail("external_cust@example.com")
                .externalReferenceId("B2B-PARTNER-991")
                .documentType("PASSPORT")
                .build();

        mockMvc.perform(post("/api/v1/external/verifications")
                        .header("Authorization", "Bearer " + partnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.applicationId", notNullValue()))
                .andExpect(jsonPath("$.customerEmail", is("external_cust@example.com")))
                .andExpect(jsonPath("$.verificationPortalUrl", containsString("/verify?appId=")));
    }

    @Test
    @DisplayName("POST /api/v1/external/webhooks/register registers partner webhook callback")
    void testRegisterWebhook() throws Exception {
        RegisterWebhookRequest request = RegisterWebhookRequest.builder()
                .targetUrl("https://partner.example.com/api/kyc-webhook")
                .secretKey("partner-hmac-secret-12345")
                .eventTypes("[\"VERIFICATION_COMPLETED\",\"VERIFICATION_FLAGGED\"]")
                .build();

        mockMvc.perform(post("/api/v1/external/webhooks/register")
                        .header("Authorization", "Bearer " + partnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.targetUrl", is("https://partner.example.com/api/kyc-webhook")))
                .andExpect(jsonPath("$.isActive", is(true)));
    }

    @Test
    @DisplayName("GET /api/v1/external/webhooks returns registered webhooks")
    void testGetWebhooks() throws Exception {
        mockMvc.perform(get("/api/v1/external/webhooks")
                        .header("Authorization", "Bearer " + partnerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(java.util.List.class)));
    }
}
