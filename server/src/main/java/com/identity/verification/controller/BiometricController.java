package com.identity.verification.controller;

import com.identity.verification.service.BiometricService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/biometrics")
@RequiredArgsConstructor
public class BiometricController {

    private final BiometricService biometricService;

    @Data
    public static class BiometricVerifyRequestDto {
        private UUID applicationId;
        private String selfieStoragePath;
    }

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify(@RequestBody BiometricVerifyRequestDto request) {
        Map<String, Object> response = biometricService.verifyBiometrics(
                request.getApplicationId(),
                request.getSelfieStoragePath()
        );
        return ResponseEntity.ok(response);
    }
}
