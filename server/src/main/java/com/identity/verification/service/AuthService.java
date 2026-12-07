package com.identity.verification.service;

import com.identity.verification.domain.User;
import com.identity.verification.dto.AuthResponse;
import com.identity.verification.dto.UserProfileResponse;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CryptoService cryptoService;

    @Transactional
    public AuthResponse registerUser(String email, String password, String phoneNumber) {
        if (email == null || email.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        // Email regex check
        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid email format");
        }

        // Password complexity check: min 8 chars, at least one uppercase, lowercase, digit, special character
        if (!password.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character");
        }

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User with email already exists");
        }

        User user = User.builder()
                .email(email)
                .passwordHash(cryptoService.hashPassword(password))
                .phoneNumber(phoneNumber)
                .role("CUSTOMER")
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        user = userRepository.save(user);

        String token = cryptoService.generateJwtToken(user.getEmail(), user.getRole(), user.getId().toString());

        UserProfileResponse userProfile = UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber() != null ? user.getPhoneNumber() : "")
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();

        return AuthResponse.builder()
                .accessToken(token)
                .token(token)
                .tokenType("Bearer")
                .expiresIn(3600)
                .userId(user.getId().toString())
                .email(user.getEmail())
                .role(user.getRole())
                .user(userProfile)
                .build();
    }

    public AuthResponse loginUser(String email, String password) {
        if (email == null || email.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!cryptoService.verifyPassword(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is suspended");
        }

        String token = cryptoService.generateJwtToken(user.getEmail(), user.getRole(), user.getId().toString());

        UserProfileResponse userProfile = UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber() != null ? user.getPhoneNumber() : "")
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();

        return AuthResponse.builder()
                .accessToken(token)
                .token(token)
                .tokenType("Bearer")
                .expiresIn(3600)
                .userId(user.getId().toString())
                .email(user.getEmail())
                .role(user.getRole())
                .user(userProfile)
                .build();
    }

    // Keep legacy signatures for backward compatibility if any controller/test calls them
    @Transactional
    public java.util.Map<String, Object> register(String email, String password, String phoneNumber) {
        AuthResponse resp = registerUser(email, password, phoneNumber);
        return java.util.Map.of(
                "userId", resp.getUserId(),
                "email", resp.getEmail(),
                "role", resp.getRole(),
                "token", resp.getToken(),
                "access_token", resp.getAccessToken(),
                "token_type", resp.getTokenType(),
                "expires_in", resp.getExpiresIn(),
                "user", resp.getUser()
        );
    }

    public java.util.Map<String, Object> login(String email, String password) {
        AuthResponse resp = loginUser(email, password);
        return java.util.Map.of(
                "token", resp.getToken(),
                "access_token", resp.getAccessToken(),
                "token_type", resp.getTokenType(),
                "expires_in", resp.getExpiresIn(),
                "userId", resp.getUserId(),
                "email", resp.getEmail(),
                "role", resp.getRole(),
                "user", resp.getUser()
        );
    }
}
