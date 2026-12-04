package com.identity.verification.controller;

import com.identity.verification.dto.BiometricDtos.*;
import com.identity.verification.service.BiometricService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/biometrics")
@RequiredArgsConstructor
@Tag(name = "Biometrics & Liveness", description = "Endpoints for 3D liveness evaluation and 1:1 facial matching against ID photo")
public class BiometricController {

    private final BiometricService biometricService;

    @PostMapping("/verify")
    @Operation(summary = "Perform biometric liveness verification, facial similarity scoring, and automated risk scoring")
    public ResponseEntity<BiometricVerifyResponse> verifyBiometrics(@Valid @RequestBody BiometricVerifyRequest request) {
        BiometricVerifyResponse response = biometricService.verifyBiometrics(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
