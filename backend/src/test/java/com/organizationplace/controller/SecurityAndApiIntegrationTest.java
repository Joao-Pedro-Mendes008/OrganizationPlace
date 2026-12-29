package com.organizationplace.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.organizationplace.security.TotpService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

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
        assertTrue(json.get("user").get("inviteCode").asText().startsWith("ORG-"));
        assertEquals("***-***-4321", json.get("user").get("phoneMasked").asText());
    }

    @Test
    void optionalTwoFactorFlowBlocksPreAuthTokenUntilTotpVerified() throws Exception {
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

        // Setup 2FA
        JsonNode setupJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/2fa/setup")
                        .header("Authorization", "Bearer " + initialToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        String secret = setupJson.get("secret").asText();
        String validOtp = totpService.generateCode(secret, System.currentTimeMillis() / 1000L);

        // Enable 2FA
        mockMvc.perform(post("/api/auth/2fa/enable")
                        .header("Authorization", "Bearer " + initialToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"" + validOtp + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.twoFactorEnabled").value(true));

        // Login now returns preAuthToken instead of full accessToken
        JsonNode loginJson = objectMapper.readTree(mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"marina.2fa@orgplace.dev\",\"password\":\"MarinaSecure#2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requiresTwoFactor").value(true))
                .andReturn().getResponse().getContentAsString());

        String preAuthToken = loginJson.get("preAuthToken").asText();
        assertNull(loginJson.get("accessToken"));

        // Review Focus #2: preAuthToken MUST be blocked on protected routes
        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + preAuthToken))
                .andExpect(status().isForbidden());

        // Verify 2FA exchanges preAuthToken for full accessToken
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
    }

    @Test
    void passwordRecoveryRotatesTokenVersionAndInvalidatesExistingSessions() throws Exception {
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

        JsonNode forgot = objectMapper.readTree(mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"rafael.reset@orgplace.dev\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        String resetToken = forgot.get("resetToken").asText();

        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"resetToken\":\"" + resetToken + "\",\"newPassword\":\"NewHardened!2027\"}"))
                .andExpect(status().isOk());

        // Old token must now fail because tokenVersion incremented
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

        // First completion awards 120 EXP
        mockMvc.perform(post("/api/progress/complete")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityId\":\"lesson:java-jvm\",\"type\":\"LESSON\",\"trackId\":\"java-backend\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awarded").value(true))
                .andExpect(jsonPath("$.totalExp").value(120));

        // Review Focus #1: Duplicate submission MUST NOT farm duplicate EXP
        mockMvc.perform(post("/api/progress/complete")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityId\":\"lesson:java-jvm\",\"type\":\"LESSON\",\"trackId\":\"java-backend\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awarded").value(false))
                .andExpect(jsonPath("$.totalExp").value(120));

        // Review Focus #4: Expensive item purchase fails with 400
        mockMvc.perform(post("/api/shop/purchase")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"itemId\":\"frame-staff-gold\"}"))
                .andExpect(status().isBadRequest());

        // Affordable item purchase (120 EXP) succeeds
        mockMvc.perform(post("/api/shop/purchase")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"itemId\":\"title-backend-dev\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableExp").value(0))
                .andExpect(jsonPath("$.totalExp").value(120));
    }
}
