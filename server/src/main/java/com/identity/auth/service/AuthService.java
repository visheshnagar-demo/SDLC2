package com.identity.auth.service;

import com.identity.auth.dto.*;
import com.identity.auth.model.AuditLog;
import com.identity.auth.model.PasswordResetToken;
import com.identity.auth.model.User;
import com.identity.auth.repository.AuditLogRepository;
import com.identity.auth.repository.PasswordResetTokenRepository;
import com.identity.auth.repository.UserRepository;
import com.identity.auth.security.JwtTokenService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.ZonedDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordService passwordService;
    private final JwtTokenService jwtTokenService;

    public AuthService(
            UserRepository userRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            AuditLogRepository auditLogRepository,
            PasswordService passwordService,
            JwtTokenService jwtTokenService) {
        this.userRepository = userRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordService = passwordService;
        this.jwtTokenService = jwtTokenService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            auditLogRepository.save(new AuditLog(null, "ANONYMOUS", "USER_REGISTER_FAILED", "USER", null, ipAddress, "Email already exists: " + normalizedEmail));
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        if (!passwordService.validatePasswordStrength(request.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters long and contain digits, letters, and special characters.");
        }

        String passwordHash = passwordService.hashPassword(request.getPassword());
        User user = new User(normalizedEmail, passwordHash, request.getFullName().trim(), "CUSTOMER");
        user = userRepository.save(user);

        auditLogRepository.save(new AuditLog(user.getId(), user.getRole(), "USER_REGISTER", "USER", user.getId(), ipAddress, "User successfully registered"));

        String token = jwtTokenService.generateToken(user.getId(), user.getEmail(), user.getRole());
        UserDto userDto = new UserDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), user.isActive(), user.getCreatedAt(), user.getUpdatedAt());

        return new AuthResponse(token, "Bearer", jwtTokenService.getExpirationMs() / 1000, userDto);
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Optional<User> optionalUser = userRepository.findByEmail(normalizedEmail);

        if (optionalUser.isEmpty() || !passwordService.matches(request.getPassword(), optionalUser.get().getPasswordHash())) {
            UUID userId = optionalUser.map(User::getId).orElse(null);
            auditLogRepository.save(new AuditLog(userId, "ANONYMOUS", "USER_LOGIN_FAILED", "AUTH_SESSION", userId, ipAddress, "Invalid credentials for email: " + normalizedEmail));
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        User user = optionalUser.get();
        if (!user.isActive()) {
            auditLogRepository.save(new AuditLog(user.getId(), user.getRole(), "USER_LOGIN_FAILED_DEACTIVATED", "AUTH_SESSION", user.getId(), ipAddress, "User account is deactivated"));
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is deactivated");
        }

        auditLogRepository.save(new AuditLog(user.getId(), user.getRole(), "USER_LOGIN_SUCCESS", "AUTH_SESSION", user.getId(), ipAddress, "Login successful"));

        String token = jwtTokenService.generateToken(user.getId(), user.getEmail(), user.getRole());
        UserDto userDto = new UserDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), user.isActive(), user.getCreatedAt(), user.getUpdatedAt());

        return new AuthResponse(token, "Bearer", jwtTokenService.getExpirationMs() / 1000, userDto);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return new UserDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), user.isActive(), user.getCreatedAt(), user.getUpdatedAt());
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Optional<User> optionalUser = userRepository.findByEmail(normalizedEmail);

        if (optionalUser.isEmpty()) {
            auditLogRepository.save(new AuditLog(null, "ANONYMOUS", "PASSWORD_RESET_REQUEST_NOT_FOUND", "USER", null, ipAddress, "Reset requested for non-existing email: " + normalizedEmail));
            // Return message without token to prevent email enumeration, but with 200 OK
            return new MessageResponse("Password reset link sent.", null);
        }

        User user = optionalUser.get();
        String rawToken = passwordService.generateResetToken();
        String tokenHash = passwordService.hashToken(rawToken);
        ZonedDateTime expiresAt = ZonedDateTime.now().plusHours(1);

        PasswordResetToken resetToken = new PasswordResetToken(user.getId(), tokenHash, expiresAt);
        passwordResetTokenRepository.save(resetToken);

        auditLogRepository.save(new AuditLog(user.getId(), user.getRole(), "PASSWORD_RESET_REQUEST", "TOKEN", resetToken.getId(), ipAddress, "Password reset token created"));

        return new MessageResponse("Password reset link sent.", rawToken);
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request, String ipAddress) {
        if (!passwordService.validatePasswordStrength(request.getNewPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters long and contain digits, letters, and special characters.");
        }

        String tokenHash = passwordService.hashToken(request.getToken());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired token"));

        if (resetToken.isUsed()) {
            auditLogRepository.save(new AuditLog(resetToken.getUserId(), "CUSTOMER", "PASSWORD_RESET_FAILED_USED", "TOKEN", resetToken.getId(), ipAddress, "Attempted to use consumed token"));
            throw new ResponseStatusException(HttpStatus.GONE, "Reset token already used");
        }

        if (resetToken.getExpiresAt().isBefore(ZonedDateTime.now())) {
            auditLogRepository.save(new AuditLog(resetToken.getUserId(), "CUSTOMER", "PASSWORD_RESET_FAILED_EXPIRED", "TOKEN", resetToken.getId(), ipAddress, "Attempted to use expired token"));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired token");
        }

        User user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Associated user not found"));

        user.setPasswordHash(passwordService.hashPassword(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        auditLogRepository.save(new AuditLog(user.getId(), user.getRole(), "PASSWORD_RESET_SUCCESS", "USER", user.getId(), ipAddress, "Password successfully reset"));

        return new MessageResponse("Password has been successfully reset.", null);
    }
}
