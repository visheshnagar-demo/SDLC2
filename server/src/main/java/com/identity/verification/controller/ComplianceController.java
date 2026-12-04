package com.identity.verification.controller;

import com.identity.verification.service.ComplianceService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/compliance")
@RequiredArgsConstructor
public class ComplianceController {

    private final ComplianceService complianceService;

    @Data
    public static class DecisionRequestDto {
        private String decision;
        private String reason;
    }

    @GetMapping("/applications")
    public ResponseEntity<List<Map<String, Object>>> getFlaggedApplications() {
        return ResponseEntity.ok(complianceService.getFlaggedApplications());
    }

    @PostMapping("/applications/{id}/decision")
    public ResponseEntity<Map<String, Object>> submitDecision(
            @PathVariable("id") UUID id,
            @RequestBody DecisionRequestDto request,
            Authentication authentication) {
        String officerEmail = authentication != null ? authentication.getName() : "officer@example.com";
        Map<String, Object> response = complianceService.submitDecision(
                id,
                request.getDecision(),
                request.getReason(),
                officerEmail
        );
        return ResponseEntity.ok(response);
    }
}
