// Core SPACED design system constants, theme manager, formatting helpers, and route parser.

export type ThemeMode = 'dark' | 'light';
export type AppRoute = 'dashboard' | 'studio' | 'auth' | 'settings';
export type StatusCode = 'H' | 'He' | 'Li' | 'Be' | 'B' | 'C' | 'Ne';

export const APP_VERSION = 'v1.3.0';
export const LAUNCH_DATE_DISPLAY = '25/12/2026';
export const SPACED_MOTTO = 'Is this ultra-lightweight?';
export const SOURCE_REPO_URL = 'https://github.com/spaced-system/spaced';
export const THEME_STORAGE_KEY = 'spaced:theme';
export const STUDIO_STATE_KEY = 'spaced:hub:studio';

export interface StatusMeta {
  code: StatusCode;
  atomicNumber: number;
  element: string;
  badge: string;
  label: string;
  description: string;
  criteria: string;
}

export const SPACED_STATUS_ORDER: readonly StatusCode[] = ['H', 'He', 'Li', 'Be', 'B', 'C', 'Ne'];

export const SPACED_STATUS: Readonly<Record<StatusCode, StatusMeta>> = Object.freeze({
  H: Object.freeze({
    code: 'H',
    atomicNumber: 1,
    element: 'Hydrogen',
    badge: '[ H ]',
    label: 'PROTOTYPE',
    description: 'Early AI build',
    criteria: 'Single core workflow working; rough edges expected.',
  }),
  He: Object.freeze({
    code: 'He',
    atomicNumber: 2,
    element: 'Helium',
    badge: '[ He ]',
    label: 'ALPHA',
    description: 'Lightweight testable build',
    criteria: 'Tokens aligned, RTDB auth wired, ready for solo smoke testing.',
  }),
  Li: Object.freeze({
    code: 'Li',
    atomicNumber: 3,
    element: 'Lithium',
    badge: '[ Li ]',
    label: 'BETA',
    description: 'Actively changing',
    criteria: 'Feature-complete utility; edge cases and UX copy actively refined.',
  }),
  Be: Object.freeze({
    code: 'Be',
    atomicNumber: 4,
    element: 'Beryllium',
    badge: '[ Be ]',
    label: 'RC',
    description: 'Release candidate / hardening',
    criteria: '360px audit, offline behavior, and PBKDF2 parity verified.',
  }),
  B: Object.freeze({
    code: 'B',
    atomicNumber: 5,
    element: 'Boron',
    badge: '[ B ]',
    label: 'STABLE',
    description: 'Reviewed for daily use',
    criteria: 'Passed the full solo review gate with zero dead controls.',
  }),
  C: Object.freeze({
    code: 'C',
    atomicNumber: 6,
    element: 'Carbon',
    badge: '[ C ]',
    label: 'CORE',
    description: 'Essential daily driver',
    criteria: 'Canonical SPACED reference tool maintained across Web and Android.',
  }),
  Ne: Object.freeze({
    code: 'Ne',
    atomicNumber: 10,
    element: 'Neon',
    badge: '[ Ne ]',
    label: 'ARCHIVED',
    description: 'Frozen complete',
    criteria: 'Complete and intentionally read-only; no further changes planned.',
  }),
});

export function getStatusMeta(code: string = 'H'): StatusMeta {
  if (code in SPACED_STATUS) {
    return SPACED_STATUS[code as StatusCode];
  }
  return SPACED_STATUS.H;
}

export interface TokenSpec {
  name: string;
  cssVar: string;
  dark: string;
  light: string;
  usage: string;
  category: 'surface' | 'border' | 'text' | 'action' | 'semantic';
}

export const SPACED_TOKENS: readonly TokenSpec[] = Object.freeze([
  { name: 'BG-BASE', cssVar: '--bg-base', dark: '#0E0E0E', light: '#F4F4F4', usage: 'App canvas', category: 'surface' },
  { name: 'BG-SURFACE', cssVar: '--bg-surface', dark: '#161616', light: '#FFFFFF', usage: 'Cards & sheets', category: 'surface' },
  { name: 'BG-INPUT', cssVar: '--bg-input', dark: '#111111', light: '#FAFAFA', usage: 'Input fill', category: 'surface' },
  { name: 'BG-HOVER', cssVar: '--bg-surface-hover', dark: '#1E1E1E', light: '#E9E9E9', usage: 'Hover surface', category: 'surface' },
  { name: 'BORDER-SUBTLE', cssVar: '--border-subtle', dark: '#262626', light: '#E0E0E0', usage: 'Hairline divider', category: 'border' },
  { name: 'BORDER-STRONG', cssVar: '--border-strong', dark: '#3A3A3A', light: '#BDBDBD', usage: 'Focus & badges', category: 'border' },
  { name: 'TEXT-PRIMARY', cssVar: '--text-primary', dark: '#EAEAEA', light: '#141414', usage: 'Main values', category: 'text' },
  { name: 'TEXT-SECONDARY', cssVar: '--text-secondary', dark: '#9A9A9A', light: '#5E5E5E', usage: 'Labels & meta', category: 'text' },
  { name: 'TEXT-MUTED', cssVar: '--text-muted', dark: '#666666', light: '#767676', usage: 'Hints & disabled', category: 'text' },
  { name: 'BTN-PRIMARY-BG', cssVar: '--btn-primary-bg', dark: '#EAEAEA', light: '#141414', usage: 'Inverted CTA', category: 'action' },
  { name: 'BTN-PRIMARY-FG', cssVar: '--btn-primary-fg', dark: '#0E0E0E', light: '#F4F4F4', usage: 'CTA label', category: 'action' },
  { name: 'BTN-DISABLED-BG', cssVar: '--btn-disabled-bg', dark: '#262626', light: '#E0E0E0', usage: 'Disabled fill', category: 'action' },
  { name: 'SEMANTIC-ERROR', cssVar: '--semantic-error', dark: '#B86B6B', light: '#8E3B3B', usage: 'Errors & purge', category: 'semantic' },
  { name: 'SEMANTIC-WARN', cssVar: '--semantic-warn', dark: '#B59E6E', light: '#7A6332', usage: 'Warnings', category: 'semantic' },
  { name: 'SEMANTIC-OK', cssVar: '--semantic-ok', dark: '#7E9E84', light: '#3F6B48', usage: 'Sparse ok state', category: 'semantic' },
]);

export const HARD_RULES: readonly { index: string; title: string; rule: string }[] = Object.freeze([
  { index: '01', title: 'PURE MONOCHROME', rule: 'Zero neon, zero glow, zero gradients, zero drop shadows, zero colored logos.' },
  { index: '02', title: 'ZERO EMOJIS', rule: 'No emojis anywhere in UI labels, buttons, empty states, toasts, or errors.' },
  { index: '03', title: 'ULTRA-TERSE COPY', rule: 'Short direct phrasing. Execute harmless actions immediately with inline UNDO.' },
  { index: '04', title: 'SPACE MONO DATA', rule: 'Tabular numbers, DD/MM/YYYY dates, 12-hour times, versions, and badges.' },
  { index: '05', title: 'RTDB-ONLY AUTH', rule: 'Username accounts with PBKDF2-HMAC-SHA256 hex. No Firebase Auth SDK.' },
  { index: '06', title: 'SUBPATH SAFE', rule: 'Relative ./ paths, hash routing, namespaced storage, 360px clean reflow.' },
]);

export function readTheme(): ThemeMode {
  try {
    const stored = globalThis.localStorage?.getItem(THEME_STORAGE_KEY);
    return stored === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme: ThemeMode): ThemeMode {
  const next: ThemeMode = theme === 'light' ? 'light' : 'dark';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', next === 'light' ? '#F4F4F4' : '#0E0E0E');
    }
  }
  try {
    globalThis.localStorage?.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors cleanly.
  }
  return next;
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return applyTheme(current === 'dark' ? 'light' : 'dark');
}

/**
 * Format Date or ISO timestamp strictly as "DD/MM/YYYY" (India default).
 */
export function formatIndianDate(input: Date | string | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '--/--/----';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format Date or ISO timestamp strictly as 12-hour "h:mm AM/PM".
 */
export function formatTime12Hour(input: Date | string | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '--:--';
  let hours = d.getHours();
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${mins} ${period}`;
}

/**
 * Format timestamp strictly as "DD/MM/YYYY · h:mm AM/PM".
 */
export function formatHistoryTimestamp(input: Date | string | number): string {
  return `${formatIndianDate(input)} · ${formatTime12Hour(input)}`;
}

/**
 * Parse hash route into a typed AppRoute. Defaults to 'dashboard'.
 */
export function parseHashRoute(hash: string): AppRoute {
  const cleaned = String(hash ?? '').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (cleaned === 'studio') return 'studio';
  if (cleaned === 'auth' || cleaned === 'signin' || cleaned === 'login') return 'auth';
  if (cleaned === 'settings' || cleaned === 'about') return 'settings';
  return 'dashboard';
}

export const RECOMMENDED_RTDB_RULES = `{
  "rules": {
    ".read": false,
    ".write": false,
    "accounts": {
      ".read": false,
      "$username": {
        ".read": true,
        ".write": "!data.exists()",
        ".validate": "newData.hasChildren(['username', 'salt', 'hash', 'iterations', 'createdAt']) && newData.child('username').val() === $username && newData.child('salt').isString() && newData.child('hash').isString() && newData.child('iterations').isNumber() && newData.child('iterations').val() >= 100000"
      }
    },
    "data": {
      "$username": {
        "$appId": {
          ".read": true,
          ".write": "root.child('accounts').child($username).exists()"
        }
      }
    }
  }
}`;
