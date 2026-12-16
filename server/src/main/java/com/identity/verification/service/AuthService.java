package com.identity.verification.service;

import com.identity.verification.config.JwtAuthenticationFilter;
import com.identity.verification.domain.User;
import com.identity.verification.dto.AuthDtos.*;
import com.identity.verification.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtAuthenticationFilter jwtFilter;
    private final AdminAuditService auditService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtAuthenticationFilter jwtFilter,
                       AdminAuditService auditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtFilter = jwtFilter;
        this.auditService = auditService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .phoneNumber(request.phoneNumber())
                .role("CUSTOMER")
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        user = userRepository.save(user);

        String token = jwtFilter.generateToken(user.getEmail(), user.getRole(), user.getId());

        auditService.recordAudit(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                "USER_REGISTERED",
                "USER",
                user.getId().toString(),
                null,
                "email=" + user.getEmail()
        );

        return RegisterResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .token(token)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtFilter.generateToken(user.getEmail(), user.getRole(), user.getId());

        auditService.recordAudit(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                "USER_LOGGED_IN",
                "USER",
                user.getId().toString(),
                null,
                "login_success"
        );

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .build();

        return AuthResponse.builder()
                .token(token)
                .user(userDto)
                .build();
    }

    public UserDto getCurrentUser(User user) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }

    @Transactional
    public UserDto updateProfile(User user, UpdateUserRequest request) {
        if (request.phoneNumber() != null) {
            user.setPhoneNumber(request.phoneNumber());
        }
        user = userRepository.save(user);

        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}
