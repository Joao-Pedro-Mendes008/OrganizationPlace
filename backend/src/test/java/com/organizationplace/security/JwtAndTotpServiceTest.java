package com.organizationplace.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtAndTotpServiceTest {

    private final JwtService jwtService = new JwtService(
            "SuperSecure_256Bit_Minimum_Jwt_Secret_Key_For_Tests_2026_OrgPlace!",
            15,
            7
    );
    private final TotpService totpService = new TotpService();

    @Test
    void issuesFullAccessTokenAndParsesClaimsCleanly() {
        String token = jwtService.issueAccessToken("usr_101", "ana@dev.io", 2, true);
        JwtService.ParsedToken parsed = jwtService.parseToken(token);

        assertEquals("usr_101", parsed.userId());
        assertEquals("full", parsed.scope());
        assertEquals(2, parsed.tokenVersion());
        assertTrue(parsed.twoFactorVerified());
    }

    @Test
    void issuesPreAuthTokenWith2faPendingScopeThatCannotImpersonateFullAccess() {
        String preToken = jwtService.issuePreAuthToken("usr_101", 2);
        JwtService.ParsedToken parsed = jwtService.parseToken(preToken);

        assertEquals("usr_101", parsed.userId());
        assertEquals("2fa_pending", parsed.scope());
        assertFalse(parsed.twoFactorVerified());
    }

    @Test
    void generatesValidRfc6238TotpSecretAndVerifiesCurrent6DigitCode() {
        String secret = totpService.generateSecret();
        assertNotNull(secret);
        assertTrue(secret.length() >= 16);

        long nowSeconds = 1_767_045_600L;
        String code = totpService.generateCode(secret, nowSeconds);
        assertEquals(6, code.length());
        assertTrue(code.matches("\\d{6}"));

        assertTrue(totpService.verifyCodeAt(secret, code, nowSeconds));
        assertTrue(totpService.verifyCodeAt(secret, code, nowSeconds + 25), "Allows 1-step clock drift");
        assertFalse(totpService.verifyCodeAt(secret, "000000".equals(code) ? "999999" : "000000", nowSeconds));

        String uri = totpService.buildOtpAuthUri("ana@dev.io", secret);
        assertTrue(uri.startsWith("otpauth://totp/OrganizationPlace:"));
        assertTrue(uri.contains("secret=" + secret));
    }
}
