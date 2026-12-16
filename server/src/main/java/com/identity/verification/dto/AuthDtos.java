package com.identity.verification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

import java.util.UUID;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password,

            String phoneNumber
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    @Builder
    public record UserDto(
            UUID id,
            String email,
            String phoneNumber,
            String role,
            String status
    ) {}

    @Builder
    public record RegisterResponse(
            UUID userId,
            String email,
            String role,
            String token
    ) {}

    @Builder
    public record AuthResponse(
            String token,
            UserDto user
    ) {}

    public record UpdateUserRequest(
            String phoneNumber
    ) {}
}
