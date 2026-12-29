package com.organizationplace.model;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

public class UserAccount {
    private String userId;
    private String fullName;
    private String emailHash;
    private String emailEncrypted;
    private String phoneHash;
    private String phoneEncrypted;
    private String phoneMasked;
    private String passwordHash;
    private String photoUrl;
    private String authProvider; // "local" | "google"
    private boolean twoFactorEnabled;
    private String totpSecretEncrypted;
    private String pendingTotpSecretEncrypted;
    private Set<String> backupCodeHashes = new HashSet<>();
    private int tokenVersion = 1;
    private String inviteCode;
    private String preferredLang = "pt-BR";
    private String publicKeyJwk = "";
    private String keyFingerprint = "";
    private Instant createdAt = Instant.now();

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmailHash() { return emailHash; }
    public void setEmailHash(String emailHash) { this.emailHash = emailHash; }
    public String getEmailEncrypted() { return emailEncrypted; }
    public void setEmailEncrypted(String emailEncrypted) { this.emailEncrypted = emailEncrypted; }
    public String getPhoneHash() { return phoneHash; }
    public void setPhoneHash(String phoneHash) { this.phoneHash = phoneHash; }
    public String getPhoneEncrypted() { return phoneEncrypted; }
    public void setPhoneEncrypted(String phoneEncrypted) { this.phoneEncrypted = phoneEncrypted; }
    public String getPhoneMasked() { return phoneMasked; }
    public void setPhoneMasked(String phoneMasked) { this.phoneMasked = phoneMasked; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public String getAuthProvider() { return authProvider; }
    public void setAuthProvider(String authProvider) { this.authProvider = authProvider; }
    public boolean isTwoFactorEnabled() { return twoFactorEnabled; }
    public void setTwoFactorEnabled(boolean twoFactorEnabled) { this.twoFactorEnabled = twoFactorEnabled; }
    public String getTotpSecretEncrypted() { return totpSecretEncrypted; }
    public void setTotpSecretEncrypted(String totpSecretEncrypted) { this.totpSecretEncrypted = totpSecretEncrypted; }
    public String getPendingTotpSecretEncrypted() { return pendingTotpSecretEncrypted; }
    public void setPendingTotpSecretEncrypted(String pendingTotpSecretEncrypted) { this.pendingTotpSecretEncrypted = pendingTotpSecretEncrypted; }
    public Set<String> getBackupCodeHashes() { return backupCodeHashes; }
    public void setBackupCodeHashes(Set<String> backupCodeHashes) { this.backupCodeHashes = backupCodeHashes; }
    public int getTokenVersion() { return tokenVersion; }
    public void setTokenVersion(int tokenVersion) { this.tokenVersion = tokenVersion; }
    public String getInviteCode() { return inviteCode; }
    public void setInviteCode(String inviteCode) { this.inviteCode = inviteCode; }
    public String getPreferredLang() { return preferredLang; }
    public void setPreferredLang(String preferredLang) { this.preferredLang = preferredLang; }
    public String getPublicKeyJwk() { return publicKeyJwk; }
    public void setPublicKeyJwk(String publicKeyJwk) { this.publicKeyJwk = publicKeyJwk; }
    public String getKeyFingerprint() { return keyFingerprint; }
    public void setKeyFingerprint(String keyFingerprint) { this.keyFingerprint = keyFingerprint; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
