package com.organizationplace.controller;

import com.organizationplace.model.ApiDtos.*;
import com.organizationplace.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/google")
    public AuthResponse google(@Valid @RequestBody GoogleAuthRequest request) {
        return authService.googleSignIn(request);
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.refreshSession(request.refreshToken());
    }

    @GetMapping("/me")
    public UserProfileResponse me(Authentication authentication) {
        return authService.getSafeProfile(authentication.getName());
    }

    @PutMapping("/keys")
    public UserProfileResponse updateKeys(
            Authentication authentication,
            @RequestBody UpdateKeyAndLangRequest request
    ) {
        return authService.updatePublicKeyAndLanguage(authentication.getName(), request);
    }

    @PostMapping("/2fa/setup")
    public Map<String, Object> setup2fa(Authentication authentication) {
        return authService.setupTwoFactor(authentication.getName());
    }

    @PostMapping("/2fa/enable")
    public Map<String, Object> enable2fa(
            Authentication authentication,
            @Valid @RequestBody TwoFactorCodeRequest request
    ) {
        return authService.enableTwoFactor(authentication.getName(), request.code());
    }

    @PostMapping("/2fa/verify")
    public AuthResponse verify2fa(@Valid @RequestBody TwoFactorVerifyRequest request) {
        return authService.verifyTwoFactorLogin(request);
    }

    @PostMapping("/2fa/disable")
    public Map<String, Object> disable2fa(
            Authentication authentication,
            @Valid @RequestBody TwoFactorCodeRequest request
    ) {
        return authService.disableTwoFactor(authentication.getName(), request.code());
    }

    @PostMapping("/password/forgot")
    public Map<String, Object> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.initiatePasswordReset(request.email());
    }

    @PostMapping("/password/reset")
    public Map<String, Object> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return authService.completePasswordReset(request);
    }
}
