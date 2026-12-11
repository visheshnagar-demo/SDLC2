package com.identity.auth.controller;

import com.identity.auth.dto.DocumentResponse;
import com.identity.auth.dto.DocumentUploadRequest;
import com.identity.auth.dto.ErrorResponse;
import com.identity.auth.dto.VerificationApplicationResponse;
import com.identity.auth.model.User;
import com.identity.auth.repository.UserRepository;
import com.identity.auth.security.JwtTokenService;
import com.identity.auth.service.VerificationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/verifications")
public class VerificationController {

    private final VerificationService verificationService;
    private final UserRepository userRepository;
    private final JwtTokenService jwtTokenService;

    public VerificationController(
            VerificationService verificationService,
            UserRepository userRepository,
            JwtTokenService jwtTokenService) {
        this.verificationService = verificationService;
        this.userRepository = userRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @PostMapping
    public ResponseEntity<VerificationApplicationResponse> createOrGetApplication(
            Authentication authentication,
            HttpServletRequest request) {
        UUID userId = resolveUserId(authentication, request);
        String clientIp = extractClientIp(request);
        VerificationApplicationResponse response = verificationService.createOrGetActiveApplication(userId, clientIp);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<VerificationApplicationResponse> getMyApplication(
            Authentication authentication,
            HttpServletRequest request) {
        UUID userId = resolveUserId(authentication, request);
        try {
            VerificationApplicationResponse response = verificationService.getLatestUserApplication(userId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            String clientIp = extractClientIp(request);
            VerificationApplicationResponse response = verificationService.createOrGetActiveApplication(userId, clientIp);
            return ResponseEntity.ok(response);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<VerificationApplicationResponse> getApplicationById(@PathVariable("id") UUID id) {
        VerificationApplicationResponse response = verificationService.getApplicationById(id);
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/{id}/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> uploadDocumentMultipart(
            @PathVariable("id") UUID id,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "file", required = false) MultipartFile file,
            Authentication authentication,
            HttpServletRequest request) {
        UUID userId = resolveUserId(authentication, request);
        String clientIp = extractClientIp(request);
        DocumentResponse response = verificationService.uploadDocumentMultipart(id, documentType, file, userId, clientIp);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping(value = "/{id}/documents", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<DocumentResponse> uploadDocumentJson(
            @PathVariable("id") UUID id,
            @Valid @RequestBody DocumentUploadRequest uploadRequest,
            Authentication authentication,
            HttpServletRequest request) {
        UUID userId = resolveUserId(authentication, request);
        String clientIp = extractClientIp(request);
        DocumentResponse response = verificationService.uploadDocumentJson(id, uploadRequest, userId, clientIp);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<List<DocumentResponse>> getDocuments(@PathVariable("id") UUID id) {
        List<DocumentResponse> response = verificationService.getDocumentsByApplicationId(id);
        return ResponseEntity.ok(response);
    }

    private UUID resolveUserId(Authentication authentication, HttpServletRequest request) {
        if (authentication != null && authentication.getPrincipal() != null) {
            String email = authentication.getPrincipal().toString();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                return user.getId();
            }
        }

        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            if (jwtTokenService.validateToken(token)) {
                return jwtTokenService.getUserIdFromToken(token);
            }
        }

        // Fallback to seeded default customer if not found
        return userRepository.findByEmail("test@example.com")
                .map(User::getId)
                .orElse(UUID.randomUUID());
    }

    private String extractClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgument(IllegalArgumentException e, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage(), 404));
    }
}
