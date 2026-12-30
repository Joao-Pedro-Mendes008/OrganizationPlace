import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from 'firebase/firestore';
import {
  ChatKeyChangedError, subscribeRoomMessages, normalizeInvite, publishInvite, acceptInviteViaFirestore, subscribeUserRooms, publishEncryptedFrameToFirestore,
} from '../services/firestoreChat.ts';
import { generateIdentityKeyPair, deriveSharedRoomKey, encryptMessageE2ee, decryptMessageE2ee } from '../utils/e2eeCrypto.ts';
import type { ChatRoom, EncryptedChatFrame, UserProfile } from '../types/domain.ts';

test('normaliza códigos copiados e rejeita entradas inválidas', () => {
  assert.equal(normalizeInvite(' org-abc123 '), 'ORG-ABC123');
  assert.equal(normalizeInvite('abc123'), 'ORG-ABC123');
  assert.throws(() => normalizeInvite('ORG-abc/123'));
});

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
test('convite abre uma única sala e entrega a mensagem só aos participantes', {
  skip: !emulator, timeout: 25000,
}, async t => {
  assert.match(emulator!, /^(127\.0\.0\.1|localhost):\d+$/);
  const [host, port] = emulator!.split(':');
  async function participant(fullName: string) {
    const userId = crypto.randomUUID();
    const app = initializeApp({ projectId: 'demo-organizationplace' }, userId);
    t.after(() => deleteApp(app));
    const db = getFirestore(app);
    connectFirestoreEmulator(db, host, Number(port), { mockUserToken: { sub: userId } });
    const keys = await generateIdentityKeyPair();
    const profile: UserProfile = {
      userId, fullName, email: '', phoneMasked: '', twoFactorEnabled: false, authProvider: 'local',
      inviteCode: normalizeInvite(userId.slice(0, 6)), preferredLang: 'pt-BR',
      publicKeyJwk: keys.publicKeyJwk, keyFingerprint: keys.fingerprint,
    };
    return { db, userId, keys, profile };
  }
  const a = await participant('Ana');
  const b = await participant('Bia');
  const outsider = await participant('Caio');
  const code = await publishInvite(a.db, a.userId, a.profile);
  assert.equal(await publishInvite(a.db, a.userId, a.profile), code);
  await assert.rejects(acceptInviteViaFirestore(a.db, a.userId, a.profile, code), /próprio convite/);
  const incoming = new Promise<ChatRoom>((resolve, reject) => {
    const stop = subscribeUserRooms(a.db, a.userId, rooms => {
      if (rooms.length) { stop(); resolve(rooms[0]); }
    }, reject);
  });
  const accept = () => acceptInviteViaFirestore(b.db, b.userId, b.profile, code);
  const room = await accept();
  assert.ok(room);
  const other = await incoming;
  assert.equal(other.roomId, room.roomId);
  const plaintext = 'Olá, Ana!';
  const frame = await encryptMessageE2ee({
    roomKey: await deriveSharedRoomKey(b.keys.privateKeyJwk, room.peerPublicKeyJwk),
    roomId: room.roomId, senderId: b.userId, senderName: b.profile.fullName,
    keyFingerprint: b.keys.fingerprint, plaintext, sourceLang: 'pt-BR',
  });
  const originalKeys = { own: b.keys.publicKeyJwk, peer: a.keys.publicKeyJwk, peerUid: a.userId };
  function listen(db: typeof a.db, roomId: string, id: string) {
    return new Promise<EncryptedChatFrame>((resolve, reject) => {
      const stop = subscribeRoomMessages(db, roomId, message => {
        if (message.messageId === id) {
          stop();
          resolve(message);
        }
      }, reject);
      t.after(stop);
    });
  }
  const first = listen(a.db, room.roomId, frame.messageId);
  await publishEncryptedFrameToFirestore(b.db, b.userId, frame, originalKeys);
  assert.equal((await accept())?.roomId, room.roomId);
  const path = 'rooms/' + room.roomId + '/messages/' + frame.messageId;
  const stored = (await getDoc(doc(a.db, path))).data();
  assert.ok(stored && !('plaintext' in stored));
  const key = await deriveSharedRoomKey(a.keys.privateKeyJwk, other.peerPublicKeyJwk);
  assert.equal(await decryptMessageE2ee(key, stored as EncryptedChatFrame), plaintext);
  assert.equal(await decryptMessageE2ee(key, await first), plaintext);

  // Ana returns on a new browser. The existing conversation must work without another invitation.
  const next = await generateIdentityKeyPair();
  const updated = new Promise<ChatRoom>((resolve, reject) => {
    const stop = subscribeUserRooms(b.db, b.userId, rooms => {
      const current = rooms.find(r => r.peerPublicKeyJwk === next.publicKeyJwk);
      if (current) { stop(); resolve(current); }
    }, reject);
    t.after(stop);
  });
  await publishInvite(a.db, a.userId, {
    ...a.profile, publicKeyJwk: next.publicKeyJwk, keyFingerprint: next.fingerprint,
  });
  const refreshed = await updated;
  assert.equal(refreshed.roomId, room.roomId);
  assert.equal(refreshed.ownPublicKeyJwk, b.keys.publicKeyJwk);
  const stale = { ...frame, messageId: 'msg_stale' };
  await assert.rejects(publishEncryptedFrameToFirestore(b.db, b.userId, stale, originalKeys), ChatKeyChangedError);
  assert.equal((await getDoc(doc(b.db, 'rooms', room.roomId, 'messages', stale.messageId))).exists(), false);

  const newKeyA = await deriveSharedRoomKey(next.privateKeyJwk, b.keys.publicKeyJwk);
  const newKeyB = await deriveSharedRoomKey(b.keys.privateKeyJwk, refreshed.peerPublicKeyJwk);
  const message = await encryptMessageE2ee({
    ...frame, roomKey: newKeyB, plaintext: 'Já voltou?',
  });
  const received = listen(a.db, room.roomId, message.messageId);
  await publishEncryptedFrameToFirestore(b.db, b.userId, message, { ...originalKeys, peer: next.publicKeyJwk });
  assert.equal(await decryptMessageE2ee(newKeyA, await received), 'Já voltou?');
  const reply = await encryptMessageE2ee({
    ...frame, senderId: a.userId, senderName: a.profile.fullName, keyFingerprint: next.fingerprint,
    roomKey: newKeyA, plaintext: 'Sim!',
  });
  const response = listen(b.db, room.roomId, reply.messageId);
  await publishEncryptedFrameToFirestore(a.db, a.userId, reply, {
    own: next.publicKeyJwk, peer: b.keys.publicKeyJwk, peerUid: b.userId,
  });
  assert.equal(await decryptMessageE2ee(newKeyB, await response), 'Sim!');
  await assert.rejects(getDoc(doc(outsider.db, path)), { code: 'permission-denied' });
});
