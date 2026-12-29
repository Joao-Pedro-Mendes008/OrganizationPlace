package com.organizationplace.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.organizationplace.websocket.E2eeChatWebSocketHandler;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class E2eeWebSocketHandlerTest {

    private final E2eeChatWebSocketHandler handler = new E2eeChatWebSocketHandler(new ObjectMapper(), null, null);

    @Test
    void rejectsAnyFrameContainingPlaintextOrMissingCiphertextAndIv() {
        String plaintextLeak = """
                {
                  "type": "CHAT_CIPHERTEXT",
                  "roomId": "room_1",
                  "plaintext": "Hello world in clear text!",
                  "ciphertext": "YWJjZGVmZ2hpamtsbW5vcA==",
                  "iv": "MTIzNDU2Nzg5MDEy"
                }
                """;
        assertThrows(IllegalArgumentException.class, () -> handler.validateEncryptedEnvelope(plaintextLeak));

        String missingIv = """
                {
                  "type": "CHAT_CIPHERTEXT",
                  "roomId": "room_1",
                  "ciphertext": "YWJjZGVmZ2hpamtsbW5vcA=="
                }
                """;
        assertThrows(IllegalArgumentException.class, () -> handler.validateEncryptedEnvelope(missingIv));

        String validE2ee = """
                {
                  "type": "CHAT_CIPHERTEXT",
                  "roomId": "room_1",
                  "messageId": "msg_001",
                  "ciphertext": "U29tZUF1dGhlbnRpY2F0ZWRBZXNHY21DaXBoZXJ0ZXh0 Base64==",
                  "iv": "Random96BitNonce",
                  "keyFingerprint": "8A3F-19C2",
                  "sourceLang": "pt-BR"
                }
                """;
        var parsed = handler.validateEncryptedEnvelope(validE2ee);
        assertEquals("room_1", parsed.roomId());
        assertEquals("pt-BR", parsed.sourceLang());
    }
}
