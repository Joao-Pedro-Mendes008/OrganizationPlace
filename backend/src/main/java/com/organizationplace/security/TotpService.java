package com.organizationplace.security;

import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Locale;

@Service
public class TotpService {

    private static final String BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private static final long STEP_SECONDS = 30L;
    private final SecureRandom secureRandom = new SecureRandom();

    public String generateSecret() {
        byte[] buffer = new byte[20];
        secureRandom.nextBytes(buffer);
        return encodeBase32(buffer);
    }

    public String buildOtpAuthUri(String email, String secret) {
        String encodedAccount = URLEncoder.encode(email, StandardCharsets.UTF_8);
        return "otpauth://totp/OrganizationPlace:" + encodedAccount
                + "?secret=" + secret
                + "&issuer=OrganizationPlace&algorithm=SHA1&digits=6&period=30";
    }

    public String generateCode(String base32Secret, long epochSeconds) {
        byte[] key = decodeBase32(base32Secret);
        long counter = Math.floorDiv(epochSeconds, STEP_SECONDS);
        byte[] counterBytes = ByteBuffer.allocate(8).putLong(counter).array();

        try {
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(key, "HmacSHA1"));
            byte[] hash = mac.doFinal(counterBytes);

            int offset = hash[hash.length - 1] & 0x0F;
            int binary = ((hash[offset] & 0x7F) << 24)
                    | ((hash[offset + 1] & 0xFF) << 16)
                    | ((hash[offset + 2] & 0xFF) << 8)
                    | (hash[offset + 3] & 0xFF);
            int otp = binary % 1_000_000;
            return String.format(Locale.ROOT, "%06d", otp);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to compute RFC 6238 TOTP", e);
        }
    }

    public boolean verifyCode(String base32Secret, String code) {
        return verifyCodeAt(base32Secret, code, Instant.now().getEpochSecond());
    }

    public boolean verifyCodeAt(String base32Secret, String code, long epochSeconds) {
        if (code == null || !code.matches("\\d{6}") || base32Secret == null || base32Secret.isBlank()) {
            return false;
        }
        byte[] candidateBytes = code.getBytes(StandardCharsets.UTF_8);
        for (int window = -1; window <= 1; window++) {
            String expected = generateCode(base32Secret, epochSeconds + (window * STEP_SECONDS));
            if (MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), candidateBytes)) {
                return true;
            }
        }
        return false;
    }

    private static String encodeBase32(byte[] data) {
        StringBuilder out = new StringBuilder((data.length * 8 + 4) / 5);
        int buffer = 0;
        int bitsLeft = 0;
        for (byte b : data) {
            buffer = (buffer << 8) | (b & 0xFF);
            bitsLeft += 8;
            while (bitsLeft >= 5) {
                int index = (buffer >> (bitsLeft - 5)) & 0x1F;
                out.append(BASE32_ALPHABET.charAt(index));
                bitsLeft -= 5;
            }
        }
        if (bitsLeft > 0) {
            int index = (buffer << (5 - bitsLeft)) & 0x1F;
            out.append(BASE32_ALPHABET.charAt(index));
        }
        return out.toString();
    }

    private static byte[] decodeBase32(String input) {
        String cleaned = input.trim().replace("=", "").replace(" ", "").toUpperCase(Locale.ROOT);
        ByteBuffer out = ByteBuffer.allocate(cleaned.length() * 5 / 8 + 1);
        int buffer = 0;
        int bitsLeft = 0;
        for (int i = 0; i < cleaned.length(); i++) {
            int val = BASE32_ALPHABET.indexOf(cleaned.charAt(i));
            if (val < 0) {
                throw new IllegalArgumentException("Invalid Base32 character in TOTP secret");
            }
            buffer = (buffer << 5) | val;
            bitsLeft += 5;
            if (bitsLeft >= 8) {
                out.put((byte) ((buffer >> (bitsLeft - 8)) & 0xFF));
                bitsLeft -= 8;
            }
        }
        byte[] result = new byte[out.position()];
        out.flip();
        out.get(result);
        return result;
    }
}
