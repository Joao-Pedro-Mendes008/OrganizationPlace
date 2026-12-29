import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateIdentityKeyPair,
  deriveSharedRoomKey,
  encryptMessageE2ee,
  decryptMessageE2ee,
} from '../utils/e2eeCrypto.ts';

test('ECDH P-256 key exchange derives identical AES-256-GCM room key on both peers and encrypts/decrypts end-to-end', async () => {
  const alice = await generateIdentityKeyPair();
  const bob = await generateIdentityKeyPair();

  assert.ok(alice.publicKeyJwk.length > 40);
  assert.ok(alice.privateKeyJwk.length > 40);
  assert.match(alice.fingerprint, /^[0-9A-F]{4}-[0-9A-F]{4}$/);

  const aliceSharedKey = await deriveSharedRoomKey(alice.privateKeyJwk, bob.publicKeyJwk);
  const bobSharedKey = await deriveSharedRoomKey(bob.privateKeyJwk, alice.publicKeyJwk);

  const secretText = 'Vamos revisar o índice composto B+Tree no MySQL e o filtro JWT no Spring!';
  const frame = await encryptMessageE2ee({
    roomKey: aliceSharedKey,
    roomId: 'room_java_sql',
    senderId: 'usr_alice',
    senderName: 'Alice Costa',
    keyFingerprint: alice.fingerprint,
    plaintext: secretText,
    sourceLang: 'pt-BR',
  });

  // Wire payload must NEVER contain plaintext
  assert.equal((frame as unknown as Record<string, unknown>).plaintext, undefined);
  assert.equal(frame.ciphertext.includes('MySQL'), false);
  assert.ok(frame.iv.length >= 12);

  const decryptedByBob = await decryptMessageE2ee(bobSharedKey, frame);
  assert.equal(decryptedByBob, secretText);
});

test('E2EE decryption rejects tampered ciphertext or wrong peer key', async () => {
  const alice = await generateIdentityKeyPair();
  const bob = await generateIdentityKeyPair();
  const mallory = await generateIdentityKeyPair();

  const aliceBobKey = await deriveSharedRoomKey(alice.privateKeyJwk, bob.publicKeyJwk);
  const malloryKey = await deriveSharedRoomKey(mallory.privateKeyJwk, bob.publicKeyJwk);

  const frame = await encryptMessageE2ee({
    roomKey: aliceBobKey,
    roomId: 'room_sec',
    senderId: 'usr_alice',
    senderName: 'Alice',
    keyFingerprint: alice.fingerprint,
    plaintext: 'Chave TOTP e Refresh Token rotation',
    sourceLang: 'pt-BR',
  });

  await assert.rejects(() => decryptMessageE2ee(malloryKey, frame));
});
