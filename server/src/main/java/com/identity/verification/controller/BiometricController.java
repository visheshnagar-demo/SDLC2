package com.identity.verification.controller;

import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.service.BiometricService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/biometrics")
@Tag(name = "Biometrics", description = "3D Liveness and 1:1 Facial Matching")
public class BiometricController {

    private final BiometricService biometricService;

    public BiometricController(BiometricService biometricService) {
        this.biometricService = biometricService;
    }

    @PostMapping("/verify")
    @Operation(summary = "Perform biometric liveness verification and facial matching")
    public ResponseEntity<BiometricVerifyResponse> verify(@RequestBody BiometricVerifyRequest request) {
        return ResponseEntity.ok(biometricService.verifyBiometrics(request));
    }
}
