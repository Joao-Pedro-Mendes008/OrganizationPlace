import { useIdentity } from '../context/useIdentity';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import {
  Check,
  Copy,
  Globe,
  Lock,
  Send,
  UserPlus,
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
  ChatKeyChangedError, InviteError, normalizeInvite, subscribeRoomMessages, subscribeUserRooms,
  publishEncryptedFrameToFirestore,
} from '../services/firestoreChat';
import { firestoreDb } from '../config/firebase';
import { callSpringApi } from '../services/apiClient';
import { E2eeChatSocket } from '../services/chatSocket';

interface DecryptedChatMessage {
  frame: EncryptedChatFrame;
  decryptedPlaintext: string;
  translatedText?: string;
  showOriginal: boolean;
}

function Contact({ room }: { room: ChatRoom }) {
  const { palette } = useThemeAndA11y();
  const { tag, avatar } = useIdentity(room.peerUid);
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
    {avatar && <img src={avatar} alt="" width="28" height="28" style={{ borderRadius: '50%' }} />}
    <Text numberOfLines={1} style={{ flex: 1, color: palette.text, fontSize: 13, fontWeight: '600' }}>
      {tag ? '@' + tag : room.roomId.startsWith('sandbox_') ? 'Sarah · Demonstração' : room.peerName}
    </Text>
  </View>;
}

export function E2eeChatView({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { palette } = useThemeAndA11y();
  const { user, firebaseUid, identityKeys, identity, chatInviteCode: myInviteCode } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [accepting, setAccepting] = useState(false);
  const listRef = useRef<FlatList<DecryptedChatMessage>>(null);
  const scrollFrame = useRef<number | null>(null);
  const contentHeight = useRef(0);
  const followMessages = useCallback(() => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      // The browser clamps the measured content height to the last visible offset.
      listRef.current?.scrollToOffset({ offset: contentHeight.current, animated: false });
    });
  }, []);
  useEffect(() => () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
  }, []);
  const [unreadable, setUnreadable] = useState<string | null>(null);
  const [listenError, setListenError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [sendError, setSendError] = useState<string | null>(null);
  const [inviteInput, setInviteInput] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(true);

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, DecryptedChatMessage[]>>({});
  const [draftText, setDraftText] = useState('');

  const roomKeysCache = useRef<Map<string, CryptoKey>>(new Map());
  const sandboxPeerKeys = useRef<IdentityKeyPairSerialized | null>(null);
  const transportRef = useRef<E2eeChatSocket | null>(null);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.roomId === activeRoomId) || rooms[0] || null,
    [rooms, activeRoomId]
  );

  const deviceChanged = !!(firebaseUid && activeRoom && !activeRoom.roomId.startsWith('sandbox_') &&
    activeRoom.ownPublicKeyJwk !== identityKeys?.publicKeyJwk);
  const targetLang: SupportedLanguage = user?.preferredLang || 'pt-BR';

  const getOrDeriveKey = useCallback(
    async (room: ChatRoom): Promise<CryptoKey | null> => {
      const cacheId = JSON.stringify([room.roomId, identityKeys?.fingerprint, room.peerPublicKeyJwk]);
      const cached = roomKeysCache.current.get(cacheId);
      if (cached) return cached;
      if (!identityKeys?.privateKeyJwk || !room.peerPublicKeyJwk) return null;
      const derived = await deriveSharedRoomKey(identityKeys.privateKeyJwk, room.peerPublicKeyJwk);
      roomKeysCache.current.set(cacheId, derived);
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
                showOriginal: false,
              },
            ].sort((a, b) => a.frame.sentAt.localeCompare(b.frame.sentAt)),
          };
        });
        // Display the authenticated original even if the translation is slow or unavailable.
        if (autoTranslate && frame.sourceLang !== targetLang) {
          void translatePostDecryption(plain, frame.sourceLang, targetLang).then(result => {
            if (!result.wasTranslated) return;
            setMessagesByRoom(prev => ({
              ...prev,
              [frame.roomId]: (prev[frame.roomId] || []).map(item =>
                item.frame.messageId === frame.messageId ? { ...item, translatedText: result.translatedText } : item),
            }));
          }).catch(() => {});
        }
      } catch {
        setUnreadable(frame.roomId);
      }
    },
    [rooms, getOrDeriveKey, autoTranslate, targetLang]
  );

  useEffect(() => {
    if (firebaseUid) return;
    const transport = new E2eeChatSocket(frame => { void processIncomingEncryptedFrame(frame); });
    transportRef.current = transport;
    transport.connectWebSocket();
    return () => {
      transportRef.current = null;
      transport.disconnect();
    };
  }, [firebaseUid, processIncomingEncryptedFrame]);

  useEffect(() => {
    setListenError(false);
    setUnreadable(null);
    if (!firebaseUid || !identityKeys || !activeRoom || deviceChanged || activeRoom.roomId.startsWith('sandbox_')) return;
    const seen = new Set<string>();
    return subscribeRoomMessages(firestoreDb, activeRoom.roomId, frame => {
      if (seen.has(frame.messageId)) return;
      seen.add(frame.messageId);
      void processIncomingEncryptedFrame(frame, activeRoom);
    }, () => setListenError(true));
  }, [firebaseUid, identityKeys, activeRoom, deviceChanged, processIncomingEncryptedFrame, retry]);

  useEffect(() => {
    if (!firebaseUid || firebaseUid !== user?.userId) return;
    return subscribeUserRooms(firestoreDb, firebaseUid, loaded => {
      setRooms(prev => [...prev.filter(room => room.roomId.startsWith('sandbox_')), ...loaded]);
      setActiveRoomId(current => current ?? loaded[0]?.roomId ?? null);
    }, () => setStatusNotice('Não foi possível carregar suas conversas. Recarregue a página.'));
  }, [firebaseUid, user?.userId]);

  // Create interactive E2EE International Peer room for instant verification & study demo
  const startInternationalDemoPeer = async () => {
    if (!identityKeys) return;
    const peerKeys = await generateIdentityKeyPair();
    sandboxPeerKeys.current = peerKeys;

    const demoRoom: ChatRoom = {
      roomId: 'sandbox_intl_peer_en',
      name: 'Sarah Jenkins',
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
      `Conversa de demonstração com Sarah. As respostas são simuladas.`
    );
  };

  const handleAcceptInvite = async () => {
    if (!inviteInput.trim() || accepting) return;
    setAccepting(true);
    setStatusNotice(null);
    try {
      const code = normalizeInvite(inviteInput);
      if (code === 'ORG-UK2026') {
        await startInternationalDemoPeer();
        setInviteInput('');
        return;
      }
      if (!user) throw new InviteError('Entre para usar um convite ou teste a conversa em inglês.');
      let connectedRoom: ChatRoom | null = null;
      if (firebaseUid) {
        if (firebaseUid !== user.userId || !identityKeys) throw new InviteError('Aguarde a preparação do chat.');
        connectedRoom = await acceptInviteViaFirestore(firestoreDb, firebaseUid, {
          ...user, publicKeyJwk: identityKeys.publicKeyJwk,
        }, code);
      } else {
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
        }
      }

      if (!connectedRoom) {
        setStatusNotice(`Convite "${code}" não encontrado. Verifique o código ORG-XXXXXX do seu colega.`);
        return;
      }

      setRooms((prev) => [connectedRoom!, ...prev.filter((r) => r.roomId !== connectedRoom!.roomId)]);
      setActiveRoomId(connectedRoom.roomId);
      setMobileShowThread(true);
      setInviteInput('');
      setStatusNotice(`Conversa iniciada com ${connectedRoom.peerName}.`);
    } catch (err: unknown) {
      setStatusNotice(err instanceof InviteError ? err.message : 'Não foi possível aceitar o convite. Confira sua conexão e tente novamente.');
    } finally {
      setAccepting(false);
    }
  };

  const handleSendEncryptedMessage = async () => {
    if (!draftText.trim() || !activeRoom || !identityKeys || deviceChanged) return;
    const textToSend = draftText.trim();
    setDraftText('');

    setSendError(null);
    try {
      const key = await getOrDeriveKey(activeRoom);
      if (!key) throw new Error('Missing key');

      const myId = firebaseUid || user?.userId || 'usr_local_dev';
      const myName = identity.tag && !identity.local ? '@' + identity.tag : user?.fullName || 'Você';

      const encryptedFrame = await encryptMessageE2ee({
        roomKey: key,
        roomId: activeRoom.roomId,
        senderId: myId,
        senderName: myName,
        keyFingerprint: identityKeys.fingerprint,
        plaintext: textToSend,
        sourceLang: targetLang,
      });

      if (!activeRoom.roomId.startsWith('sandbox_')) {
        if (firebaseUid) {
          if (!activeRoom.peerUid) throw new Error('Missing participant');
          await publishEncryptedFrameToFirestore(firestoreDb, firebaseUid, encryptedFrame, {
            own: identityKeys.publicKeyJwk, peer: activeRoom.peerPublicKeyJwk, peerUid: activeRoom.peerUid,
          });
        } else if (!transportRef.current?.sendEncryptedOverSocket(encryptedFrame)) {
          throw new Error('Disconnected');
        }
      }
      await processIncomingEncryptedFrame(encryptedFrame, activeRoom);
    } catch (error) {
      setDraftText(current => current || textToSend);
      setSendError(error instanceof ChatKeyChangedError
        ? 'A conexão da conversa mudou. Confira o texto e envie novamente.'
        : 'Mensagem não enviada. Confira sua conexão e tente novamente.');
      return;
    }

    if (activeRoom.roomId.startsWith('sandbox_') && sandboxPeerKeys.current) {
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

  const toggleMessageOriginal = (messageId: string) => {
    if (!activeRoom) return;
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeRoom.roomId]: (prev[activeRoom.roomId] || []).map((m) =>
        m.frame.messageId === messageId ? { ...m, showOriginal: !m.showOriginal } : m
      ),
    }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg, padding: width < 640 ? 10 : 20 }}>
      <View
        style={{
          flex: 1,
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
        <ScrollView
          contentContainerStyle={{ padding: width < 380 ? 10 : 14, gap: 12 }}
          style={{
            flexGrow: isWide ? 0 : 1,
            width: isWide ? 320 : '100%',
            flex: isWide ? undefined : 1,
            borderRightWidth: isWide ? 1 : 0,
            borderColor: palette.border,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Lock size={16} color={palette.success} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600' }}>
                Conversas
              </Text>
            </View>
          </View>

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
            {myInviteCode ? (
              <>
                <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
                  Seu código de convite
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600', }}>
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
              </>
            ) : user ? (
              <Text style={{ color: palette.muted, fontSize: 14 }}>Aguardando conexão para compartilhar o convite.</Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={onOpenAuth}>
                <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600', marginTop: 2 }}>
                  Entre para compartilhar seu convite
                </Text>
              </Pressable>
            )}
          </View>

          {/* Add Peer by Invite Code */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TextInput
              value={inviteInput}
              onSubmitEditing={handleAcceptInvite}
              onChangeText={setInviteInput}
              placeholder="Código ORG-XXXXXX"
              placeholderTextColor={palette.muted}
              accessibilityLabel="Inserir código de convite de colega"
              style={{
                flex: 1, minWidth: 0,
                height: isWide ? 36 : 44,
                paddingHorizontal: 10,
                borderRadius: 6,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.border,
                color: palette.text,
                fontSize: 12.5,
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adicionar colega por convite"
              disabled={accepting}
              onPress={handleAcceptInvite}
              style={{
                paddingHorizontal: 12,
                height: isWide ? 36 : 44,
                borderRadius: 6,
                backgroundColor: '#23634e',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 5,
              }}
            >
              <UserPlus size={20} color="#ffffff" aria-hidden="true" />
              {width >= 420 && <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '600' }}>Conectar</Text>}
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={startInternationalDemoPeer}
            style={{
              minHeight: 44,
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
              Testar conversa em inglês
            </Text>
          </Pressable>

          {statusNotice ? (
            <Text style={{ color: palette.success, fontSize: 13, lineHeight: 19 }}>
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
                  <Contact room={room} />
                  <Text style={{ color: palette.muted, fontSize: 11, marginTop: 2 }}>
                    Idioma: {room.peerLang}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        ) : null}

        {/* Right Chat Conversation Area */}
        {isWide || mobileShowThread ? (
        <View style={{ flex: 1, minWidth: 0, minHeight: 0, justifyContent: 'space-between' }}>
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 145 }}>
              {!isWide ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setMobileShowThread(false)}
                  style={{
                    paddingHorizontal: 8,
                    minHeight: 44, justifyContent: 'center',
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.border,
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>← Voltar</Text>
                </Pressable>
              ) : null}
              <View style={{ flex: 1 }}>
                {activeRoom ? <Contact room={activeRoom} /> :
                  <Text style={{ color: palette.text }}>Nenhuma sala selecionada</Text>}
                <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 11.5 }}>
                  {activeRoom?.roomId.startsWith('sandbox_') ? 'Demonstração' : 'Criptografia de ponta a ponta'}
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="switch"
              accessibilityLabel="Tradução automática"
              accessibilityState={{ checked: autoTranslate }}
              onPress={() => setAutoTranslate((v) => !v)}
              style={{
                paddingHorizontal: 10,
                minHeight: 44, minWidth: 44, justifyContent: 'center',
                borderRadius: 6,
                backgroundColor: autoTranslate ? palette.elevated : palette.bg,
                borderWidth: 1,
                borderColor: autoTranslate ? palette.accent : palette.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Globe size={18} color={autoTranslate ? palette.accent : palette.muted} aria-hidden="true" />
              {width >= 480 && <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>
                {autoTranslate ? 'Tradução ativa' : 'Traduzir'}
              </Text>}
            </Pressable>
          </View>

          {/* Messages Virtualized FlatList (Optimized for weak/older devices) */}
          {!activeRoom ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
              <Lock size={32} color={palette.muted} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600', textAlign: 'center' }}>
                Escolha uma conversa ou use um código de convite.
              </Text>
            </View>
          ) : (
            <FlatList
              key={activeRoom.roomId}
              ref={listRef}
              style={{ flex: 1, minHeight: 0 }}
              onLayout={followMessages}
              onContentSizeChange={(_, height) => {
                contentHeight.current = height;
                followMessages();
              }}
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
                      borderBottomRightRadius: isMine ? 2 : 12,
                      borderBottomLeftRadius: isMine ? 12 : 2,
                      borderWidth: 1,
                      borderColor: isMine ? palette.elevated : palette.border,
                      gap: 6,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600' }}>
                        {item.frame.senderName}
                      </Text>
                    </View>

                    <Text
                      style={{ color: palette.text, fontSize: 15, lineHeight: 23 }}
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
                              : `Ver original (${item.frame.sourceLang})`}
                          </Text>
                        </Pressable>
                      ) : null}

                    </View>

                  </View>
                );
              }}
            />
          )}

          {deviceChanged ? (
            <Text style={{ color: palette.text, padding: 8 }}>
              A conversa está vinculada a outro dispositivo. Recarregue a página para receber novas mensagens aqui.
            </Text>
          ) : listenError ? (
            <Pressable accessibilityRole="button" onPress={() => setRetry(n => n + 1)}>
              <Text style={{ color: palette.accent, padding: 8 }}>Recebimento interrompido. Tentar novamente</Text>
            </Pressable>
          ) : activeRoom && unreadable === activeRoom.roomId ? (
            <Text style={{ color: palette.muted, padding: 8 }}>Algumas mensagens não puderam ser lidas neste dispositivo. Peça o reenvio se necessário.</Text>
          ) : null}
          {sendError && <Text style={{ color: palette.text, padding: 8 }}>{sendError}</Text>}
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
                editable={!deviceChanged}
                value={draftText}
                onChangeText={setDraftText}
                onSubmitEditing={handleSendEncryptedMessage}
                placeholder={width < 420 ? "Mensagem…" : "Escreva uma mensagem…"}
                placeholderTextColor={palette.muted}
                accessibilityLabel="Mensagem criptografada de ponta a ponta"
                style={{
                  flex: 1, minWidth: 0,
                  minHeight: 44,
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
                disabled={deviceChanged}
                onPress={handleSendEncryptedMessage}
                style={{
                  height: 44,
                  paddingHorizontal: 14,
                  borderRadius: 6,
                  backgroundColor: '#23634e',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Send size={18} color="#ffffff" aria-hidden="true" />
                {width >= 440 && <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '600' }}>Enviar</Text>}
              </Pressable>
            </View>
          ) : null}
        </View>
        ) : null}
      </View>
    </View>
  );
}
