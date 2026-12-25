// Web Crypto PBKDF2-HMAC-SHA256 helper (cross-platform identical to Android spec).
// 100000 iterations, 16-byte random salt, 32-byte (256-bit) lowercase hex digest.

export const PBKDF2_ITERATIONS = 100000;
export const SALT_BYTES = 16;
export const HASH_BITS = 256;

const encoder = new TextEncoder();

export function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function hexToBytes(hex: string): Uint8Array | null {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0) {
    return null;
  }
  if (!/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateSaltHex(length: number = SALT_BYTES): string {
  const salt = new Uint8Array(length);
  globalThis.crypto.getRandomValues(salt);
  return bytesToHex(salt);
}

export async function derivePasswordHashHex(
  password: string,
  saltHex: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<string> {
  const saltBytes = hexToBytes(saltHex);
  if (!saltBytes) {
    throw new Error('Invalid salt encoding');
  }

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBuffer = new Uint8Array(saltBytes).buffer as ArrayBuffer;
  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: saltBuffer,
      iterations,
    },
    keyMaterial,
    HASH_BITS
  );

  return bytesToHex(new Uint8Array(bits));
}

export function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  const a = hexToBytes(aHex);
  const b = hexToBytes(bHex);
  if (!a || !b || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}
