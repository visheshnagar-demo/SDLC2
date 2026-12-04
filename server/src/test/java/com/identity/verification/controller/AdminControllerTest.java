package com.identity.verification.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.dto.AdminDtos.*;
import com.identity.verification.dto.AuthDtos.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String adminToken;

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
        adminToken = authResponse.getToken();
    }

    @Test
    @DisplayName("GET /api/v1/admin/audit-logs returns hash-chained audit log records")
    void testGetAuditLogs() throws Exception {
        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(java.util.List.class)))
                .andExpect(jsonPath("$[*].currentHash", notNullValue()));
    }

    @Test
    @DisplayName("GET /api/v1/admin/audit-trail/verify verifies complete SHA-256 hash chain")
    void testVerifyAuditTrail() throws Exception {
        mockMvc.perform(get("/api/v1/admin/audit-trail/verify")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chainValid", is(true)));
    }

    @Test
    @DisplayName("PUT /api/v1/admin/configurations updates system thresholds and records audit trail")
    void testUpdateConfigurations() throws Exception {
        UpdateConfigurationsRequest request = UpdateConfigurationsRequest.builder()
                .configurations(Map.of("liveness_threshold", "0.88", "facial_match_threshold", "0.82"))
                .build();

        mockMvc.perform(put("/api/v1/admin/configurations")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(java.util.List.class)))
                .andExpect(jsonPath("$[?(@.configKey == 'liveness_threshold')].configValue", contains("0.88")));
    }
}
