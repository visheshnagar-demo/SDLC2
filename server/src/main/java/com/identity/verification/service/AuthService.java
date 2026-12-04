package com.identity.verification.service;

import com.identity.verification.domain.User;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AdminAuditService adminAuditService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("User with email " + request.getEmail() + " already exists");
        }

        String role = (request.getRole() != null && !request.getRole().isBlank())
                ? request.getRole().toUpperCase()
                : "CUSTOMER";

        User user = User.builder()
                .email(request.getEmail().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .role(role)
                .status("ACTIVE")
                .build();

        User saved = userRepository.save(user);

        // Audit log registration
        adminAuditService.logAction(
                saved,
                "USER_REGISTERED",
                "USER",
                saved.getId().toString(),
                null,
                null,
                null,
                "{\"email\":\"" + saved.getEmail() + "\",\"role\":\"" + saved.getRole() + "\"}"
        );

        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole());

        UserDto userDto = UserDto.builder()
                .id(saved.getId())
                .email(saved.getEmail())
                .phoneNumber(saved.getPhoneNumber())
                .role(saved.getRole())
                .status(saved.getStatus())
                .build();

        return AuthResponse.builder()
                .token(token)
                .userId(saved.getId())
                .email(saved.getEmail())
                .role(saved.getRole())
                .user(userDto)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalStateException("User account is " + user.getStatus());
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .build();

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .user(userDto)
                .build();
    }
}
