package com.organizationplace.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class ApiDtos {
    private ApiDtos() {}

    // Registration asks ONLY for fullName, email, password, phone
    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(min = 8, max = 128) String password,
            @NotBlank @Size(min = 8, max = 30) String phone
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record GoogleAuthRequest(
            String idToken,
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String photoUrl,
            String phone
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record TwoFactorCodeRequest(@NotBlank String code) {}

    public record TwoFactorVerifyRequest(
            @NotBlank String preAuthToken,
            @NotBlank String code
    ) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank String resetToken,
            @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {}

    public record UpdateKeyAndLangRequest(
            String publicKeyJwk,
            String keyFingerprint,
            String preferredLang
    ) {}

    public record CompleteActivityRequest(
            @NotBlank String activityId,
            @NotBlank String type,
            @NotBlank String trackId
    ) {}

    public record ShopActionRequest(@NotBlank String itemId) {}

    public record AcceptInviteRequest(@NotBlank String inviteCode) {}

    // Strictly sanitized user profile (zero password hashes, zero raw phone, zero TOTP secrets)
    public record UserProfileResponse(
            String userId,
            String fullName,
            String email,
            String phoneMasked,
            String photoUrl,
            boolean twoFactorEnabled,
            String inviteCode,
            String preferredLang,
            String publicKeyJwk,
            String keyFingerprint,
            String authProvider
    ) {}

    public record AuthResponse(
            boolean requiresTwoFactor,
            String preAuthToken,
            String accessToken,
            String refreshToken,
            UserProfileResponse user
    ) {}

    public record ShopCatalogItem(
            String id,
            String name,
            String category,
            int costExp,
            String rarity
    ) {}

    public record ChatRoomRecord(
            String roomId,
            String name,
            Set<String> memberIds,
            Map<String, String> memberNames,
            Map<String, String> memberPublicKeys,
            Map<String, String> memberFingerprints,
            Map<String, String> memberLanguages,
            String createdAt
    ) {}

    public record DashboardResponse(
            int totalExp,
            int availableExp,
            int level,
            int streakDays,
            Set<String> completedActivities,
            Set<String> ownedShopItems,
            String equippedFrame,
            String equippedTitle,
            String equippedBanner,
            String equippedBadge,
            List<Map<String, Object>> weeklyHistory
    ) {}
}
