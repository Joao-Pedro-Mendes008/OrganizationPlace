import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import {
  Check,
  Copy,
  Eye,
  Globe,
  KeyRound,
  Lock,
  Send,
  UserPlus,
  Wifi,
} from 'lucide-react';
import type { ChatRoom, EncryptedChatFrame, SupportedLanguage } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';
import {
  decryptMessageE2ee,
  deriveSharedRoomKey,
  encryptMessageE2ee,
  generateIdentityKeyPair,
  type IdentityKeyPairSerialized,
} from '../utils/e2eeCrypto';
import { translatePostDecryption } from '../utils/translator';
import {
  acceptInviteViaFirestore,
  callSpringApi,
  listUserRoomsFromFirestore,
  publishEncryptedFrameToFirestore,
} from '../services/apiClient';
import { DualE2eeChatTransport } from '../services/chatSocket';

interface DecryptedChatMessage {
  frame: EncryptedChatFrame;
  decryptedPlaintext: string;
  translatedText?: string;
  showOriginal: boolean;
  inspectWire: boolean;
}

export function E2eeChatView({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { palette } = useThemeAndA11y();
  const { user, firebaseUid, identityKeys } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [inviteInput, setInviteInput] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [transportState, setTransportState] = useState<
    'ws-connected' | 'firebase-e2ee-relay' | 'connecting'
  >('firebase-e2ee-relay');

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, DecryptedChatMessage[]>>({});
  const [draftText, setDraftText] = useState('');

  const roomKeysCache = useRef<Map<string, CryptoKey>>(new Map());
  const sandboxPeerKeys = useRef<IdentityKeyPairSerialized | null>(null);
  const transportRef = useRef<DualE2eeChatTransport | null>(null);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.roomId === activeRoomId) || rooms[0] || null,
    [rooms, activeRoomId]
  );

  const targetLang: SupportedLanguage = user?.preferredLang || 'pt-BR';

  const getOrDeriveKey = useCallback(
    async (room: ChatRoom): Promise<CryptoKey | null> => {
      const cached = roomKeysCache.current.get(room.roomId);
      if (cached) return cached;
      if (!identityKeys?.privateKeyJwk || !room.peerPublicKeyJwk) return null;
      const derived = await deriveSharedRoomKey(identityKeys.privateKeyJwk, room.peerPublicKeyJwk);
      roomKeysCache.current.set(room.roomId, derived);
      return derived;
    },
    [identityKeys]
  );

  const processIncomingEncryptedFrame = useCallback(
    async (frame: EncryptedChatFrame, explicitRoom?: ChatRoom) => {
      const room = explicitRoom || rooms.find((r) => r.roomId === frame.roomId);
      if (!room) return;
      try {
        const key = await getOrDeriveKey(room);
        if (!key) return;
        const plain = await decryptMessageE2ee(key, frame);
        let translated: string | undefined;
        if (autoTranslate && frame.sourceLang !== targetLang) {
          const tr = await translatePostDecryption(plain, frame.sourceLang, targetLang);
          if (tr.wasTranslated) translated = tr.translatedText;
        }

        setMessagesByRoom((prev) => {
          const list = prev[frame.roomId] || [];
          if (list.some((m) => m.frame.messageId === frame.messageId)) return prev;
          return {
            ...prev,
            [frame.roomId]: [
              ...list,
              {
                frame,
                decryptedPlaintext: plain,
                translatedText: translated,
                showOriginal: false,
                inspectWire: false,
              },
            ],
          };
        });
      } catch {
        // Ciphertext authentication tag mismatch or wrong key — ignored safely
      }
    },
    [rooms, getOrDeriveKey, autoTranslate, targetLang]
  );

  // Initialize Dual WebSocket + Firestore E2EE Transport
  useEffect(() => {
    const transport = new DualE2eeChatTransport(
      (frame) => {
        processIncomingEncryptedFrame(frame);
      },
      (st) => setTransportState(st)
    );
    transportRef.current = transport;
    transport.connectWebSocket();

    return () => {
      transport.disconnect();
    };
  }, [processIncomingEncryptedFrame]);

  useEffect(() => {
    if (activeRoom && transportRef.current) {
      transportRef.current.subscribeFirestoreRoom(activeRoom.roomId);
    }
  }, [activeRoom]);

  // Load persisted Firestore rooms when signed in
  useEffect(() => {
    if (!firebaseUid) return;
    listUserRoomsFromFirestore(firebaseUid).then((loaded) => {
      if (loaded.length > 0) {
        setRooms((prev) => {
          const existingIds = new Set(prev.map((r) => r.roomId));
          const merged = [...prev, ...loaded.filter((r) => !existingIds.has(r.roomId))];
          return merged;
        });
        setActiveRoomId((curr) => curr || loaded[0].roomId);
      }
    });
  }, [firebaseUid]);

  // Create interactive E2EE International Peer room for instant verification & study demo
  const startInternationalDemoPeer = async () => {
    if (!identityKeys) return;
    const peerKeys = await generateIdentityKeyPair();
    sandboxPeerKeys.current = peerKeys;

    const demoRoom: ChatRoom = {
      roomId: 'sandbox_intl_peer_en',
      name: 'Estudo Internacional: Sarah Jenkins (EN)',
      peerName: 'Sarah Jenkins (London, UK)',
      peerInviteCode: 'ORG-UK2026',
      peerPublicKeyJwk: peerKeys.publicKeyJwk,
      peerKeyFingerprint: peerKeys.fingerprint,
      peerLang: 'en',
      createdAt: new Date().toISOString(),
    };

    setRooms((prev) => {
      const filtered = prev.filter((r) => r.roomId !== demoRoom.roomId);
      return [demoRoom, ...filtered];
    });
    setActiveRoomId(demoRoom.roomId);
    setMobileShowThread(true);

    // Derive shared key from Sarah's private key + user's public key to prove real ECDH P-256 math!
    const sarahDerivedKey = await deriveSharedRoomKey(
      peerKeys.privateKeyJwk,
      identityKeys.publicKeyJwk
    );
    const welcomeFrame = await encryptMessageE2ee({
      roomKey: sarahDerivedKey,
      roomId: demoRoom.roomId,
      senderId: 'usr_sarah_uk',
      senderName: 'Sarah Jenkins',
      keyFingerprint: peerKeys.fingerprint,
      plaintext:
        'Hello! How does Spring Boot validate JWT tokens and prevent SQL injection in MySQL?',
      sourceLang: 'en',
    });

    await processIncomingEncryptedFrame(welcomeFrame, demoRoom);
    setStatusNotice(
      `Handshake ECDH P-256 concluído com Sarah (${peerKeys.fingerprint}). Mensagem cifrada com AES-256-GCM e traduzida localmente!`
    );
  };

  const handleAcceptInvite = async () => {
    const code = inviteInput.trim().toUpperCase();
    if (!code) return;
    setStatusNotice(null);

    if (code === 'ORG-UK2026') {
      await startInternationalDemoPeer();
      setInviteInput('');
      return;
    }

    if (!user) {
      setStatusNotice('Entre na sua conta para conectar convites reais na nuvem, ou teste a Sala Demo Internacional.');
      return;
    }

    try {
      // 1. Try Spring Boot API
      const springRes = await callSpringApi<{
        roomId: string;
        name: string;
        memberNames: Record<string, string>;
        memberPublicKeys: Record<string, string>;
        memberFingerprints: Record<string, string>;
        memberLanguages: Record<string, SupportedLanguage>;
      }>('/api/chat/invites/accept', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: code }),
      });

      let connectedRoom: ChatRoom | null = null;
      if (springRes.ok && springRes.data) {
        const d = springRes.data;
        const peerId = Object.keys(d.memberNames).find((id) => id !== user.userId) || user.userId;
        connectedRoom = {
          roomId: d.roomId,
          name: d.name,
          peerName: d.memberNames[peerId] || 'Colega',
          peerInviteCode: code,
          peerPublicKeyJwk: d.memberPublicKeys[peerId] || '',
          peerKeyFingerprint: d.memberFingerprints?.[peerId] || 'ECDH-P256',
          peerLang: d.memberLanguages?.[peerId] || 'en',
          createdAt: new Date().toISOString(),
        };
      } else if (firebaseUid) {
        connectedRoom = await acceptInviteViaFirestore(firebaseUid, user, code);
      }

      if (!connectedRoom) {
        setStatusNotice(`Convite "${code}" não encontrado. Verifique o código ORG-XXXXXX do seu colega.`);
        return;
      }

      setRooms((prev) => [connectedRoom!, ...prev.filter((r) => r.roomId !== connectedRoom!.roomId)]);
      setActiveRoomId(connectedRoom.roomId);
      setInviteInput('');
      setStatusNotice(`Conectado com ${connectedRoom.peerName} via troca de chaves ECDH P-256!`);
    } catch (err: unknown) {
      setStatusNotice((err as Error)?.message || 'Falha ao aceitar convite.');
    }
  };

  const handleSendEncryptedMessage = async () => {
    if (!draftText.trim() || !activeRoom || !identityKeys) return;
    const textToSend = draftText.trim();
    setDraftText('');

    const key = await getOrDeriveKey(activeRoom);
    if (!key) return;

    const myId = firebaseUid || user?.userId || 'usr_local_dev';
    const myName = user?.fullName || 'Você';

    const encryptedFrame = await encryptMessageE2ee({
      roomKey: key,
      roomId: activeRoom.roomId,
      senderId: myId,
      senderName: myName,
      keyFingerprint: identityKeys.fingerprint,
      plaintext: textToSend,
      sourceLang: targetLang,
    });

    await processIncomingEncryptedFrame(encryptedFrame, activeRoom);

    if (!activeRoom.roomId.startsWith('sandbox_')) {
      transportRef.current?.sendEncryptedOverSocket(encryptedFrame);
      if (firebaseUid) {
        await publishEncryptedFrameToFirestore(firebaseUid, encryptedFrame);
      }
    } else if (sandboxPeerKeys.current) {
      // Simulate encrypted foreign peer study reply in sandbox room
      setTimeout(async () => {
        if (!sandboxPeerKeys.current || !identityKeys) return;
        const peerSharedKey = await deriveSharedRoomKey(
          sandboxPeerKeys.current.privateKeyJwk,
          identityKeys.publicKeyJwk
        );
        const replyFrame = await encryptMessageE2ee({
          roomKey: peerSharedKey,
          roomId: activeRoom.roomId,
          senderId: 'usr_sarah_uk',
          senderName: 'Sarah Jenkins',
          keyFingerprint: sandboxPeerKeys.current.fingerprint,
          plaintext:
            "Thank you! Let's review `BCrypt` cost factor 10 and `EXPLAIN ANALYZE` in MySQL.",
          sourceLang: 'en',
        });
        await processIncomingEncryptedFrame(replyFrame, activeRoom);
      }, 950);
    }
  };

  const activeMessages = activeRoom ? messagesByRoom[activeRoom.roomId] || [] : [];

  const toggleMessageWireInspect = (messageId: string) => {
    if (!activeRoom) return;
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeRoom.roomId]: (prev[activeRoom.roomId] || []).map((m) =>
        m.frame.messageId === messageId ? { ...m, inspectWire: !m.inspectWire } : m
      ),
    }));
  };

  const toggleMessageOriginal = (messageId: string) => {
    if (!activeRoom) return;
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeRoom.roomId]: (prev[activeRoom.roomId] || []).map((m) =>
        m.frame.messageId === messageId ? { ...m, showOriginal: !m.showOriginal } : m
      ),
    }));
  };

  const myInviteCode = user?.inviteCode || 'ORG-LOCAL1';

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg, padding: width < 640 ? 10 : 20 }}>
      <View
        style={{
          flex: 1,
          maxWidth: 1200,
          width: '100%',
          alignSelf: 'center',
          borderRadius: 8,
          borderWidth: 1,
          borderColor: palette.border,
          backgroundColor: palette.surface,
          flexDirection: isWide ? 'row' : 'column',
          overflow: 'hidden',
        }}
      >
        {/* Left Sidebar: Invite Handshake & Active E2EE Rooms */}
        {isWide || !mobileShowThread ? (
        <View
          style={{
            width: isWide ? 320 : '100%',
            flex: isWide ? undefined : 1,
            borderRightWidth: isWide ? 1 : 0,
            borderColor: palette.border,
            padding: 14,
            gap: 12,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Lock size={16} color={palette.success} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700' }}>
                Chats de Estudo E2EE
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 10,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.border,
              }}
            >
              <Wifi
                size={11}
                color={transportState === 'ws-connected' ? palette.success : palette.accent}
                aria-hidden="true"
              />
              <Text style={{ color: palette.muted, fontSize: 10.5, fontWeight: '600' }}>
                {transportState === 'ws-connected' ? 'WS Spring' : 'Firestore E2EE'}
              </Text>
            </View>
          </View>

          {/* My Invite Code & ECDH Public Key Fingerprint */}
          <View
            style={{
              padding: 10,
              borderRadius: 6,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              gap: 6,
            }}
          >
            <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
              SEU CÓDIGO DE CONVITE & CHAVE ECDH P-256
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700', fontFamily: 'monospace' }}>
                {myInviteCode}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copiar meu código de convite"
                onPress={() => {
                  navigator.clipboard?.writeText(myInviteCode);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1600);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                  backgroundColor: palette.elevated,
                }}
              >
                {copiedCode ? (
                  <Check size={12} color={palette.success} aria-hidden="true" />
                ) : (
                  <Copy size={12} color={palette.muted} aria-hidden="true" />
                )}
                <Text style={{ color: palette.text, fontSize: 11.5, fontWeight: '600' }}>
                  {copiedCode ? 'Copiado' : 'Copiar'}
                </Text>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <KeyRound size={12} color={palette.accent} aria-hidden="true" />
              <Text style={{ color: palette.muted, fontSize: 11, fontFamily: 'monospace' }}>
                Key ID: {identityKeys?.fingerprint || 'Gerando...'}
              </Text>
            </View>
            {!user ? (
              <Pressable accessibilityRole="button" onPress={onOpenAuth}>
                <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600', marginTop: 2 }}>
                  Entre na conta para publicar seu convite →
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Add Peer by Invite Code */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TextInput
              value={inviteInput}
              onChangeText={setInviteInput}
              placeholder="Código ORG-XXXXXX"
              placeholderTextColor={palette.muted}
              accessibilityLabel="Inserir código de convite de colega"
              style={{
                flex: 1,
                height: 36,
                paddingHorizontal: 10,
                borderRadius: 6,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.border,
                color: palette.text,
                fontSize: 12.5,
                fontFamily: 'monospace',
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adicionar colega por convite"
              onPress={handleAcceptInvite}
              style={{
                paddingHorizontal: 12,
                height: 36,
                borderRadius: 6,
                backgroundColor: '#238636',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 5,
              }}
            >
              <UserPlus size={14} color="#ffffff" aria-hidden="true" />
              <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>Conectar</Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={startInternationalDemoPeer}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 6,
              backgroundColor: palette.elevated,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Globe size={14} color={palette.accent} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>
              Testar Par Estrangeiro E2EE (EN ↔ PT)
            </Text>
          </Pressable>

          {statusNotice ? (
            <Text style={{ color: palette.success, fontSize: 11.5, lineHeight: 16 }}>
              {statusNotice}
            </Text>
          ) : null}

          {/* Room List */}
          <View style={{ gap: 6 }}>
            {rooms.map((room) => {
              const selected = activeRoom?.roomId === room.roomId;
              return (
                <Pressable
                  key={room.roomId}
                  accessibilityRole="button"
                  onPress={() => {
                    setActiveRoomId(room.roomId);
                    setMobileShowThread(true);
                  }}
                  style={{
                    padding: 10,
                    borderRadius: 6,
                    backgroundColor: selected ? palette.elevated : palette.bg,
                    borderWidth: 1,
                    borderColor: selected ? palette.accent : palette.border,
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 13, fontWeight: '700' }}>
                    {room.peerName}
                  </Text>
                  <Text style={{ color: palette.muted, fontSize: 11, marginTop: 2 }}>
                    Idioma: {room.peerLang} • AES-256-GCM ({room.peerKeyFingerprint})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        ) : null}

        {/* Right Chat Conversation Area */}
        {isWide || mobileShowThread ? (
        <View style={{ flex: 1, minWidth: 0, justifyContent: 'space-between' }}>
          {/* Room Security & Auto-Translation Toolbar */}
          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 180 }}>
              {!isWide ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setMobileShowThread(false)}
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.border,
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>← Salas</Text>
                </Pressable>
              ) : null}
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: palette.text, fontSize: 14.5, fontWeight: '700' }}>
                  {activeRoom ? activeRoom.name : 'Nenhuma sala selecionada'}
                </Text>
                <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 11.5 }}>
                  ECDH P-256 + AES-256-GCM (Zero texto plano no servidor)
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: autoTranslate }}
              onPress={() => setAutoTranslate((v) => !v)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 6,
                backgroundColor: autoTranslate ? palette.elevated : palette.bg,
                borderWidth: 1,
                borderColor: autoTranslate ? palette.accent : palette.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Globe size={14} color={autoTranslate ? palette.accent : palette.muted} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>
                Tradução Automática ({targetLang}): {autoTranslate ? 'ATIVA' : 'OFF'}
              </Text>
            </Pressable>
          </View>

          {/* Messages Virtualized FlatList (Optimized for weak/older devices) */}
          {!activeRoom ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
              <Lock size={32} color={palette.muted} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>
                Adicione um colega por convite ou inicie a sala internacional de demonstração
              </Text>
              <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center', maxWidth: 460 }}>
                Todas as mensagens são criptografadas no seu dispositivo com AES-256-GCM antes do envio via WebSocket e traduzidas localmente após a descriptografia.
              </Text>
            </View>
          ) : (
            <FlatList
              data={activeMessages}
              keyExtractor={(item) => item.frame.messageId}
              initialNumToRender={12}
              maxToRenderPerBatch={10}
              windowSize={5}
              contentContainerStyle={{ padding: 16, gap: 12 }}
              renderItem={({ item }) => {
                const myId = firebaseUid || user?.userId || 'usr_local_dev';
                const isMine = item.frame.senderId === myId;
                const displayBody =
                  autoTranslate && item.translatedText && !item.showOriginal
                    ? item.translatedText
                    : item.decryptedPlaintext;

                return (
                  <View
                    style={{
                      alignSelf: isMine ? 'flex-end' : 'flex-start',
                      maxWidth: '85%',
                      padding: 12,
                      borderRadius: 8,
                      backgroundColor: isMine ? palette.elevated : palette.bg,
                      borderWidth: 1,
                      borderColor: isMine ? palette.accent : palette.border,
                      gap: 6,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '700' }}>
                        {item.frame.senderName} ({item.frame.sourceLang})
                      </Text>
                      <Text style={{ color: palette.muted, fontSize: 10.5, fontFamily: 'monospace' }}>
                        🔒 {item.frame.keyFingerprint}
                      </Text>
                    </View>

                    <Text
                      style={{ color: palette.text, fontSize: 13.5, lineHeight: 20 }}
                    >
                      {displayBody}
                    </Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 2 }}>
                      {item.translatedText ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => toggleMessageOriginal(item.frame.messageId)}
                        >
                          <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600' }}>
                            {item.showOriginal
                              ? `Ver tradução (${targetLang})`
                              : `Traduzido automaticamente • Ver original (${item.frame.sourceLang})`}
                          </Text>
                        </Pressable>
                      ) : null}

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => toggleMessageWireInspect(item.frame.messageId)}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                      >
                        <Eye size={12} color={palette.muted} aria-hidden="true" />
                        <Text style={{ color: palette.muted, fontSize: 11 }}>
                          {item.inspectWire ? 'Ocultar Frame E2EE' : 'Prova E2EE (Wire JSON)'}
                        </Text>
                      </Pressable>
                    </View>

                    {item.inspectWire ? (
                      <View
                        style={{
                          padding: 8,
                          borderRadius: 4,
                          backgroundColor: '#0d1117',
                          borderWidth: 1,
                          borderColor: palette.border,
                        }}
                      >
                        <Text
                          selectable
                          style={{ color: '#3fb950', fontSize: 11, fontFamily: 'monospace' }}
                        >
                          {JSON.stringify(
                            {
                              iv: item.frame.iv,
                              ciphertext: item.frame.ciphertext,
                              plaintextOnServer: null,
                            },
                            null,
                            2
                          )}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              }}
            />
          )}

          {/* Composer Input */}
          {activeRoom ? (
            <View
              style={{
                padding: 12,
                borderTopWidth: 1,
                borderTopColor: palette.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <TextInput
                value={draftText}
                onChangeText={setDraftText}
                onSubmitEditing={handleSendEncryptedMessage}
                placeholder="Escreva sobre Java, MySQL, ETL ou Segurança (cifrado E2EE no envio)..."
                placeholderTextColor={palette.muted}
                accessibilityLabel="Mensagem criptografada de ponta a ponta"
                style={{
                  flex: 1,
                  minHeight: 40,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  backgroundColor: palette.bg,
                  borderWidth: 1,
                  borderColor: palette.border,
                  color: palette.text,
                  fontSize: 13.5,
                }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Criptografar e enviar mensagem"
                onPress={handleSendEncryptedMessage}
                style={{
                  height: 40,
                  paddingHorizontal: 14,
                  borderRadius: 6,
                  backgroundColor: '#238636',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Send size={14} color="#ffffff" aria-hidden="true" />
                <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '700' }}>Enviar</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
        ) : null}
      </View>
    </View>
  );
}
