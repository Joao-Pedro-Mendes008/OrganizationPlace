package com.organizationplace.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.organizationplace.model.StudyProgress;
import com.organizationplace.model.UserAccount;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Lightweight, zero-bloat Cloud Firestore REST v1 non-blocking synchronizer.
 * Uses Java 21 Virtual Threads instead of heavy Netty/gRPC libraries to keep
 * Render Free Tier RAM footprint well below 200 MB.
 */
@Service
public class FirestoreSyncService {

    private static final Logger log = LoggerFactory.getLogger(FirestoreSyncService.class);

    private final boolean syncEnabled;
    private final String projectId;
    private final String serviceBearerToken;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final ExecutorService virtualExecutor = Executors.newVirtualThreadPerTaskExecutor();

    public FirestoreSyncService(
            @Value("${app.firebase.sync-enabled:false}") boolean syncEnabled,
            @Value("${app.firebase.project-id:organization-place-2026}") String projectId,
            @Value("${app.firebase.service-bearer-token:}") String serviceBearerToken,
            ObjectMapper objectMapper
    ) {
        this.syncEnabled = syncEnabled;
        this.projectId = projectId;
        this.serviceBearerToken = serviceBearerToken;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4))
                .build();
    }

    public void syncPublicProfileAsync(UserAccount user, StudyProgress progress) {
        if (!syncEnabled || serviceBearerToken == null || serviceBearerToken.isBlank()) {
            return;
        }
        virtualExecutor.submit(() -> {
            try {
                int level = (progress.getTotalExp() / 350) + 1;
                Map<String, Object> fields = new LinkedHashMap<>();
                fields.put("userId", stringVal(user.getUserId()));
                fields.put("displayName", stringVal(user.getFullName()));
                fields.put("inviteCode", stringVal(user.getInviteCode()));
                fields.put("publicKeyJwk", stringVal(user.getPublicKeyJwk() != null ? user.getPublicKeyJwk() : ""));
                fields.put("keyFingerprint", stringVal(user.getKeyFingerprint() != null ? user.getKeyFingerprint() : ""));
                fields.put("level", Map.of("integerValue", String.valueOf(level)));
                fields.put("equippedFrame", stringVal(progress.getEquippedFrame()));
                fields.put("equippedTitle", stringVal(progress.getEquippedTitle()));
                fields.put("equippedBanner", stringVal(progress.getEquippedBanner()));
                fields.put("equippedBadge", stringVal(progress.getEquippedBadge()));

                String body = objectMapper.writeValueAsString(Map.of("fields", fields));
                String url = "https://firestore.googleapis.com/v1/projects/" + projectId
                        + "/databases/(default)/documents/publicProfiles/" + user.getUserId();

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(5))
                        .header("Content-Type", "application/json")
                        .header("Authorization", "Bearer " + serviceBearerToken)
                        .method("PATCH", HttpRequest.BodyPublishers.ofString(body))
                        .build();
                httpClient.send(req, HttpResponse.BodyHandlers.discarding());
            } catch (Exception e) {
                log.debug("Non-blocking Firestore mirror skipped: {}", e.getMessage());
            }
        });
    }

    private static Map<String, String> stringVal(String value) {
        return Map.of("stringValue", value != null ? value : "");
    }
}
