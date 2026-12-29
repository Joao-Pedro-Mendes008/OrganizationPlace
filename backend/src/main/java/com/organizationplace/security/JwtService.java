package com.organizationplace.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {

    public record ParsedToken(
            String userId,
            String email,
            String scope,
            int tokenVersion,
            boolean twoFactorVerified
    ) {}

    private final SecretKey signingKey;
    private final long accessTokenMinutes;
    private final long refreshTokenDays;

    public JwtService(
            @Value("${app.security.jwt-secret}") String jwtSecret,
            @Value("${app.security.access-token-minutes:15}") long accessTokenMinutes,
            @Value("${app.security.refresh-token-days:7}") long refreshTokenDays
    ) {
        try {
            byte[] raw = jwtSecret.getBytes(StandardCharsets.UTF_8);
            if (raw.length < 32) {
                raw = MessageDigest.getInstance("SHA-256").digest(raw);
            }
            this.signingKey = Keys.hmacShaKeyFor(raw);
            this.accessTokenMinutes = accessTokenMinutes;
            this.refreshTokenDays = refreshTokenDays;
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize JWT signing key", e);
        }
    }

    public String issueAccessToken(String userId, String email, int tokenVersion, boolean twoFactorVerified) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId)
                .claim("email", email)
                .claim("scope", "full")
                .claim("ver", tokenVersion)
                .claim("mfa", twoFactorVerified)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessTokenMinutes, ChronoUnit.MINUTES)))
                .signWith(signingKey)
                .compact();
    }

    public String issuePreAuthToken(String userId, int tokenVersion) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId)
                .claim("scope", "2fa_pending")
                .claim("ver", tokenVersion)
                .claim("mfa", false)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(5, ChronoUnit.MINUTES)))
                .signWith(signingKey)
                .compact();
    }

    public String issueRefreshToken(String userId, int tokenVersion) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId)
                .claim("scope", "refresh")
                .claim("ver", tokenVersion)
                .claim("mfa", true)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(refreshTokenDays, ChronoUnit.DAYS)))
                .signWith(signingKey)
                .compact();
    }

    public ParsedToken parseToken(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("JWT token cannot be blank");
        }
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String userId = claims.getSubject();
        String email = claims.get("email", String.class);
        String scope = claims.get("scope", String.class);
        Integer ver = claims.get("ver", Integer.class);
        Boolean mfa = claims.get("mfa", Boolean.class);

        return new ParsedToken(
                userId,
                email != null ? email : "",
                scope != null ? scope : "unknown",
                ver != null ? ver : 0,
                Boolean.TRUE.equals(mfa)
        );
    }
}
