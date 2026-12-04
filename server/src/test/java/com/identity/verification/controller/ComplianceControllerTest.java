package com.identity.verification.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.dto.ComplianceDtos.*;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class ComplianceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VerificationApplicationRepository applicationRepository;

    private String officerToken;
    private VerificationApplication flaggedApp;

    @BeforeEach
    void setUp() throws Exception {
        LoginRequest loginRequest = LoginRequest.builder()
                .email("officer@example.com")
                .password("officerpassword")
                .build();

        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        AuthResponse authResponse = objectMapper.readValue(response, AuthResponse.class);
        officerToken = authResponse.getToken();

        User customer = userRepository.findByEmail("test@example.com").orElseThrow();
        flaggedApp = applicationRepository.save(VerificationApplication.builder()
                .user(customer)
                .externalReferenceId("COMP-FLAG-" + UUID.randomUUID())
                .status("FLAGGED")
                .riskScore(0.82)
                .riskTier("HIGH")
                .build());
    }

    @Test
    @DisplayName("GET /api/v1/compliance/applications returns triage worklist for officer")
    void testGetFlaggedApplications() throws Exception {
        mockMvc.perform(get("/api/v1/compliance/applications")
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(java.util.List.class)))
                .andExpect(jsonPath("$[*].status", hasItem("FLAGGED")));
    }

    @Test
    @DisplayName("POST /api/v1/compliance/applications/{id}/decision approves flagged case with justification")
    void testSubmitComplianceDecisionApprove() throws Exception {
        ComplianceDecisionRequest request = ComplianceDecisionRequest.builder()
                .decision("APPROVED")
                .reason("Manual inspection verified genuine passport and matching portrait.")
                .build();

        mockMvc.perform(post("/api/v1/compliance/applications/" + flaggedApp.getId() + "/decision")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.applicationId", is(flaggedApp.getId().toString())))
                .andExpect(jsonPath("$.status", is("APPROVED")))
                .andExpect(jsonPath("$.decisionReason", containsString("Manual inspection verified")));
    }
}
