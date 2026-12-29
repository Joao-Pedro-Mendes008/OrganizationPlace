import type { EncryptedChatFrame, SupportedLanguage } from '../types/domain.ts';

export interface IdentityKeyPairSerialized {
  publicKeyJwk: string;
  privateKeyJwk: string;
  fingerprint: string;
}

function getSubtle(): SubtleCrypto {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error('WebCrypto SubtleCrypto API is required for End-to-End Encryption');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

function base64ToBytes(b64: string): Uint8Array {
  if (typeof atob === 'function') {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export async function computePublicKeyFingerprint(publicKeyJwkStr: string): Promise<string> {
  const subtle = getSubtle();
  const parsed = JSON.parse(publicKeyJwkStr) as JsonWebKey;
  const canonical = JSON.stringify({ crv: parsed.crv, kty: parsed.kty, x: parsed.x, y: parsed.y });
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  const hex = Array.from(new Uint8Array(digest))
    .slice(0, 4)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export async function generateIdentityKeyPair(): Promise<IdentityKeyPairSerialized> {
  const subtle = getSubtle();
  const keyPair = await subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );

  const publicJwk = await subtle.exportKey('jwk', keyPair.publicKey);
  const privateJwk = await subtle.exportKey('jwk', keyPair.privateKey);
  const publicKeyJwk = JSON.stringify(publicJwk);
  const privateKeyJwk = JSON.stringify(privateJwk);
  const fingerprint = await computePublicKeyFingerprint(publicKeyJwk);

  return { publicKeyJwk, privateKeyJwk, fingerprint };
}

export async function deriveSharedRoomKey(
  myPrivateKeyJwk: string,
  peerPublicKeyJwk: string
): Promise<CryptoKey> {
  const subtle = getSubtle();
  const privateKey = await subtle.importKey(
    'jwk',
    JSON.parse(myPrivateKeyJwk) as JsonWebKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );
  const publicKey = await subtle.importKey(
    'jwk',
    JSON.parse(peerPublicKeyJwk) as JsonWebKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const sharedBits = await subtle.deriveBits(
    { name: 'ECDH', public: publicKey },
    privateKey,
    256
  );

  const hkdfBaseKey = await subtle.importKey('raw', sharedBits, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new TextEncoder().encode('OrganizationPlace-E2EE-Chat-v1'),
      info: new TextEncoder().encode('AES-256-GCM-Room-Session'),
    },
    hkdfBaseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptMessageE2ee(params: {
  roomKey: CryptoKey;
  roomId: string;
  senderId: string;
  senderName: string;
  keyFingerprint: string;
  plaintext: string;
  sourceLang: SupportedLanguage;
}): Promise<EncryptedChatFrame> {
  const subtle = getSubtle();
  const ivBytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(ivBytes);

  const aad = new TextEncoder().encode(`${params.roomId}:${params.senderId}:${params.sourceLang}`);
  const cipherBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv: ivBytes, additionalData: aad, tagLength: 128 },
    params.roomKey,
    new TextEncoder().encode(params.plaintext)
  );

  const randSuffix = Math.random().toString(36).slice(2, 9);
  return {
    messageId: `msg_${Date.now()}_${randSuffix}`,
    roomId: params.roomId,
    senderId: params.senderId,
    senderName: params.senderName,
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
    iv: bytesToBase64(ivBytes),
    keyFingerprint: params.keyFingerprint,
    sourceLang: params.sourceLang,
    sentAt: new Date().toISOString(),
  };
}

export async function decryptMessageE2ee(
  roomKey: CryptoKey,
  frame: EncryptedChatFrame
): Promise<string> {
  const subtle = getSubtle();
  const ivBytes = base64ToBytes(frame.iv);
  const cipherBytes = base64ToBytes(frame.ciphertext);
  const aad = new TextEncoder().encode(`${frame.roomId}:${frame.senderId}:${frame.sourceLang}`);

  const plainBuffer = await subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: ivBytes as BufferSource,
      additionalData: aad,
      tagLength: 128,
    },
    roomKey,
    cipherBytes as BufferSource
  );
  return new TextDecoder().decode(plainBuffer);
}
