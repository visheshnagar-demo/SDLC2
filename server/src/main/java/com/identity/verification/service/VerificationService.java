package com.identity.verification.service;

import com.identity.verification.domain.BiometricVerification;
import com.identity.verification.domain.IdentityDocument;
import com.identity.verification.domain.User;
import com.identity.verification.domain.VerificationApplication;
import com.identity.verification.dto.ExternalDtos.*;
import com.identity.verification.dto.VerificationDtos.*;
import com.identity.verification.repository.BiometricVerificationRepository;
import com.identity.verification.repository.IdentityDocumentRepository;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.repository.VerificationApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VerificationService {

    private final VerificationApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final IdentityDocumentRepository documentRepository;
    private final BiometricVerificationRepository biometricRepository;
    private final PasswordEncoder passwordEncoder;
    private final AdminAuditService adminAuditService;

    @Transactional
    public ApplicationResponse createApplication(User user, CreateApplicationRequest request) {
        VerificationApplication app = VerificationApplication.builder()
                .user(user)
                .externalReferenceId(request.getExternalReferenceId())
                .status("SUBMITTED")
                .riskScore(0.50)
                .riskTier("MEDIUM")
                .build();

        VerificationApplication saved = applicationRepository.save(app);

        adminAuditService.logAction(
                user,
                "APPLICATION_INITIALIZED",
                "VERIFICATION_APPLICATION",
                saved.getId().toString(),
                null,
                null,
                null,
                "{\"status\":\"SUBMITTED\",\"externalRef\":\"" + request.getExternalReferenceId() + "\"}"
        );

        return toResponse(saved);
    }

    public ApplicationResponse getApplication(UUID applicationId) {
        VerificationApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Verification application not found with ID: " + applicationId));
        return toResponse(app);
    }

    public List<ApplicationResponse> getUserApplications(UUID userId) {
        return applicationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PartnerVerificationTriggerResponse triggerPartnerVerification(User partner, PartnerVerificationTriggerRequest request) {
        User customer = userRepository.findByEmail(request.getCustomerEmail().toLowerCase().trim())
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(request.getCustomerEmail().toLowerCase().trim())
                            .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                            .role("CUSTOMER")
                            .status("ACTIVE")
                            .build();
                    return userRepository.save(newUser);
                });

        VerificationApplication app = VerificationApplication.builder()
                .user(customer)
                .externalReferenceId(request.getExternalReferenceId() != null ? request.getExternalReferenceId() : "EXT-" + UUID.randomUUID())
                .status("SUBMITTED")
                .riskScore(0.50)
                .riskTier("MEDIUM")
                .build();

        VerificationApplication saved = applicationRepository.save(app);

        adminAuditService.logAction(
                partner,
                "EXTERNAL_PARTNER_VERIFICATION_TRIGGERED",
                "VERIFICATION_APPLICATION",
                saved.getId().toString(),
                null,
                null,
                null,
                "{\"customerEmail\":\"" + customer.getEmail() + "\",\"externalRef\":\"" + saved.getExternalReferenceId() + "\"}"
        );

        String portalUrl = "http://localhost:5173/verify?appId=" + saved.getId();

        return PartnerVerificationTriggerResponse.builder()
                .applicationId(saved.getId())
                .customerId(customer.getId())
                .customerEmail(customer.getEmail())
                .externalReferenceId(saved.getExternalReferenceId())
                .status(saved.getStatus())
                .verificationPortalUrl(portalUrl)
                .createdAt(saved.getCreatedAt())
                .build();
    }

    private ApplicationResponse toResponse(VerificationApplication app) {
        Optional<IdentityDocument> docOpt = documentRepository.findFirstByApplicationIdOrderByCreatedAtDesc(app.getId());
        Optional<BiometricVerification> bioOpt = biometricRepository.findFirstByApplicationIdOrderByCreatedAtDesc(app.getId());

        return ApplicationResponse.builder()
                .id(app.getId())
                .userId(app.getUser().getId())
                .userEmail(app.getUser().getEmail())
                .externalReferenceId(app.getExternalReferenceId())
                .status(app.getStatus())
                .riskScore(app.getRiskScore())
                .riskTier(app.getRiskTier())
                .assignedOfficerId(app.getAssignedOfficer() != null ? app.getAssignedOfficer().getId() : null)
                .assignedOfficerEmail(app.getAssignedOfficer() != null ? app.getAssignedOfficer().getEmail() : null)
                .decisionReason(app.getDecisionReason())
                .decidedAt(app.getDecidedAt())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .latestDocument(docOpt.orElse(null))
                .latestBiometric(bioOpt.orElse(null))
                .build();
    }
}
