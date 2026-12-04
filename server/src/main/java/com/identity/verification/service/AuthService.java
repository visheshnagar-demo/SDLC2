package com.identity.verification.service;

import com.identity.verification.domain.User;
import com.identity.verification.repository.UserRepository;
import com.identity.verification.security.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CryptoService cryptoService;

    @Transactional
    public Map<String, Object> register(String email, String password, String phoneNumber) {
        if (email == null || email.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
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
                .build();

        user = userRepository.save(user);

        String token = cryptoService.generateJwtToken(user.getEmail(), user.getRole(), user.getId().toString());

        return Map.of(
                "userId", user.getId().toString(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "token", token,
                "user", Map.of(
                        "id", user.getId().toString(),
                        "email", user.getEmail(),
                        "role", user.getRole(),
                        "phoneNumber", user.getPhoneNumber() != null ? user.getPhoneNumber() : "",
                        "status", user.getStatus()
                )
        );
    }

    public Map<String, Object> login(String email, String password) {
        if (email == null || password == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!cryptoService.verifyPassword(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = cryptoService.generateJwtToken(user.getEmail(), user.getRole(), user.getId().toString());

        return Map.of(
                "token", token,
                "userId", user.getId().toString(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "user", Map.of(
                        "id", user.getId().toString(),
                        "email", user.getEmail(),
                        "role", user.getRole(),
                        "phoneNumber", user.getPhoneNumber() != null ? user.getPhoneNumber() : "",
                        "status", user.getStatus()
                )
        );
    }
}
