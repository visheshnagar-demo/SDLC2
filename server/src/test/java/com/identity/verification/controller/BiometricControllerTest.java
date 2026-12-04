package com.identity.verification.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.dto.BiometricDtos.*;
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

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class BiometricControllerTest {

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
                .externalReferenceId("BIO-TEST-" + UUID.randomUUID())
                .status("IN_REVIEW")
                .build());
    }

    @Test
    @DisplayName("POST /api/v1/biometrics/verify with high confidence should pass liveness, match face, and auto-approve")
    void testBiometricVerificationPass() throws Exception {
        BiometricVerifyRequest request = BiometricVerifyRequest.builder()
                .applicationId(testApp.getId())
                .selfieStoragePath("biometrics/2026/03/selfie_high_qual.jpg")
                .customLivenessScore(0.95)
                .customFacialMatchScore(0.92)
                .build();

        mockMvc.perform(post("/api/v1/biometrics/verify")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.verificationId", notNullValue()))
                .andExpect(jsonPath("$.livenessPassed", is(true)))
                .andExpect(jsonPath("$.facialMatchPassed", is(true)))
                .andExpect(jsonPath("$.applicationStatus", is("APPROVED")))
                .andExpect(jsonPath("$.riskTier", is("LOW")));
    }

    @Test
    @DisplayName("POST /api/v1/biometrics/verify with low match score should flag application for compliance triage")
    void testBiometricVerificationFlag() throws Exception {
        BiometricVerifyRequest request = BiometricVerifyRequest.builder()
                .applicationId(testApp.getId())
                .selfieStoragePath("biometrics/2026/03/selfie_spoof.jpg")
                .customLivenessScore(0.60)
                .customFacialMatchScore(0.45)
                .build();

        mockMvc.perform(post("/api/v1/biometrics/verify")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.verificationId", notNullValue()))
                .andExpect(jsonPath("$.livenessPassed", is(false)))
                .andExpect(jsonPath("$.facialMatchPassed", is(false)))
                .andExpect(jsonPath("$.applicationStatus", is("FLAGGED")))
                .andExpect(jsonPath("$.riskTier", is("HIGH")));
    }
}
