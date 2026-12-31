declare module '*.rules?raw' {
  const content: string;
  export default content;
}

declare module '@spaced/core/css' {}
declare module '@spaced/core/infinity-space/css' {}

declare module '@spaced/core' {
  export type ThemeMode = 'dark' | 'light';
  export type StatusCode = 'H' | 'He' | 'Li' | 'Be' | 'B' | 'C' | 'Ne';

  export interface StatusMeta {
    atomicNumber: number;
    code: StatusCode;
    badge: string;
    label: string;
    description: string;
  }

  export interface SpacedSession {
    username: string;
    signedInAt: string;
  }

  export interface AuthResult {
    ok: boolean;
    session?: SpacedSession;
    error?: string;
  }

  export const THEME_STORAGE_KEY: string;
  export const THEME_DARK: 'dark';
  export const THEME_LIGHT: 'light';
  export function readTheme(): ThemeMode;
  export function applyTheme(theme: string): ThemeMode;
  export function toggleTheme(current: ThemeMode): ThemeMode;

  export const SPACED_STATUS: Readonly<Record<StatusCode, StatusMeta>>;
  export function getStatusMeta(code?: string): StatusMeta;

  export function dismissToast(regionEl?: Element | null): void;
  export function showToast(
    message: string,
    options?: {
      actionLabel?: string;
      onAction?: (() => void) | null;
      duration?: number;
      regionEl?: Element | null;
    }
  ): void;

  export interface SvgPathSpec {
    tag: string;
    attrs: Record<string, string>;
  }
  export function makeSvg(paths: SvgPathSpec[], size?: number): SVGSVGElement;
  export function makeCustomSvg(shapes: SvgPathSpec[], size?: number): SVGSVGElement;
  export function iconHome(size?: number): SVGSVGElement;
  export function iconSearch(size?: number): SVGSVGElement;
  export function iconUser(size?: number): SVGSVGElement;
  export function iconHistory(size?: number): SVGSVGElement;
  export function iconSettings(size?: number): SVGSVGElement;
  export function iconBack(size?: number): SVGSVGElement;
  export function iconClose(size?: number): SVGSVGElement;
  export function iconBackspace(size?: number): SVGSVGElement;
  export function iconSun(size?: number): SVGSVGElement;
  export function iconMoon(size?: number): SVGSVGElement;
  export function iconLayers(size?: number): SVGSVGElement;
  export function iconLock(size?: number): SVGSVGElement;
  export function iconCalendar(size?: number): SVGSVGElement;
  export function iconBookmark(size?: number): SVGSVGElement;
  export function iconDownload(size?: number): SVGSVGElement;
  export function iconShare(size?: number): SVGSVGElement;
  export function iconChevronRight(size?: number): SVGSVGElement;
  export function iconChevronDown(size?: number): SVGSVGElement;
  export function iconChevronUp(size?: number): SVGSVGElement;
  export function iconMinus(size?: number): SVGSVGElement;
  export function iconPlus(size?: number): SVGSVGElement;
  export function iconReset(size?: number): SVGSVGElement;
  export function iconHomeFilled(size?: number): SVGSVGElement;
  export function iconLayersFilled(size?: number): SVGSVGElement;
  export function iconLockFilled(size?: number): SVGSVGElement;
  export function iconSettingsFilled(size?: number): SVGSVGElement;
  export function iconCalendarFilled(size?: number): SVGSVGElement;
  export function iconSearchFilled(size?: number): SVGSVGElement;

  export function formatIndianDate(input: Date | string | number): string;
  export function formatTime12Hour(input: Date | string | number): string;
  export function formatSpacedTimestamp(input: Date | string | number): string;
  export function isAppleDesktop(): boolean;

  export function formatShortUsername(username: string): string;
  export function buildBrandMark(appName: string, brand?: string): HTMLSpanElement;
  export function mountSplash(options?: {
    appName?: string;
    brand?: string;
    duration?: number;
    splashEl?: HTMLElement | null;
  }): () => void;

  export function createAppShell(options?: {
    appName?: string;
    brand?: string;
    onBack?: (() => void) | null;
    actions?: HTMLElement[];
    content?: Node | null;
    scrollable?: boolean;
    bottomNav?: HTMLElement | null;
    className?: string;
  }): { shell: HTMLDivElement; header: HTMLElement; main: HTMLElement };

  export type FloatingNavShape = 'pill' | 'spaced';
  export type FloatingNavSurface = 'glass' | 'solid';

  export interface FloatingNavItem {
    id: string;
    label: string;
    outlineIcon?: () => SVGSVGElement;
    filledIcon?: () => SVGSVGElement;
    icon?: () => SVGSVGElement;
  }

  export interface FloatingNavOptions {
    items?: readonly FloatingNavItem[];
    activeId?: string;
    ariaLabel?: string;
    useCurrentPage?: boolean;
    inline?: boolean;
    shape?: FloatingNavShape;
    surface?: FloatingNavSurface;
    onSelect?: (id: string) => void;
  }

  export interface FloatingNavHandle {
    element: HTMLElement;
    setActive: (nextId: string) => void;
    setShape: (nextShape: FloatingNavShape) => void;
    setSurface: (nextSurface: FloatingNavSurface) => void;
  }

  export function createFloatingNavBar(options?: FloatingNavOptions): FloatingNavHandle;

  export function createBottomNav(options?: {
    items?: readonly FloatingNavItem[];
    activeId?: string;
    ariaLabel?: string;
    useCurrentPage?: boolean;
    shape?: FloatingNavShape;
    surface?: FloatingNavSurface;
    onSelect?: (id: string) => void;
  }): HTMLElement;

  export function createAboutContent(options?: {
    appTitle?: string;
    statusCode?: StatusCode;
    version?: string;
    launchDate?: string;
    sourceUrl?: string;
    theme?: ThemeMode;
    onThemeChange?: (nextTheme: ThemeMode) => void;
    username?: string;
    onLogout?: (() => void) | null;
    extraPreferences?: HTMLElement[];
  }): DocumentFragment;

  export function parseHashRoute(hash?: string, routes?: readonly string[], defaultRoute?: string): string;
  export function formatHashForRoute(route: string, defaultRoute?: string): string;
  export function createHashRouter(options?: {
    routes?: readonly string[];
    defaultRoute?: string;
    onChange?: (route: string) => void;
    enableEscapeBack?: boolean;
  }): {
    getRoute: () => string;
    navigate: (route: string, opts?: { force?: boolean }) => string;
    start: () => () => void;
  };

  export type InfinityMode = 'canvas' | 'frame';

  export const INFINITY_MODES: Readonly<{ CANVAS: 'canvas'; FRAME: 'frame' }>;

  export interface InfinitySpaceOptions {
    mode?: InfinityMode | 'InfinitySpace-canvas' | 'InfinitySpace-frame';
    shell?: HTMLElement | null;
    hero?: HTMLElement | null;
    footer?: HTMLElement | null;
    scrollMain?: HTMLElement | null;
    spacing?: number;
    waveSpeed?: number;
    waveFrequency?: number;
  }

  export interface InfinitySpaceHandle {
    getMode: () => InfinityMode;
    setMode: (nextMode: InfinityMode | 'InfinitySpace-canvas' | 'InfinitySpace-frame') => InfinityMode;
    redraw: () => void;
    destroy: () => void;
  }

  export function normalizeInfinityMode(mode?: string): InfinityMode;
  export function mountInfinitySpace(options?: InfinitySpaceOptions): InfinitySpaceHandle;

  export function detectStandalone(): boolean;
  export function detectIOS(): boolean;
  export function registerServiceWorker(swPath?: string, scope?: string): void;
  export function watchInstallPrompt(options?: {
    onReady?: (event: BeforeInstallPromptEvent) => void;
    onInstalled?: () => void;
  }): () => void;

  export interface AccountDocumentPayload {
    username: string;
    salt: string;
    hash: string;
    iterations: number;
    createdAt: string;
  }
  export interface EncodedAccountFields {
    fields: {
      username: { stringValue: string };
      salt: { stringValue: string };
      hash: { stringValue: string };
      iterations: { integerValue: string };
      createdAt: { stringValue: string };
    };
  }
  export function encodeAccountFields(payload: AccountDocumentPayload): EncodedAccountFields;
  export function decodeAccountDocument(doc: unknown): AccountDocumentPayload | null;

  export const FIRESTORE_PROJECT_ID: string;
  export const FIRESTORE_DATABASE_ID: string;
  export const FIRESTORE_BASE_URL: string;
  export const SESSION_STORAGE_KEY: string;
  export function readSession(storageKey?: string): SpacedSession | null;
  export function saveSession(username: string, storageKey?: string): SpacedSession;
  export function clearSession(storageKey?: string): void;
  export function signInWithFirestore(
    rawUsername: string,
    password: string,
    options?: { baseUrl?: string; storageKey?: string; fetchImpl?: typeof fetch }
  ): Promise<AuthResult>;
  export function signUpWithFirestore(
    rawUsername: string,
    password: string,
    options?: { baseUrl?: string; storageKey?: string; fetchImpl?: typeof fetch }
  ): Promise<AuthResult>;

  export function createAuthView(options?: {
    appVersion?: string;
    brandLabel?: string;
    authLabel?: string;
    firestoreBaseUrl?: string;
    sessionKey?: string;
    initialMode?: 'signin' | 'signup';
    onAuthenticated?: (session: SpacedSession) => void;
  }): HTMLElement;

  export const PBKDF2_ITERATIONS: number;
  export const SALT_BYTES: number;
  export const HASH_BITS: number;
  export function bytesToHex(bytes: Uint8Array): string;
  export function hexToBytes(hex: string): Uint8Array | null;
  export function generateSaltHex(length?: number): string;
  export function derivePasswordHashHex(
    password: string,
    saltHex: string,
    iterations?: number
  ): Promise<string>;
  export function timingSafeEqualHex(aHex: string, bHex: string): boolean;

  export function normalizeUsername(raw: unknown): string;
  export function isValidUsername(username: string): boolean;
  export function isValidPassword(password: unknown): boolean;
}

declare module '@spaced/core/auth/client' {
  export {
    FIRESTORE_PROJECT_ID,
    FIRESTORE_DATABASE_ID,
    FIRESTORE_BASE_URL,
    SESSION_STORAGE_KEY,
    encodeAccountFields,
    decodeAccountDocument,
    readSession,
    saveSession,
    clearSession,
    signInWithFirestore,
    signUpWithFirestore,
  } from '@spaced/core';
}

declare module '@spaced/core/auth/view' {
  export { createAuthView } from '@spaced/core';
}

declare module '@spaced/core/auth/validation' {
  export { normalizeUsername, isValidUsername, isValidPassword } from '@spaced/core';
}

declare module '@spaced/core/auth/crypto' {
  export {
    PBKDF2_ITERATIONS,
    SALT_BYTES,
    HASH_BITS,
    bytesToHex,
    hexToBytes,
    generateSaltHex,
    derivePasswordHashHex,
    timingSafeEqualHex,
  } from '@spaced/core';
}

declare module '@spaced/core/infinity-space' {
  export {
    INFINITY_MODES,
    normalizeInfinityMode,
    mountInfinitySpace,
    type InfinityMode,
    type InfinitySpaceOptions,
    type InfinitySpaceHandle,
  } from '@spaced/core';
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}
