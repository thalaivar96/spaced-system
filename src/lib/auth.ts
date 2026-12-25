// Firebase Realtime Database REST authentication (zero firebase/auth, zero SDK, zero analytics).
import {
  PBKDF2_ITERATIONS,
  derivePasswordHashHex,
  generateSaltHex,
  timingSafeEqualHex,
} from './crypto';
import { isValidPassword, isValidUsername, normalizeUsername } from './validation';

export const RTDB_BASE_URL =
  'https://spaced-2027-default-rtdb.asia-southeast1.firebasedatabase.app';
export const SESSION_STORAGE_KEY = 'spaced:session';

const REQUEST_TIMEOUT_MS = 8000;

export interface SpacedSession {
  username: string;
  signedInAt: string;
}

export type AuthResult =
  | { ok: true; session: SpacedSession }
  | { ok: false; error: string };

export function readSession(storageKey: string = SESSION_STORAGE_KEY): SpacedSession | null {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SpacedSession> | null;
    if (
      !parsed ||
      typeof parsed.username !== 'string' ||
      !isValidUsername(normalizeUsername(parsed.username))
    ) {
      return null;
    }
    return {
      username: normalizeUsername(parsed.username),
      signedInAt:
        typeof parsed.signedInAt === 'string' ? parsed.signedInAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveSession(
  username: string,
  storageKey: string = SESSION_STORAGE_KEY
): SpacedSession {
  const normalized = normalizeUsername(username);
  const session: SpacedSession = {
    username: normalized,
    signedInAt: new Date().toISOString(),
  };
  try {
    globalThis.localStorage?.setItem(storageKey, JSON.stringify(session));
  } catch {
    // Ignore quota errors cleanly.
  }
  return session;
}

export function clearSession(storageKey: string = SESSION_STORAGE_KEY): void {
  try {
    globalThis.localStorage?.removeItem(storageKey);
  } catch {
    // Ignore storage errors cleanly.
  }
}

async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

function accountUrl(username: string, baseUrl: string = RTDB_BASE_URL): string {
  return `${baseUrl}/accounts/${encodeURIComponent(username)}.json`;
}

export async function signInWithRtdb(
  rawUsername: string,
  password: string,
  { baseUrl = RTDB_BASE_URL, storageKey = SESSION_STORAGE_KEY } = {}
): Promise<AuthResult> {
  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) {
    return { ok: false, error: 'Invalid username' };
  }
  if (!isValidPassword(password)) {
    return { ok: false, error: 'Password min 6 chars' };
  }

  let res: Response;
  try {
    res = await fetchWithTimeout(accountUrl(username, baseUrl), { method: 'GET' });
  } catch {
    return { ok: false, error: 'No connection' };
  }

  if (!res.ok) {
    return { ok: false, error: 'No connection' };
  }

  let record: { salt?: unknown; hash?: unknown; iterations?: unknown } | null;
  try {
    record = await res.json();
  } catch {
    return { ok: false, error: 'No connection' };
  }

  if (
    !record ||
    typeof record.salt !== 'string' ||
    typeof record.hash !== 'string' ||
    typeof record.iterations !== 'number' ||
    !Number.isInteger(record.iterations) ||
    record.iterations < PBKDF2_ITERATIONS ||
    record.iterations > 1000000
  ) {
    return { ok: false, error: 'Invalid credentials' };
  }

  let derivedHex: string;
  try {
    derivedHex = await derivePasswordHashHex(password, record.salt, record.iterations);
  } catch {
    return { ok: false, error: 'Invalid credentials' };
  }

  if (!timingSafeEqualHex(derivedHex, record.hash)) {
    return { ok: false, error: 'Invalid credentials' };
  }

  return { ok: true, session: saveSession(username, storageKey) };
}

export async function signUpWithRtdb(
  rawUsername: string,
  password: string,
  { baseUrl = RTDB_BASE_URL, storageKey = SESSION_STORAGE_KEY } = {}
): Promise<AuthResult> {
  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) {
    return { ok: false, error: 'Invalid username' };
  }
  if (!isValidPassword(password)) {
    return { ok: false, error: 'Password min 6 chars' };
  }

  let checkRes: Response;
  try {
    checkRes = await fetchWithTimeout(accountUrl(username, baseUrl), { method: 'GET' });
  } catch {
    return { ok: false, error: 'No connection' };
  }

  if (!checkRes.ok) {
    return { ok: false, error: 'No connection' };
  }

  let existing: unknown;
  try {
    existing = await checkRes.json();
  } catch {
    return { ok: false, error: 'No connection' };
  }

  if (existing !== null) {
    return { ok: false, error: 'Username taken' };
  }

  const salt = generateSaltHex();
  const hash = await derivePasswordHashHex(password, salt, PBKDF2_ITERATIONS);

  const payload = {
    username,
    salt,
    hash,
    iterations: PBKDF2_ITERATIONS,
    createdAt: new Date().toISOString(),
  };

  let putRes: Response;
  try {
    putRes = await fetchWithTimeout(accountUrl(username, baseUrl), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, error: 'No connection' };
  }

  if (putRes.status === 401 || putRes.status === 403) {
    return { ok: false, error: 'Username taken' };
  }
  if (!putRes.ok) {
    return { ok: false, error: 'No connection' };
  }

  return { ok: true, session: saveSession(username, storageKey) };
}
