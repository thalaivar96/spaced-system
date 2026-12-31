import type { FloatingNavShape, FloatingNavSurface, InfinityMode } from '@spaced/core';
import {
  STUDIO_STATE_KEY,
  createDefaultStudioState,
  sanitizeUpperLabel,
  type ButtonSimState,
  type RadiusPreset,
  type StudioCategory,
  type StudioState,
} from './spaced';

/**
 * Origin-safe app storage for SPACED / SYSTEM.
 * Keeps app-specific preferences in a dedicated IndexedDB database (`spaced:system`)
 * so only intentionally suite-wide keys (`spaced:session` and `spaced:theme`) live in localStorage.
 */
export const SYSTEM_IDB_NAME = 'spaced:system';
export const SYSTEM_IDB_VERSION = 1;
export const SYSTEM_IDB_STORE = 'prefs';
const STUDIO_PREFS_RECORD_KEY = 'studio';

export interface StudioStoredPreferences {
  studioState: StudioState;
  dockShape: FloatingNavShape;
  dockSurface: FloatingNavSurface;
  infinityMode: InfinityMode;
}

const VALID_CATEGORIES = new Set<StudioCategory>([
  'all',
  'buttons',
  'navigation',
  'containers',
  'inputs',
  'shell',
  'infinity',
]);
const VALID_SIM_STATES = new Set<ButtonSimState>(['interactive', 'hover', 'pressed', 'disabled']);
const VALID_RADIUS_PRESETS = new Set<RadiusPreset>(['default', 'tight', 'sharp']);

export function createDefaultStudioPreferences(): StudioStoredPreferences {
  return {
    studioState: createDefaultStudioState(),
    dockShape: 'pill',
    dockSurface: 'glass',
    infinityMode: 'canvas',
  };
}

export function normalizeStudioPreferences(raw: unknown): StudioStoredPreferences {
  const defaults = createDefaultStudioPreferences();
  if (!raw || typeof raw !== 'object') return defaults;

  const obj = raw as Record<string, unknown>;
  const rawState = (obj.studioState && typeof obj.studioState === 'object'
    ? obj.studioState
    : {}) as Record<string, unknown>;

  const category = VALID_CATEGORIES.has(rawState.category as StudioCategory)
    ? (rawState.category as StudioCategory)
    : defaults.studioState.category;

  const previewThemeOverride =
    rawState.previewThemeOverride === 'dark' ||
    rawState.previewThemeOverride === 'light' ||
    rawState.previewThemeOverride === 'sync'
      ? rawState.previewThemeOverride
      : defaults.studioState.previewThemeOverride;

  const simState = VALID_SIM_STATES.has(rawState.simState as ButtonSimState)
    ? (rawState.simState as ButtonSimState)
    : defaults.studioState.simState;

  const radiusPreset = VALID_RADIUS_PRESETS.has(rawState.radiusPreset as RadiusPreset)
    ? (rawState.radiusPreset as RadiusPreset)
    : defaults.studioState.radiusPreset;

  const dockShape: FloatingNavShape = obj.dockShape === 'spaced' ? 'spaced' : 'pill';
  const dockSurface: FloatingNavSurface = obj.dockSurface === 'solid' ? 'solid' : 'glass';
  const infinityMode: InfinityMode = obj.infinityMode === 'frame' ? 'frame' : 'canvas';

  return {
    studioState: {
      category,
      previewThemeOverride,
      simState,
      radiusPreset,
      primaryLabel: sanitizeUpperLabel(
        typeof rawState.primaryLabel === 'string' ? rawState.primaryLabel : '',
        defaults.studioState.primaryLabel,
        18
      ),
      cardTitle: sanitizeUpperLabel(
        typeof rawState.cardTitle === 'string' ? rawState.cardTitle : '',
        defaults.studioState.cardTitle,
        24
      ),
      splashAppName: sanitizeUpperLabel(
        typeof rawState.splashAppName === 'string' ? rawState.splashAppName : '',
        defaults.studioState.splashAppName,
        18
      ),
    },
    dockShape,
    dockSurface,
    infinityMode,
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openSystemDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(SYSTEM_IDB_NAME, SYSTEM_IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SYSTEM_IDB_STORE)) {
          db.createObjectStore(SYSTEM_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function readStudioPreferences(): Promise<StudioStoredPreferences> {
  // Remove any legacy localStorage entry so only suite-wide keys live in localStorage.
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STUDIO_STATE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }

  const db = await openSystemDb();
  if (!db) return createDefaultStudioPreferences();

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SYSTEM_IDB_STORE, 'readonly');
      const store = tx.objectStore(SYSTEM_IDB_STORE);
      const req = store.get(STUDIO_PREFS_RECORD_KEY);
      req.onsuccess = () => resolve(normalizeStudioPreferences(req.result));
      req.onerror = () => resolve(createDefaultStudioPreferences());
    } catch {
      resolve(createDefaultStudioPreferences());
    }
  });
}

export async function writeStudioPreferences(prefs: StudioStoredPreferences): Promise<void> {
  const db = await openSystemDb();
  if (!db) return;

  const clean = normalizeStudioPreferences(prefs);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SYSTEM_IDB_STORE, 'readwrite');
      const store = tx.objectStore(SYSTEM_IDB_STORE);
      store.put(clean, STUDIO_PREFS_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
