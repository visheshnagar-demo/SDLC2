package com.identity.verification.controller;

import com.identity.verification.domain.User;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.service.VerificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/verifications")
@RequiredArgsConstructor
@Tag(name = "Verifications", description = "Endpoints for verification application lifecycle management")
public class VerificationController {

    private final VerificationService verificationService;

    @PostMapping
    @Operation(summary = "Initialize new verification application")
    public ResponseEntity<ApplicationResponse> createApplication(
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) CreateApplicationRequest request
    ) {
        CreateApplicationRequest req = request != null ? request : new CreateApplicationRequest();
        ApplicationResponse response = verificationService.createApplication(user, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get verification application details, status, and attached documents/biometrics")
    public ResponseEntity<ApplicationResponse> getApplication(@PathVariable UUID id) {
        ApplicationResponse response = verificationService.getApplication(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get list of applications for current authenticated user")
    public ResponseEntity<List<ApplicationResponse>> getUserApplications(@AuthenticationPrincipal User user) {
        List<ApplicationResponse> responses = verificationService.getUserApplications(user.getId());
        return ResponseEntity.ok(responses);
    }
}
