package com.organizationplace.websocket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.organizationplace.model.ApiDtos.ChatRoomRecord;
import com.organizationplace.repository.DataStore;
import com.organizationplace.security.JwtService;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class E2eeChatWebSocketHandler extends TextWebSocketHandler {

    public record ValidatedCipherEnvelope(
            String messageId,
            String roomId,
            String ciphertext,
            String iv,
            String keyFingerprint,
            String sourceLang
    ) {}

    private static final int MAX_CIPHERTEXT_CHARS = 16_384;

    private final ObjectMapper objectMapper;
    private final JwtService jwtService;
    private final DataStore dataStore;
    private final Map<String, Set<WebSocketSession>> sessionsByUserId = new ConcurrentHashMap<>();

    public E2eeChatWebSocketHandler(ObjectMapper objectMapper, JwtService jwtService, DataStore dataStore) {
        this.objectMapper = objectMapper;
        this.jwtService = jwtService;
        this.dataStore = dataStore;
    }

    public ValidatedCipherEnvelope validateEncryptedEnvelope(String rawJson) {
        if (rawJson == null || rawJson.isBlank() || rawJson.length() > MAX_CIPHERTEXT_CHARS + 2048) {
            throw new IllegalArgumentException("Invalid or oversized WebSocket frame");
        }
        try {
            JsonNode node = objectMapper.readTree(rawJson);
            if (!node.isObject()) {
                throw new IllegalArgumentException("Frame must be a JSON object");
            }
            // Review Focus #3: Server strictly forbids any plaintext field on the wire
            if (node.has("plaintext") || node.has("text") || node.has("body") || node.has("rawMessage")) {
                throw new IllegalArgumentException("E2EE violation: plaintext fields are prohibited on wire");
            }

            String roomId = textOrNull(node, "roomId");
            String ciphertext = textOrNull(node, "ciphertext");
            String iv = textOrNull(node, "iv");
            if (roomId == null || ciphertext == null || ciphertext.length() < 12 || iv == null || iv.length() < 8) {
                throw new IllegalArgumentException("Missing mandatory E2EE fields (roomId, ciphertext, iv)");
            }
            if (ciphertext.length() > MAX_CIPHERTEXT_CHARS) {
                throw new IllegalArgumentException("Ciphertext exceeds 16KB limit");
            }

            String messageId = Optional.ofNullable(textOrNull(node, "messageId"))
                    .orElse("msg_" + UUID.randomUUID());
            String keyFingerprint = Optional.ofNullable(textOrNull(node, "keyFingerprint")).orElse("");
            String sourceLang = Optional.ofNullable(textOrNull(node, "sourceLang")).orElse("pt-BR");

            return new ValidatedCipherEnvelope(messageId, roomId, ciphertext, iv, keyFingerprint, sourceLang);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Malformed JSON frame", e);
        }
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String token = extractQueryToken(session.getUri());
        if (token == null || jwtService == null) {
            session.close(CloseStatus.POLICY_VIOLATION);
            return;
        }
        try {
            JwtService.ParsedToken parsed = jwtService.parseToken(token);
            if (!"full".equals(parsed.scope())) {
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            var userOpt = dataStore.findUserById(parsed.userId());
            if (userOpt.isEmpty() || userOpt.get().getTokenVersion() != parsed.tokenVersion()) {
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            session.getAttributes().put("userId", parsed.userId());
            session.getAttributes().put("senderName", userOpt.get().getFullName());
            sessionsByUserId
                    .computeIfAbsent(parsed.userId(), k -> ConcurrentHashMap.newKeySet())
                    .add(session);
        } catch (Exception e) {
            session.close(CloseStatus.POLICY_VIOLATION);
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        if ("{\"type\":\"PING\"}".equals(payload.trim())) {
            session.sendMessage(new TextMessage("{\"type\":\"PONG\"}"));
            return;
        }

        String senderId = (String) session.getAttributes().get("userId");
        String senderName = (String) session.getAttributes().getOrDefault("senderName", "Peer");
        if (senderId == null) {
            session.close(CloseStatus.POLICY_VIOLATION);
            return;
        }

        ValidatedCipherEnvelope envelope;
        try {
            envelope = validateEncryptedEnvelope(payload);
        } catch (IllegalArgumentException ex) {
            session.sendMessage(new TextMessage("{\"type\":\"ERROR\",\"message\":\"" + ex.getMessage() + "\"}"));
            return;
        }

        Optional<ChatRoomRecord> roomOpt = dataStore.findRoomById(envelope.roomId());
        if (roomOpt.isEmpty() || !roomOpt.get().memberIds().contains(senderId)) {
            session.sendMessage(new TextMessage("{\"type\":\"ERROR\",\"message\":\"Room access denied\"}"));
            return;
        }

        String outboundJson = objectMapper.writeValueAsString(Map.of(
                "type", "CHAT_CIPHERTEXT",
                "messageId", envelope.messageId(),
                "roomId", envelope.roomId(),
                "senderId", senderId,
                "senderName", senderName,
                "ciphertext", envelope.ciphertext(),
                "iv", envelope.iv(),
                "keyFingerprint", envelope.keyFingerprint(),
                "sourceLang", envelope.sourceLang(),
                "sentAt", Instant.now().toString()
        ));
        TextMessage outboundMsg = new TextMessage(outboundJson);

        for (String memberId : roomOpt.get().memberIds()) {
            Set<WebSocketSession> peerSessions = sessionsByUserId.get(memberId);
            if (peerSessions != null) {
                for (WebSocketSession peerSession : peerSessions) {
                    if (peerSession.isOpen()) {
                        synchronized (peerSession) {
                            peerSession.sendMessage(outboundMsg);
                        }
                    }
                }
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userId = (String) session.getAttributes().get("userId");
        if (userId != null) {
            Set<WebSocketSession> set = sessionsByUserId.get(userId);
            if (set != null) {
                set.remove(session);
                if (set.isEmpty()) {
                    sessionsByUserId.remove(userId);
                }
            }
        }
    }

    private static String extractQueryToken(URI uri) {
        if (uri == null || uri.getQuery() == null) return null;
        for (String part : uri.getQuery().split("&")) {
            String[] kv = part.split("=", 2);
            if (kv.length == 2 && "token".equals(kv[0])) {
                return URLDecoder.decode(kv[1], StandardCharsets.UTF_8);
            }
        }
        return null;
    }

    private static String textOrNull(JsonNode node, String field) {
        JsonNode child = node.get(field);
        return (child != null && child.isTextual() && !child.asText().isBlank()) ? child.asText() : null;
    }
}
