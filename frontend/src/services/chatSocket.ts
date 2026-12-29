import { collection, onSnapshot, orderBy, query, limit } from 'firebase/firestore';
import { firestoreDb } from '../config/firebase';
import type { EncryptedChatFrame, SupportedLanguage } from '../types/domain';
import { SPRING_API_BASE_URL, loadSpringTokensFromStorage } from './apiClient';

type FrameListener = (frame: EncryptedChatFrame) => void;

export class DualE2eeChatTransport {
  private ws: WebSocket | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private closedManually = false;
  private seenMessageIds = new Set<string>();
  private firestoreUnsub: (() => void) | null = null;
  private onFrame: FrameListener;
  private onStatusChange: (status: 'ws-connected' | 'firebase-e2ee-relay' | 'connecting') => void;

  constructor(
    onFrame: FrameListener,
    onStatusChange: (status: 'ws-connected' | 'firebase-e2ee-relay' | 'connecting') => void
  ) {
    this.onFrame = onFrame;
    this.onStatusChange = onStatusChange;
  }

  connectWebSocket() {
    this.closedManually = false;
    const { accessToken } = loadSpringTokensFromStorage();
    if (!accessToken || typeof WebSocket === 'undefined') {
      this.onStatusChange('firebase-e2ee-relay');
      return;
    }

    try {
      this.onStatusChange('connecting');
      const wsBase = SPRING_API_BASE_URL.replace(/^http/, 'ws');
      const socket = new WebSocket(`${wsBase}/ws/chat?token=${encodeURIComponent(accessToken)}`);
      this.ws = socket;

      socket.onopen = () => {
        this.reconnectAttempt = 0;
        this.onStatusChange('ws-connected');
        this.startHeartbeat();
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data));
          if (parsed.type === 'CHAT_CIPHERTEXT' && parsed.ciphertext && parsed.iv) {
            this.deliverOnce({
              messageId: parsed.messageId,
              roomId: parsed.roomId,
              senderId: parsed.senderId,
              senderName: parsed.senderName,
              ciphertext: parsed.ciphertext,
              iv: parsed.iv,
              keyFingerprint: parsed.keyFingerprint || '',
              sourceLang: (parsed.sourceLang as SupportedLanguage) || 'pt-BR',
              sentAt: parsed.sentAt || new Date().toISOString(),
            });
          }
        } catch {}
      };

      socket.onclose = () => {
        this.stopHeartbeat();
        this.onStatusChange('firebase-e2ee-relay');
        if (!this.closedManually && this.reconnectAttempt < 4) {
          const jitter = Math.floor(Math.random() * 600);
          const delay = Math.min(20_000, 1500 * Math.pow(2, this.reconnectAttempt) + jitter);
          this.reconnectAttempt++;
          this.reconnectTimer = setTimeout(() => this.connectWebSocket(), delay);
        }
      };

      socket.onerror = () => {
        this.onStatusChange('firebase-e2ee-relay');
      };
    } catch {
      this.onStatusChange('firebase-e2ee-relay');
    }
  }

  subscribeFirestoreRoom(roomId: string) {
    if (this.firestoreUnsub) {
      this.firestoreUnsub();
      this.firestoreUnsub = null;
    }
    if (!roomId || roomId.startsWith('sandbox_')) return;

    try {
      const q = query(
        collection(firestoreDb, 'rooms', roomId, 'messages'),
        orderBy('sentAt', 'asc'),
        limit(100)
      );
      this.firestoreUnsub = onSnapshot(
        q,
        (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              const d = change.doc.data();
              if (d.ciphertext && d.iv) {
                this.deliverOnce({
                  messageId: d.messageId || change.doc.id,
                  roomId: d.roomId || roomId,
                  senderId: d.senderId,
                  senderName: d.senderName || 'Colega',
                  ciphertext: d.ciphertext,
                  iv: d.iv,
                  keyFingerprint: d.keyFingerprint || '',
                  sourceLang: (d.sourceLang as SupportedLanguage) || 'pt-BR',
                  sentAt: new Date().toISOString(),
                });
              }
            }
          });
        },
        () => {}
      );
    } catch {}
  }

  sendEncryptedOverSocket(frame: EncryptedChatFrame): boolean {
    this.seenMessageIds.add(frame.messageId);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'CHAT_CIPHERTEXT',
          messageId: frame.messageId,
          roomId: frame.roomId,
          ciphertext: frame.ciphertext,
          iv: frame.iv,
          keyFingerprint: frame.keyFingerprint,
          sourceLang: frame.sourceLang,
        })
      );
      return true;
    }
    return false;
  }

  private deliverOnce(frame: EncryptedChatFrame) {
    if (this.seenMessageIds.has(frame.messageId)) return;
    if (this.seenMessageIds.size > 500) {
      this.seenMessageIds.clear();
    }
    this.seenMessageIds.add(frame.messageId);
    this.onFrame(frame);
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    // 25s PING prevents Render's 55s idle proxy timeout from dropping the WebSocket
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send('{"type":"PING"}');
      }
    }, 25_000);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  disconnect() {
    this.closedManually = true;
    this.stopHeartbeat();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.firestoreUnsub) this.firestoreUnsub();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
  }
}
