import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from 'firebase/firestore';
import {
  normalizeInvite, publishInvite, acceptInviteViaFirestore, subscribeUserRooms, publishEncryptedFrameToFirestore,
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
  await publishEncryptedFrameToFirestore(b.db, b.userId, frame);
  assert.equal((await accept())?.roomId, room.roomId);
  const path = 'rooms/' + room.roomId + '/messages/' + frame.messageId;
  const stored = (await getDoc(doc(a.db, path))).data();
  assert.ok(stored && !('plaintext' in stored));
  const key = await deriveSharedRoomKey(a.keys.privateKeyJwk, other.peerPublicKeyJwk);
  assert.equal(await decryptMessageE2ee(key, stored as EncryptedChatFrame), plaintext);
  await assert.rejects(getDoc(doc(outsider.db, path)), { code: 'permission-denied' });
});
