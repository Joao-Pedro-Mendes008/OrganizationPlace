package com.organizationplace.service;

import com.organizationplace.model.ApiDtos.*;
import com.organizationplace.model.UserAccount;
import com.organizationplace.repository.DataStore;
import com.organizationplace.repository.FirestoreSyncService;
import com.organizationplace.security.GoogleIdTokenVerifier;
import com.organizationplace.security.JwtService;
import com.organizationplace.security.PiiCryptoService;
import com.organizationplace.security.TotpService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final String INVITE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final DataStore dataStore;
    private final FirestoreSyncService firestoreSync;
    private final PasswordEncoder passwordEncoder;
    private final PiiCryptoService piiCrypto;
    private final JwtService jwtService;
    private final TotpService totpService;
    private final GoogleIdTokenVerifier googleVerifier;
    private final boolean exposeResetTokenInResponse;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            DataStore dataStore,
            FirestoreSyncService firestoreSync,
            PasswordEncoder passwordEncoder,
            PiiCryptoService piiCrypto,
            JwtService jwtService,
            TotpService totpService,
            GoogleIdTokenVerifier googleVerifier,
            @Value("${app.security.expose-reset-token-in-response:false}") boolean exposeResetTokenInResponse
    ) {
        this.dataStore = dataStore;
        this.firestoreSync = firestoreSync;
        this.passwordEncoder = passwordEncoder;
        this.piiCrypto = piiCrypto;
        this.jwtService = jwtService;
        this.totpService = totpService;
        this.googleVerifier = googleVerifier;
        this.exposeResetTokenInResponse = exposeResetTokenInResponse;
    }

    public AuthResponse register(RegisterRequest req) {
        String emailHash = piiCrypto.hashEmail(req.email());
        if (dataStore.findUserByEmailHash(emailHash).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        UserAccount user = new UserAccount();
        user.setUserId("usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        user.setFullName(req.fullName().trim());
        user.setEmailHash(emailHash);
        user.setEmailEncrypted(piiCrypto.encryptPii(req.email().trim().toLowerCase(Locale.ROOT)));
        user.setPhoneHash(piiCrypto.hashPhone(req.phone()));
        user.setPhoneEncrypted(piiCrypto.encryptPii(req.phone().trim()));
        user.setPhoneMasked(piiCrypto.maskPhone(req.phone()));
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setAuthProvider("local");
        user.setInviteCode(generateInviteCode());

        dataStore.saveUser(user);
        firestoreSync.syncPublicProfileAsync(user, dataStore.getOrCreateProgress(user.getUserId()));

        return issueFullSession(user);
    }

    public AuthResponse login(LoginRequest req) {
        String emailHash = piiCrypto.hashEmail(req.email());
        UserAccount user = dataStore.findUserByEmailHash(emailHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (user.getPasswordHash() == null || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (user.isTwoFactorEnabled()) {
            String preToken = jwtService.issuePreAuthToken(user.getUserId(), user.getTokenVersion());
            return new AuthResponse(true, preToken, null, null, null);
        }

        return issueFullSession(user);
    }

    public AuthResponse googleSignIn(GoogleAuthRequest req) {
        var verified = googleVerifier.verifyIdToken(req.idToken());
        String verifiedEmail = verified.email().trim().toLowerCase(Locale.ROOT);
        String emailHash = piiCrypto.hashEmail(verifiedEmail);

        UserAccount user = dataStore.findUserByEmailHash(emailHash).orElseGet(() -> {
            UserAccount created = new UserAccount();
            created.setUserId("usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            created.setFullName(verified.fullName().trim());
            created.setEmailHash(emailHash);
            created.setEmailEncrypted(piiCrypto.encryptPii(verifiedEmail));
            String rawPhone = (req.phone() != null && req.phone().replaceAll("\\D", "").length() >= 8)
                    ? req.phone()
                    : "00000000";
            created.setPhoneHash(piiCrypto.hashPhone(rawPhone));
            created.setPhoneEncrypted(piiCrypto.encryptPii(rawPhone));
            created.setPhoneMasked("00000000".equals(rawPhone) ? "Google OAuth" : piiCrypto.maskPhone(rawPhone));
            created.setPhotoUrl(verified.pictureUrl());
            created.setAuthProvider("google");
            created.setInviteCode(generateInviteCode());
            dataStore.saveUser(created);
            return created;
        });

        if (!verified.pictureUrl().isBlank()) {
            user.setPhotoUrl(verified.pictureUrl());
            dataStore.saveUser(user);
        }
        firestoreSync.syncPublicProfileAsync(user, dataStore.getOrCreateProgress(user.getUserId()));

        if (user.isTwoFactorEnabled()) {
            String preToken = jwtService.issuePreAuthToken(user.getUserId(), user.getTokenVersion());
            return new AuthResponse(true, preToken, null, null, null);
        }
        return issueFullSession(user);
    }

    public AuthResponse refreshSession(String refreshToken) {
        try {
            JwtService.ParsedToken parsed = jwtService.parseToken(refreshToken);
            if (!"refresh".equals(parsed.scope())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token scope");
            }
            UserAccount user = requireUser(parsed.userId());
            if (user.getTokenVersion() != parsed.tokenVersion()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session revoked");
            }
            return issueFullSession(user);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }
    }

    public Map<String, Object> setupTwoFactor(String userId) {
        UserAccount user = requireUser(userId);
        String secret = totpService.generateSecret();
        user.setPendingTotpSecretEncrypted(piiCrypto.encryptPii(secret));
        dataStore.saveUser(user);

        String email = piiCrypto.decryptPii(user.getEmailEncrypted());
        return Map.of(
                "secret", secret,
                "otpauthUri", totpService.buildOtpAuthUri(email, secret)
        );
    }

    public Map<String, Object> enableTwoFactor(String userId, String code) {
        UserAccount user = requireUser(userId);
        if (user.getPendingTotpSecretEncrypted() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Run 2FA setup first");
        }
        String secret = piiCrypto.decryptPii(user.getPendingTotpSecretEncrypted());
        if (!totpService.verifyCode(secret, code)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid 6-digit TOTP code");
        }

        List<String> rawBackupCodes = new ArrayList<>();
        user.getBackupCodeHashes().clear();
        for (int i = 0; i < 6; i++) {
            String backup = generateBackupCode();
            rawBackupCodes.add(backup);
            user.getBackupCodeHashes().add(sha256Hex(backup));
        }

        user.setTotpSecretEncrypted(user.getPendingTotpSecretEncrypted());
        user.setPendingTotpSecretEncrypted(null);
        user.setTwoFactorEnabled(true);
        dataStore.saveUser(user);

        return Map.of(
                "twoFactorEnabled", true,
                "backupCodes", rawBackupCodes
        );
    }

    public AuthResponse verifyTwoFactorLogin(TwoFactorVerifyRequest req) {
        JwtService.ParsedToken parsed;
        try {
            parsed = jwtService.parseToken(req.preAuthToken());
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Expired or invalid 2FA challenge token");
        }
        if (!"2fa_pending".equals(parsed.scope())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid preAuthToken scope");
        }

        UserAccount user = requireUser(parsed.userId());
        if (user.getTokenVersion() != parsed.tokenVersion()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "2FA session revoked due to credential change");
        }
        if (!user.isTwoFactorEnabled() || user.getTotpSecretEncrypted() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "2FA is not enabled");
        }

        String secret = piiCrypto.decryptPii(user.getTotpSecretEncrypted());
        String cleanCode = req.code().trim().toUpperCase(Locale.ROOT);
        boolean totpValid = totpService.verifyCode(secret, cleanCode);
        boolean backupValid = !totpValid && user.getBackupCodeHashes().remove(sha256Hex(cleanCode));

        if (!totpValid && !backupValid) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid 2FA verification code");
        }
        dataStore.saveUser(user);
        return issueFullSession(user);
    }

    public Map<String, Object> disableTwoFactor(String userId, String code) {
        UserAccount user = requireUser(userId);
        if (!user.isTwoFactorEnabled() || user.getTotpSecretEncrypted() == null) {
            return Map.of("twoFactorEnabled", false);
        }
        String secret = piiCrypto.decryptPii(user.getTotpSecretEncrypted());
        if (!totpService.verifyCode(secret, code)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid 2FA code");
        }
        user.setTwoFactorEnabled(false);
        user.setTotpSecretEncrypted(null);
        user.getBackupCodeHashes().clear();
        dataStore.saveUser(user);
        return Map.of("twoFactorEnabled", false);
    }

    public Map<String, Object> initiatePasswordReset(String email) {
        String emailHash = piiCrypto.hashEmail(email);
        var userOpt = dataStore.findUserByEmailHash(emailHash);
        String rawResetToken = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        userOpt.ifPresent(user -> dataStore.savePasswordResetTokenHash(
                sha256Hex(rawResetToken),
                user.getUserId(),
                Instant.now().plus(15, ChronoUnit.MINUTES)
        ));

        if (exposeResetTokenInResponse) {
            return Map.of(
                    "message", "If the email is registered, a recovery token valid for 15 minutes was generated.",
                    "resetToken", rawResetToken
            );
        }
        return Map.of(
                "message", "If the email is registered, password recovery instructions have been dispatched."
        );
    }

    public Map<String, Object> completePasswordReset(ResetPasswordRequest req) {
        String userId = dataStore.consumePasswordResetTokenHash(sha256Hex(req.resetToken().trim()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token"));

        UserAccount user = requireUser(userId);
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setTokenVersion(user.getTokenVersion() + 1);
        dataStore.saveUser(user);

        return Map.of("status", "PASSWORD_UPDATED");
    }

    public UserProfileResponse updatePublicKeyAndLanguage(String userId, UpdateKeyAndLangRequest req) {
        UserAccount user = requireUser(userId);
        if (req.publicKeyJwk() != null && !req.publicKeyJwk().isBlank()) {
            user.setPublicKeyJwk(req.publicKeyJwk());
        }
        if (req.keyFingerprint() != null && !req.keyFingerprint().isBlank()) {
            user.setKeyFingerprint(req.keyFingerprint());
        }
        if (req.preferredLang() != null && !req.preferredLang().isBlank()) {
            user.setPreferredLang(req.preferredLang());
        }
        dataStore.saveUser(user);
        firestoreSync.syncPublicProfileAsync(user, dataStore.getOrCreateProgress(userId));
        return toSafeProfile(user);
    }

    public UserProfileResponse getSafeProfile(String userId) {
        return toSafeProfile(requireUser(userId));
    }

    private AuthResponse issueFullSession(UserAccount user) {
        String email = piiCrypto.decryptPii(user.getEmailEncrypted());
        String access = jwtService.issueAccessToken(user.getUserId(), email, user.getTokenVersion(), true);
        String refresh = jwtService.issueRefreshToken(user.getUserId(), user.getTokenVersion());
        return new AuthResponse(false, null, access, refresh, toSafeProfile(user));
    }

    private UserProfileResponse toSafeProfile(UserAccount user) {
        String email = piiCrypto.decryptPii(user.getEmailEncrypted());
        return new UserProfileResponse(
                user.getUserId(),
                user.getFullName(),
                email,
                user.getPhoneMasked(),
                user.getPhotoUrl(),
                user.isTwoFactorEnabled(),
                user.getInviteCode(),
                user.getPreferredLang(),
                user.getPublicKeyJwk(),
                user.getKeyFingerprint(),
                user.getAuthProvider()
        );
    }

    private UserAccount requireUser(String userId) {
        return dataStore.findUserById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private String generateInviteCode() {
        StringBuilder sb = new StringBuilder("ORG-");
        for (int i = 0; i < 6; i++) {
            sb.append(INVITE_CHARS.charAt(secureRandom.nextInt(INVITE_CHARS.length())));
        }
        return sb.toString();
    }

    private String generateBackupCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            if (i == 4) sb.append('-');
            sb.append(INVITE_CHARS.charAt(secureRandom.nextInt(INVITE_CHARS.length())));
        }
        return sb.toString();
    }

    private static String sha256Hex(String input) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
