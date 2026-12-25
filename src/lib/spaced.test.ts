import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIndianDate,
  formatTime12Hour,
  formatHistoryTimestamp,
  getStatusMeta,
  parseHashRoute,
  SPACED_MOTTO,
  SPACED_TOKENS,
  SPACED_STATUS_ORDER,
} from './spaced';
import { normalizeUsername, isValidUsername, isValidPassword } from './validation';
import {
  bytesToHex,
  hexToBytes,
  generateSaltHex,
  derivePasswordHashHex,
  timingSafeEqualHex,
  PBKDF2_ITERATIONS,
} from './crypto';

test('Periodic Table status scale covers all 7 SPACED codes', () => {
  assert.deepEqual(SPACED_STATUS_ORDER, ['H', 'He', 'Li', 'Be', 'B', 'C', 'Ne']);
  assert.equal(getStatusMeta('C').badge, '[ C ]');
  assert.equal(getStatusMeta('C').label, 'CORE');
  assert.equal(getStatusMeta('Ne').atomicNumber, 10);
  assert.equal(getStatusMeta('UNKNOWN').code, 'H');
});

test('India date/time formatting handles leap years, noon, midnight, and invalid input', () => {
  assert.equal(formatIndianDate(new Date(2026, 11, 25, 18, 14)), '25/12/2026');
  assert.equal(formatIndianDate(new Date(2024, 1, 29, 0, 5)), '29/02/2024');
  assert.equal(formatIndianDate('invalid'), '--/--/----');

  assert.equal(formatTime12Hour(new Date(2026, 11, 25, 0, 5)), '12:05 AM');
  assert.equal(formatTime12Hour(new Date(2026, 11, 25, 12, 0)), '12:00 PM');
  assert.equal(formatTime12Hour(new Date(2026, 11, 25, 17, 8)), '5:08 PM');
  assert.equal(formatHistoryTimestamp(new Date(2026, 11, 25, 17, 8)), '25/12/2026 · 5:08 PM');
});

test('Hash route parser safely handles empty, query strings, and aliases', () => {
  assert.equal(parseHashRoute(''), 'dashboard');
  assert.equal(parseHashRoute('#/'), 'dashboard');
  assert.equal(parseHashRoute('#/studio?tab=buttons'), 'studio');
  assert.equal(parseHashRoute('#/auth'), 'auth');
  assert.equal(parseHashRoute('#/signin'), 'auth');
  assert.equal(parseHashRoute('#/settings'), 'settings');
  assert.equal(parseHashRoute('#/about'), 'settings');
  assert.equal(parseHashRoute('#/nonexistent'), 'dashboard');
});

test('Username and password validation enforce RTDB constraints', () => {
  assert.equal(normalizeUsername('  SPACED_User '), 'spaced_user');
  assert.equal(isValidUsername('spaced_01'), true);
  assert.equal(isValidUsername('a-b'), true);
  assert.equal(isValidUsername('ab'), false);
  assert.equal(isValidUsername('user.name'), false); // RTDB forbids '.'
  assert.equal(isValidUsername('UPPER'), false); // must normalize first
  assert.equal(isValidPassword('12345'), false);
  assert.equal(isValidPassword('123456'), true);
});

test('PBKDF2-HMAC-SHA256 hex round-trip and constant-time equality match spec', async () => {
  const sample = new Uint8Array([0x00, 0x0f, 0xa5, 0xff]);
  assert.equal(bytesToHex(sample), '000fa5ff');
  assert.deepEqual(hexToBytes('000fa5ff'), sample);
  assert.equal(hexToBytes('xyz'), null);

  const salt = generateSaltHex();
  assert.equal(salt.length, 32); // 16 bytes hex

  const hashA = await derivePasswordHashHex('spaced-test-pw', salt, PBKDF2_ITERATIONS);
  const hashB = await derivePasswordHashHex('spaced-test-pw', salt, PBKDF2_ITERATIONS);
  const hashC = await derivePasswordHashHex('wrong-password', salt, PBKDF2_ITERATIONS);

  assert.equal(hashA.length, 64); // 32 bytes hex
  assert.equal(timingSafeEqualHex(hashA, hashB), true);
  assert.equal(timingSafeEqualHex(hashA, hashC), false);
});

test('SPACED tokens and motto define pure monochrome dark/light polarity', () => {
  assert.equal(SPACED_MOTTO, 'Is this ultra-lightweight?');
  assert.equal(SPACED_TOKENS.length, 15);
  const bgBase = SPACED_TOKENS.find((t) => t.cssVar === '--bg-base');
  const textPrimary = SPACED_TOKENS.find((t) => t.cssVar === '--text-primary');
  assert.equal(bgBase?.dark, '#0E0E0E');
  assert.equal(bgBase?.light, '#F4F4F4');
  assert.equal(textPrimary?.dark, '#EAEAEA');
  assert.equal(textPrimary?.light, '#141414');
});
