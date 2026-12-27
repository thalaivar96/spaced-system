import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FIRESTORE_BASE_URL,
  PBKDF2_ITERATIONS,
  SESSION_STORAGE_KEY,
  bytesToHex,
  decodeAccountDocument,
  derivePasswordHashHex,
  encodeAccountFields,
  generateSaltHex,
  hexToBytes,
  isValidPassword,
  isValidUsername,
  normalizeUsername,
  timingSafeEqualHex,
} from '@spaced/core';
import {
  APP_VERSION,
  HARD_RULES,
  SPACED_MOTTO,
  SPACED_STATUS_ORDER,
  SPACED_TOKENS,
  createDefaultStudioState,
  formatIndianDate,
  formatShortUsername,
  formatSpacedTimestamp,
  formatTime12Hour,
  getStatusMeta,
  parseAppRoute,
  resetStudioVisualDefaults,
  sanitizeUpperLabel,
  shouldSkipSplashFromSearch,
} from './spaced';

test('Periodic Table status scale covers all 7 SPACED codes', () => {
  assert.deepEqual(SPACED_STATUS_ORDER, ['H', 'He', 'Li', 'Be', 'B', 'C', 'Ne']);
  assert.equal(getStatusMeta('C').badge, '[ C ]');
  assert.equal(getStatusMeta('C').label, 'CORE');
  assert.equal(getStatusMeta('Ne').atomicNumber, 10);
  assert.equal(getStatusMeta('UNKNOWN').code, 'H');
});

test('India date/time formatting handles leap years, noon, midnight, and invalid input', () => {
  assert.equal(formatIndianDate(new Date(2026, 11, 26, 18, 14)), '26/12/2026');
  assert.equal(formatIndianDate(new Date(2024, 1, 29, 0, 5)), '29/02/2024');
  assert.equal(formatIndianDate('invalid'), '--/--/----');

  assert.equal(formatTime12Hour(new Date(2026, 11, 26, 0, 5)), '12:05 AM');
  assert.equal(formatTime12Hour(new Date(2026, 11, 26, 12, 0)), '12:00 PM');
  assert.equal(formatTime12Hour(new Date(2026, 11, 26, 17, 8)), '5:08 PM');
  assert.equal(formatSpacedTimestamp(new Date(2026, 11, 26, 17, 8)), '26/12/2026 · 5:08 PM');
});

test('Hash route parser and splash query helper handle aliases cleanly', () => {
  assert.equal(parseAppRoute(''), 'dashboard');
  assert.equal(parseAppRoute('#/'), 'dashboard');
  assert.equal(parseAppRoute('#/studio?tab=buttons'), 'studio');
  assert.equal(parseAppRoute('#/auth'), 'auth');
  assert.equal(parseAppRoute('#/signin'), 'auth');
  assert.equal(parseAppRoute('#/settings'), 'settings');
  assert.equal(parseAppRoute('#/about'), 'settings');
  assert.equal(parseAppRoute('#/nonexistent'), 'dashboard');
  assert.equal(shouldSkipSplashFromSearch('?autostart=1'), true);
  assert.equal(shouldSkipSplashFromSearch(''), false);
});

test('Studio pure state helpers reset visual props while keeping active category', () => {
  const dirty = {
    ...createDefaultStudioState(),
    category: 'inputs' as const,
    previewThemeOverride: 'light' as const,
    primaryLabel: 'SAVE',
  };
  const reset = resetStudioVisualDefaults(dirty);
  assert.equal(reset.category, 'inputs');
  assert.equal(reset.previewThemeOverride, 'sync');
  assert.equal(reset.primaryLabel, 'CONTINUE');
  assert.equal(sanitizeUpperLabel('  custom key ', 'FALLBACK'), 'CUSTOM KEY');
  assert.equal(sanitizeUpperLabel('   ', 'FALLBACK'), 'FALLBACK');
  assert.equal(formatShortUsername('thalaivar'), 'TH');
  assert.equal(formatShortUsername('  spaced_01 '), 'SP');
  assert.equal(formatShortUsername(''), 'ID');
});

test('Username, password, and Firestore REST payload encoding match @spaced/core spec', () => {
  assert.equal(APP_VERSION, 'v1.4.0');
  assert.equal(SESSION_STORAGE_KEY, 'spaced:session');
  assert.equal(
    FIRESTORE_BASE_URL,
    'https://firestore.googleapis.com/v1/projects/spaced-2027/databases/(default)/documents'
  );
  assert.equal(normalizeUsername('  SPACED_User '), 'spaced_user');
  assert.equal(isValidUsername('spaced_01'), true);
  assert.equal(isValidUsername('a-b'), true);
  assert.equal(isValidUsername('ab'), false);
  assert.equal(isValidUsername('user.name'), false);
  assert.equal(isValidPassword('12345'), false);
  assert.equal(isValidPassword('123456'), true);

  const encoded = encodeAccountFields({
    username: 'spaced_01',
    salt: 'a'.repeat(32),
    hash: 'b'.repeat(64),
    iterations: 100000,
    createdAt: '2026-12-26T10:00:00.000Z',
  });
  assert.equal(encoded.fields.iterations.integerValue, '100000');
  const decoded = decodeAccountDocument(encoded);
  assert.deepEqual(decoded, {
    username: 'spaced_01',
    salt: 'a'.repeat(32),
    hash: 'b'.repeat(64),
    iterations: 100000,
    createdAt: '2026-12-26T10:00:00.000Z',
  });
});

test('PBKDF2-HMAC-SHA256 hex round-trip and constant-time equality match spec', async () => {
  const sample = new Uint8Array([0x00, 0x0f, 0xa5, 0xff]);
  assert.equal(bytesToHex(sample), '000fa5ff');
  assert.deepEqual(hexToBytes('000fa5ff'), sample);
  assert.equal(hexToBytes('xyz'), null);

  const salt = generateSaltHex();
  assert.equal(salt.length, 32);

  const hashA = await derivePasswordHashHex('spaced-test-pw', salt, PBKDF2_ITERATIONS);
  const hashB = await derivePasswordHashHex('spaced-test-pw', salt, PBKDF2_ITERATIONS);
  const hashC = await derivePasswordHashHex('wrong-password', salt, PBKDF2_ITERATIONS);

  assert.equal(hashA.length, 64);
  assert.equal(timingSafeEqualHex(hashA, hashB), true);
  assert.equal(timingSafeEqualHex(hashA, hashC), false);
});

test('SPACED v1.4.0 tokens, motto, hard rules, and composed Firestore rules align', () => {
  assert.equal(SPACED_MOTTO, 'Is this ultra-lightweight?');
  assert.equal(SPACED_TOKENS.length, 15);
  assert.equal(
    HARD_RULES.some((r) => r.title === 'FIRESTORE-ONLY AUTH'),
    true
  );

  const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
  assert.equal(rules.includes('match /accounts/{username}'), true);
  assert.equal(rules.includes('match /system/{docId}'), true);
  assert.equal(rules.includes('allow update, delete: if false;'), true);
  assert.equal(rules.includes('allow list: if false;'), true);
});
