package com.identity.verification.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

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
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.EAGER)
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

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
