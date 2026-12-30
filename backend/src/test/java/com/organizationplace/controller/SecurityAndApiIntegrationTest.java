package com.organizationplace.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.organizationplace.repository.DataStore;
import com.organizationplace.security.PiiCryptoService;
import com.organizationplace.security.TotpService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityAndApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TotpService totpService;

    @Autowired
    private DataStore dataStore;

    @Autowired
    private PiiCryptoService piiCrypto;

    @Test
    void tracksRequireLogin() throws Exception {
        mockMvc.perform(get("/api/tracks")).andExpect(status().isUnauthorized());
    }

    @Test
    void registerLoginAndProfileRedactsSensitivePiiAndIncludesSecurityHeaders() throws Exception {
        String payload = """
                {
                  "fullName": "Lucas Andrade",
                  "email": "lucas.andrade@orgplace.dev",
                  "password": "StrongPassword!2026",
                  "phone": "+55 (11) 98765-4321"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().exists("Content-Security-Policy"))
                .andReturn();

        String body = result.getResponse().getContentAsString();
        assertFalse(body.contains("StrongPassword!2026"));
        assertFalse(body.contains("passwordHash"));
        assertFalse(body.contains("98765-4321"));
        assertFalse(body.contains("987654321"));

        JsonNode json = objectMapper.readTree(body);
        assertTrue(json.get("accessToken").asText().length() > 30);
        mockMvc.perform(get("/api/tracks").header("Authorization", "Bearer " + json.get("accessToken").asText()))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"));
        assertTrue(json.get("user").get("inviteCode").asText().startsWith("ORG-"));
        assertEquals("***-***-4321", json.get("user").get("phoneMasked").asText());
    }

    @Test
    void googleSignInRejectsMissingOrForgedIdTokenPreventingAccountTakeover() throws Exception {
        // Create victim account first
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Victim User",
                                  "email": "victim@orgplace.dev",
                                  "password": "VictimPassword!2026",
                                  "phone": "+5511944443333"
                                }
                                """))
                .andExpect(status().isCreated());

        // Attempt account takeover with missing idToken -> 400 Bad Request
        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Attacker",
                                  "email": "victim@orgplace.dev"
                                }
                                """))
                .andExpect(status().isBadRequest());

        // Attempt account takeover with forged/unverified idToken -> 401 Unauthorized
        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "idToken": "forged.jwt.token",
                                  "fullName": "Attacker",
                                  "email": "victim@orgplace.dev"
                                }
                                """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void optionalTwoFactorFlowBlocksPreAuthTokenAndRejectsRevokedTokenVersion() throws Exception {
        String registerPayload = """
                {
                  "fullName": "Marina Costa",
                  "email": "marina.2fa@orgplace.dev",
                  "password": "MarinaSecure#2026",
                  "phone": "+5511977776666"
                }
                """;

        JsonNode regJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString());

        String initialToken = regJson.get("accessToken").asText();

        JsonNode setupJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/2fa/setup")
                        .header("Authorization", "Bearer " + initialToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        String secret = setupJson.get("secret").asText();
        String validOtp = totpService.generateCode(secret, System.currentTimeMillis() / 1000L);

        mockMvc.perform(post("/api/auth/2fa/enable")
                        .header("Authorization", "Bearer " + initialToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"" + validOtp + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.twoFactorEnabled").value(true));

        JsonNode loginJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"marina.2fa@orgplace.dev\",\"password\":\"MarinaSecure#2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requiresTwoFactor").value(true))
                .andReturn().getResponse().getContentAsString());

        String preAuthToken = loginJson.get("preAuthToken").asText();
        assertNull(loginJson.get("accessToken"));

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + preAuthToken))
                .andExpect(status().isForbidden());

        String loginOtp = totpService.generateCode(secret, System.currentTimeMillis() / 1000L);
        JsonNode verifiedJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/2fa/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"preAuthToken\":\"" + preAuthToken + "\",\"code\":\"" + loginOtp + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        String fullToken = verifiedJson.get("accessToken").asText();
        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + fullToken))
                .andExpect(status().isOk());

        // Rotate user tokenVersion (simulating password reset) and confirm stale preAuthToken is rejected!
        var marina = dataStore.findUserByEmailHash(piiCrypto.hashEmail("marina.2fa@orgplace.dev")).orElseThrow();
        marina.setTokenVersion(marina.getTokenVersion() + 1);
        dataStore.saveUser(marina);

        mockMvc.perform(post("/api/auth/2fa/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"preAuthToken\":\"" + preAuthToken + "\",\"code\":\"" + loginOtp + "\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void passwordRecoveryNeverLeaksRawResetTokenInHttpResponseAndRotatesTokenVersion() throws Exception {
        JsonNode reg = objectMapper.readTree(mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Rafael Lima",
                                  "email": "rafael.reset@orgplace.dev",
                                  "password": "OldPassword!2026",
                                  "phone": "+5521988887777"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString());

        String oldToken = reg.get("accessToken").asText();
        String userId = reg.get("user").get("userId").asText();

        // Critical #2: /api/auth/password/forgot MUST NOT leak resetToken in HTTP JSON response!
        JsonNode forgot = objectMapper.readTree(mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"rafael.reset@orgplace.dev\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        assertNull(forgot.get("resetToken"), "Production response must never leak raw resetToken");

        // Simulate out-of-band emailed reset token delivery
        String emailedToken = "out_of_band_secure_token_1234567890";
        String tokenHash = HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256").digest(emailedToken.getBytes(StandardCharsets.UTF_8))
        );
        dataStore.savePasswordResetTokenHash(tokenHash, userId, Instant.now().plus(15, ChronoUnit.MINUTES));

        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"resetToken\":\"" + emailedToken + "\",\"newPassword\":\"NewHardened!2027\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + oldToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void gamificationAwardsExpIdempotentlyAndEnforcesShopBalances() throws Exception {
        JsonNode reg = objectMapper.readTree(mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Camila Rocha",
                                  "email": "camila.exp@orgplace.dev",
                                  "password": "CamilaPassword!2026",
                                  "phone": "+5531999991111"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString());

        String token = reg.get("accessToken").asText();

        mockMvc.perform(post("/api/progress/complete")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityId\":\"lesson:java-jvm\",\"type\":\"LESSON\",\"trackId\":\"java-backend\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awarded").value(true))
                .andExpect(jsonPath("$.totalExp").value(120));

        mockMvc.perform(post("/api/progress/complete")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityId\":\"lesson:java-jvm\",\"type\":\"LESSON\",\"trackId\":\"java-backend\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awarded").value(false))
                .andExpect(jsonPath("$.totalExp").value(120));

        mockMvc.perform(post("/api/shop/purchase")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"itemId\":\"frame-staff-gold\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/shop/purchase")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"itemId\":\"title-backend-dev\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableExp").value(0))
                .andExpect(jsonPath("$.totalExp").value(120));
    }
}
