package com.organizationplace.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PiiCryptoServiceTest {

    private final PiiCryptoService crypto = new PiiCryptoService(
            "Test_Blind_Index_Pepper_Secret_Key_2026!",
            "0123456789abcdef0123456789abcdef"
    );

    @Test
    void hashesEmailDeterministicallyRegardlessOfCaseAndWhitespace() {
        String hashA = crypto.hashEmail("  Dev.Student@Example.COM ");
        String hashB = crypto.hashEmail("dev.student@example.com");

        assertEquals(hashA, hashB);
        assertEquals(64, hashA.length());
        assertFalse(hashA.contains("example.com"));
    }

    @Test
    void hashesPhoneDeterministicallyIgnoringFormattingCharacters() {
        String hashA = crypto.hashPhone("+55 (11) 98765-4321");
        String hashB = crypto.hashPhone("5511987654321");

        assertEquals(hashA, hashB);
        assertEquals(64, hashA.length());
    }

    @Test
    void encryptsPiiWithAes256GcmUsingRandomIvAndDecryptsCleanly() {
        String rawPhone = "+5511987654321";
        String cipher1 = crypto.encryptPii(rawPhone);
        String cipher2 = crypto.encryptPii(rawPhone);

        assertNotEquals(cipher1, cipher2, "Each AES-GCM encryption must use a fresh random IV");
        assertFalse(cipher1.contains("98765"));
        assertEquals(rawPhone, crypto.decryptPii(cipher1));
        assertEquals(rawPhone, crypto.decryptPii(cipher2));
    }

    @Test
    void rejectsTamperedAesGcmCiphertext() {
        String cipher = crypto.encryptPii("+5511999998888");
        String tampered = cipher.substring(0, cipher.length() - 3) + "XYZ";

        assertThrows(IllegalArgumentException.class, () -> crypto.decryptPii(tampered));
    }
}
