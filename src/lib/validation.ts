// Credential validation and platform shortcut helper for SPACED auth.

// Firebase Realtime Database paths forbid '.', so usernames allow a-z, 0-9, '_', and '-'.
const USERNAME_RE = /^[a-z0-9_-]{3,20}$/;

export function normalizeUsername(raw: unknown): string {
  return String(raw ?? '').trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_RE.test(username);
}

export function isValidPassword(password: unknown): boolean {
  return typeof password === 'string' && password.length >= 6;
}

export function isAppleDesktop(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = (nav.userAgentData?.platform || nav.platform || '').toLowerCase();
  return platform.includes('mac');
}
