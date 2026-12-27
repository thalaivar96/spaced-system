import {
  SPACED_STATUS,
  applyTheme,
  formatIndianDate,
  formatSpacedTimestamp,
  formatTime12Hour,
  getStatusMeta,
  isAppleDesktop,
  readTheme,
  toggleTheme,
  type StatusCode,
  type ThemeMode,
} from '@spaced/core';

export {
  SPACED_STATUS,
  applyTheme,
  formatIndianDate,
  formatSpacedTimestamp,
  formatTime12Hour,
  getStatusMeta,
  isAppleDesktop,
  readTheme,
  toggleTheme,
};
export type { StatusCode, ThemeMode };

export type AppRoute = 'dashboard' | 'studio' | 'auth' | 'settings';
export type StudioCategory = 'all' | 'buttons' | 'navigation' | 'containers' | 'inputs' | 'shell';
export type ButtonSimState = 'interactive' | 'hover' | 'pressed' | 'disabled';
export type RadiusPreset = 'default' | 'tight' | 'sharp';

export const APP_ID = 'system';
export const APP_VERSION = 'v1.4.0';
export const LAUNCH_DATE_DISPLAY = '26/12/2026';
export const SPACED_MOTTO = 'Is this ultra-lightweight?';
export const SOURCE_REPO_URL = 'https://github.com/thalaivar96/spaced-core';
export const STUDIO_STATE_KEY = 'spaced:system:studio';

export const APP_ROUTES: readonly AppRoute[] = ['dashboard', 'studio', 'auth', 'settings'];

export const SPACED_STATUS_ORDER: readonly StatusCode[] = ['H', 'He', 'Li', 'Be', 'B', 'C', 'Ne'];

export const STATUS_EXTRAS: Readonly<Record<StatusCode, { element: string; criteria: string }>> =
  Object.freeze({
    H: { element: 'Hydrogen', criteria: 'Single core workflow working; rough edges expected.' },
    He: {
      element: 'Helium',
      criteria: 'Tokens aligned, Firestore REST auth wired, ready for solo smoke testing.',
    },
    Li: {
      element: 'Lithium',
      criteria: 'Feature-complete utility; edge cases and UX copy actively refined.',
    },
    Be: {
      element: 'Beryllium',
      criteria: '360px audit, offline behavior, and PBKDF2 parity verified.',
    },
    B: {
      element: 'Boron',
      criteria: 'Passed the full solo review gate with zero dead controls.',
    },
    C: {
      element: 'Carbon',
      criteria: 'Canonical SPACED reference tool maintained across Web and Android.',
    },
    Ne: {
      element: 'Neon',
      criteria: 'Complete and intentionally read-only; no further changes planned.',
    },
  });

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
  { index: '05', title: 'FIRESTORE-ONLY AUTH', rule: 'Cloud Firestore REST v1 username accounts with PBKDF2 hex. Zero RTDB or Auth SDK.' },
  { index: '06', title: 'SUBPATH SAFE', rule: 'Relative ./ paths, hash routing, namespaced storage, PWA cache, 360px clean reflow.' },
]);

export const RADIUS_PRESETS: Readonly<Record<RadiusPreset, { control: string; card: string; label: string }>> =
  Object.freeze({
    default: { control: '8px', card: '12px', label: '8/12PX' },
    tight: { control: '4px', card: '8px', label: '4/8PX' },
    sharp: { control: '0px', card: '0px', label: '0PX' },
  });

export interface StudioState {
  category: StudioCategory;
  previewThemeOverride: 'sync' | ThemeMode;
  simState: ButtonSimState;
  radiusPreset: RadiusPreset;
  primaryLabel: string;
  cardTitle: string;
  splashAppName: string;
}

export function createDefaultStudioState(): StudioState {
  return {
    category: 'all',
    previewThemeOverride: 'sync',
    simState: 'interactive',
    radiusPreset: 'default',
    primaryLabel: 'CONTINUE',
    cardTitle: 'CARD HEADER',
    splashAppName: 'APP NAME',
  };
}

export function resetStudioVisualDefaults(state: StudioState): StudioState {
  return {
    ...createDefaultStudioState(),
    category: state.category,
  };
}

export function sanitizeUpperLabel(raw: string, fallback: string, maxLen = 22): string {
  const trimmed = String(raw ?? '').trim().slice(0, maxLen);
  return (trimmed || fallback).toUpperCase();
}

export function parseAppRoute(hash: string): AppRoute {
  const cleaned = String(hash ?? '').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (cleaned === 'studio') return 'studio';
  if (cleaned === 'auth' || cleaned === 'signin' || cleaned === 'login') return 'auth';
  if (cleaned === 'settings' || cleaned === 'about') return 'settings';
  return 'dashboard';
}

export function shouldSkipSplashFromSearch(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}

export function formatShortUsername(username: string): string {
  const cleaned = String(username ?? '').trim();
  return (cleaned.slice(0, 2) || 'ID').toUpperCase();
}
