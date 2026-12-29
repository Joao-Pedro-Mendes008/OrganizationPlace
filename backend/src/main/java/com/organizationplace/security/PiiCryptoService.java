package com.organizationplace.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class PiiCryptoService {

    private static final String HMAC_ALGO = "HmacSHA256";
    private static final String AES_GCM_ALGO = "AES/GCM/NoPadding";
    private static final int GCM_IV_BYTES = 12;
    private static final int GCM_TAG_BITS = 128;

    private final byte[] pepperBytes;
    private final SecretKeySpec aesKey;
    private final SecureRandom secureRandom = new SecureRandom();

    public PiiCryptoService(
            @Value("${app.security.pii-pepper}") String pepper,
            @Value("${app.security.pii-aes-key}") String aesKeySeed
    ) {
        try {
            this.pepperBytes = pepper.getBytes(StandardCharsets.UTF_8);
            byte[] keyBytes = MessageDigest.getInstance("SHA-256")
                    .digest(aesKeySeed.getBytes(StandardCharsets.UTF_8));
            this.aesKey = new SecretKeySpec(keyBytes, "AES");
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize PII cryptographic keys", e);
        }
    }

    public String hashEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be blank");
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return hmacSha256Hex(normalized);
    }

    public String hashPhone(String phone) {
        if (phone == null || phone.isBlank()) {
            throw new IllegalArgumentException("Phone cannot be blank");
        }
        String digitsOnly = phone.replaceAll("\\D", "");
        if (digitsOnly.length() < 8) {
            throw new IllegalArgumentException("Phone number must contain at least 8 digits");
        }
        return hmacSha256Hex(digitsOnly);
    }

    public String maskPhone(String rawPhone) {
        if (rawPhone == null) return "";
        String digits = rawPhone.replaceAll("\\D", "");
        if (digits.length() <= 4) return "****";
        return "***-***-" + digits.substring(digits.length() - 4);
    }

    public String encryptPii(String plaintext) {
        if (plaintext == null) {
            throw new IllegalArgumentException("Plaintext cannot be null");
        }
        try {
            byte[] iv = new byte[GCM_IV_BYTES];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(AES_GCM_ALGO);
            cipher.init(Cipher.ENCRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_BITS, iv));
            byte[] ciphertext = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            ByteBuffer combined = ByteBuffer.allocate(iv.length + ciphertext.length);
            combined.put(iv);
            combined.put(ciphertext);
            return Base64.getUrlEncoder().withoutPadding().encodeToString(combined.array());
        } catch (Exception e) {
            throw new IllegalStateException("AES-256-GCM encryption failed", e);
        }
    }

    public String decryptPii(String encodedCiphertext) {
        if (encodedCiphertext == null || encodedCiphertext.isBlank()) {
            throw new IllegalArgumentException("Ciphertext cannot be blank");
        }
        try {
            byte[] combined = Base64.getUrlDecoder().decode(encodedCiphertext);
            if (combined.length <= GCM_IV_BYTES + 16) {
                throw new IllegalArgumentException("Invalid AES-GCM payload length");
            }
            byte[] iv = new byte[GCM_IV_BYTES];
            byte[] ciphertext = new byte[combined.length - GCM_IV_BYTES];
            System.arraycopy(combined, 0, iv, 0, GCM_IV_BYTES);
            System.arraycopy(combined, GCM_IV_BYTES, ciphertext, 0, ciphertext.length);

            Cipher cipher = Cipher.getInstance(AES_GCM_ALGO);
            cipher.init(Cipher.DECRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_BITS, iv));
            byte[] plainBytes = cipher.doFinal(ciphertext);
            return new String(plainBytes, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid or tampered AES-256-GCM ciphertext", e);
        }
    }

    private String hmacSha256Hex(String normalizedInput) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            mac.init(new SecretKeySpec(pepperBytes, HMAC_ALGO));
            byte[] digest = mac.doFinal(normalizedInput.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new IllegalStateException("HMAC-SHA256 hashing failed", e);
        }
    }
}
