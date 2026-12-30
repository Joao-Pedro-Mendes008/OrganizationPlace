const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecretClient(): string {
  const random = new Uint8Array(20);
  globalThis.crypto.getRandomValues(random);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < random.length; i++) {
    value = (value << 8) | random[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(secret: string): Uint8Array {
  const clean = secret.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  const bytes: number[] = [];
  let buffer = 0;
  let bitsLeft = 0;
  for (let i = 0; i < clean.length; i++) {
    const val = BASE32.indexOf(clean[i]);
    if (val < 0) continue;
    buffer = (buffer << 5) | val;
    bitsLeft += 5;
    if (bitsLeft >= 8) {
      bytes.push((buffer >>> (bitsLeft - 8)) & 0xff);
      bitsLeft -= 8;
    }
  }
  return new Uint8Array(bytes);
}

export async function computeTotpCodeClient(
  secret: string,
  epochSeconds = Math.floor(Date.now() / 1000)
): Promise<string> {
  const counter = Math.floor(epochSeconds / 30);
  const counterBytes = new Uint8Array(8);
  let tmp = counter;
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = tmp & 0xff;
    tmp = Math.floor(tmp / 256);
  }

  const keyBytes = decodeBase32(secret);
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'raw',
    keyBytes as BufferSource,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(
    await globalThis.crypto.subtle.sign('HMAC', cryptoKey, counterBytes as BufferSource)
  );
  const offset = sig[sig.length - 1] & 0x0f;
  const binary =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export async function verifyTotpClient(secret: string, code: string): Promise<boolean> {
  const clean = code.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  const now = Math.floor(Date.now() / 1000);
  for (const drift of [-30, 0, 30]) {
    const candidate = await computeTotpCodeClient(secret, now + drift);
    if (candidate === clean) return true;
  }
  return false;
}

/**
 * Keyed HMAC-SHA256 blind index scoped to user UID domain salt so PII (like 8-11 digit phone numbers)
 * cannot be reversed via global unsalted SHA-256 rainbow tables.
 */
export async function hmacPiiClient(uidSalt: string, value: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = enc.encode(`OrganizationPlace-PII-BlindIndex-v1:${uidSalt}`);
  const hmacKey = await globalThis.crypto.subtle.importKey(
    'raw',
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await globalThis.crypto.subtle.sign(
    'HMAC',
    hmacKey,
    enc.encode(value.trim().toLowerCase())
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveVaultKey(uidSalt: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(`OrgPlace-2FA-DeviceVault:${uidSalt}`),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(`vault-salt:${uidSalt}`),
      iterations: 25_000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptLocal2faVault(uidSalt: string, jsonPayload: string): Promise<string> {
  const key = await deriveVaultKey(uidSalt);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const cipher = new Uint8Array(
    await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(jsonPayload)
    )
  );
  const combined = new Uint8Array(iv.length + cipher.length);
  combined.set(iv, 0);
  combined.set(cipher, iv.length);
  let binary = '';
  for (let i = 0; i < combined.length; i++) binary += String.fromCharCode(combined[i]);
  return typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(combined).toString('base64');
}

export async function decryptLocal2faVault(uidSalt: string, encoded: string): Promise<string | null> {
  try {
    const key = await deriveVaultKey(uidSalt);
    const bytes =
      typeof atob === 'function'
        ? Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))
        : new Uint8Array(Buffer.from(encoded, 'base64'));
    const iv = bytes.slice(0, 12);
    const cipher = bytes.slice(12);
    const plain = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}
