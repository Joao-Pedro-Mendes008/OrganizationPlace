package com.organizationplace.security;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Cryptographically verifies Firebase/Google RS256 ID tokens against Google's official
 * SecureToken X.509 public keys, validating signature, issuer, audience, expiry, and email_verified.
 */
@Service
public class GoogleIdTokenVerifier {

    public record VerifiedGoogleIdentity(
            String uid,
            String email,
            String fullName,
            String pictureUrl
    ) {}

    private static final String GOOGLE_CERTS_URL =
            "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

    private final String firebaseProjectId;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final Map<String, PublicKey> cachedKeysByKid = new ConcurrentHashMap<>();
    private volatile Instant cacheExpiresAt = Instant.EPOCH;

    public GoogleIdTokenVerifier(
            @Value("${app.firebase.project-id:organization-place-2026}") String firebaseProjectId,
            ObjectMapper objectMapper
    ) {
        this.firebaseProjectId = firebaseProjectId;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4))
                .build();
    }

    public VerifiedGoogleIdentity verifyIdToken(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing Google ID token");
        }
        String[] parts = idToken.split("\\.");
        if (parts.length != 3) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Malformed Google ID token");
        }

        try {
            String headerJson = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            JsonNode header = objectMapper.readTree(headerJson);
            String alg = header.path("alg").asText("");
            String kid = header.path("kid").asText("");
            if (!"RS256".equals(alg) || kid.isBlank()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google ID token header");
            }

            PublicKey publicKey = resolveGooglePublicKey(kid);
            if (publicKey == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unknown Google signing key ID");
            }

            Claims claims = Jwts.parser()
                    .verifyWith(publicKey)
                    .requireIssuer("https://securetoken.google.com/" + firebaseProjectId)
                    .requireAudience(firebaseProjectId)
                    .build()
                    .parseSignedClaims(idToken)
                    .getPayload();

            String email = claims.get("email", String.class);
            Boolean emailVerified = claims.get("email_verified", Boolean.class);
            if (email == null || email.isBlank() || !Boolean.TRUE.equals(emailVerified)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Verified Google email claim required");
            }

            String name = claims.get("name", String.class);
            String picture = claims.get("picture", String.class);
            return new VerifiedGoogleIdentity(
                    claims.getSubject(),
                    email,
                    (name != null && !name.isBlank()) ? name : "Google Developer",
                    picture != null ? picture : ""
            );
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cryptographic verification of Google ID token failed");
        }
    }

    private PublicKey resolveGooglePublicKey(String kid) throws Exception {
        if (Instant.now().isAfter(cacheExpiresAt) || !cachedKeysByKid.containsKey(kid)) {
            refreshCerts();
        }
        return cachedKeysByKid.get(kid);
    }

    private synchronized void refreshCerts() throws Exception {
        if (Instant.now().isBefore(cacheExpiresAt) && !cachedKeysByKid.isEmpty()) {
            return;
        }
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(GOOGLE_CERTS_URL))
                .timeout(Duration.ofSeconds(4))
                .GET()
                .build();
        HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200) {
            throw new IllegalStateException("Failed to fetch Google X.509 certificates");
        }

        Map<String, String> pemByKid = objectMapper.readValue(res.body(), new TypeReference<>() {});
        CertificateFactory cf = CertificateFactory.getInstance("X.509");
        cachedKeysByKid.clear();
        for (var entry : pemByKid.entrySet()) {
            X509Certificate cert = (X509Certificate) cf.generateCertificate(
                    new ByteArrayInputStream(entry.getValue().getBytes(StandardCharsets.UTF_8))
            );
            cachedKeysByKid.put(entry.getKey(), cert.getPublicKey());
        }
        cacheExpiresAt = Instant.now().plus(Duration.ofHours(1));
    }
}
