package com.identity.verification;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.identity.verification.dto.AuthResponse;
import com.identity.verification.dto.RegisterRequest;
import com.identity.verification.dto.UpdateProfileRequest;
import com.identity.verification.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    private String obtainAccessToken(String email, String password, String fullName) throws Exception {
        RegisterRequest registerReq = RegisterRequest.builder()
                .email(email)
                .password(password)
                .fullName(fullName)
                .phoneNumber("+1234567890")
                .build();

        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerReq)))
                .andExpect(status().isCreated())
                .andReturn();

        AuthResponse authResponse = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                AuthResponse.class
        );
        return authResponse.getAccessToken();
    }

    @Test
    @DisplayName("GET /api/v1/users/me - Returns 200 OK with authenticated user profile")
    void testGetProfileSuccess() throws Exception {
        String token = obtainAccessToken("grace@example.com", "V3riTrust!2025", "Grace Hopper");

        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("grace@example.com")))
                .andExpect(jsonPath("$.full_name", is("Grace Hopper")))
                .andExpect(jsonPath("$.phone_number", is("+1234567890")))
                .andExpect(jsonPath("$.role", is("CUSTOMER")))
                .andExpect(jsonPath("$.status", is("ACTIVE")));
    }

    @Test
    @DisplayName("GET /api/v1/users/me - Returns 401 Unauthorized when Bearer token is missing")
    void testGetProfileUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("PUT /api/v1/users/me - Successfully updates phone number and full name")
    void testUpdateProfileSuccess() throws Exception {
        String token = obtainAccessToken("heidi@example.com", "V3riTrust!2025", "Heidi Lamarr");

        UpdateProfileRequest updateReq = UpdateProfileRequest.builder()
                .fullName("Dr. Hedy Lamarr")
                .phoneNumber("+1987654321")
                .build();

        mockMvc.perform(put("/api/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("heidi@example.com")))
                .andExpect(jsonPath("$.full_name", is("Dr. Hedy Lamarr")))
                .andExpect(jsonPath("$.phone_number", is("+1987654321")));
    }
}
