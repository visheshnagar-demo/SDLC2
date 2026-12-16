package com.identity.verification.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "biometric_verifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BiometricVerification {

    @Id
    @Column(columnDefinition = "UUID")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private VerificationApplication application;

    @Column(name = "selfie_storage_path", nullable = false, length = 512)
    private String selfieStoragePath;

    @Column(name = "liveness_score", nullable = false)
    @Builder.Default
    private Double livenessScore = 0.0;

    @Column(name = "liveness_passed", nullable = false)
    @Builder.Default
    private Boolean livenessPassed = false;

    @Column(name = "facial_match_score", nullable = false)
    @Builder.Default
    private Double facialMatchScore = 0.0;

    @Column(name = "facial_match_passed", nullable = false)
    @Builder.Default
    private Boolean facialMatchPassed = false;

    @Column(name = "anti_spoofing_flags", columnDefinition = "TEXT")
    private String antiSpoofingFlags;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (livenessScore == null) {
            livenessScore = 0.0;
        }
        if (livenessPassed == null) {
            livenessPassed = false;
        }
        if (facialMatchScore == null) {
            facialMatchScore = 0.0;
        }
        if (facialMatchPassed == null) {
            facialMatchPassed = false;
        }
    }
}
