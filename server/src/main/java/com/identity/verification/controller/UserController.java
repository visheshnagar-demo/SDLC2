package com.identity.verification.controller;

import com.identity.verification.dto.UpdateProfileRequest;
import com.identity.verification.dto.UserProfileResponse;
import com.identity.verification.entity.User;
import com.identity.verification.exception.GlobalExceptionHandler.UnauthorizedException;
import com.identity.verification.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUserProfile(@AuthenticationPrincipal User currentUser) {
        if (currentUser == null) {
            throw new UnauthorizedException("Authenticated user context not found");
        }
        UserProfileResponse profile = userService.getProfile(currentUser.getId());
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateCurrentUserProfile(
            @AuthenticationPrincipal User currentUser,
            @RequestBody UpdateProfileRequest request
    ) {
        if (currentUser == null) {
            throw new UnauthorizedException("Authenticated user context not found");
        }
        UserProfileResponse updated = userService.updateProfile(currentUser.getId(), request);
        return ResponseEntity.ok(updated);
    }
}
