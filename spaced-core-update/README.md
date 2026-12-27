# @spaced/core

Standardized pure monochrome design system, vanilla DOM framework (viewport-locked app shell, enclosed internal scroll, sliding pill glass floating dock, hash router, PWA helpers, toasts, icons, status badges), Cloud Firestore REST API v1 PBKDF2 authentication, and composable Firestore security rules shared across **SPACED** apps.

Zero runtime dependencies. Built for Vite, Node, and GitHub Pages apps.

---

## Package Contents

- `css/` — Monochrome tokens (`dark` default + `light` toggle + `--glass-*` dock tokens + semantic tokens), reset with `overscroll-behavior-y: none` and shell viewport locking (`base.css`), `100dvh` shells with enclosed `.system-main` / `.page-main` scrolling (`shell.css`), full Component Sheet primitives including the fixed equal-width pill glass floating nav dock (`blur(22px)`, optional `spaced` / `solid` modifiers), sidebar rail, segmented control, breadcrumbs, sheets, inputs/switches, status badges, toasts (`components.css`), and auth card styles (`auth.css`).
- `js/` — Vanilla framework modules (`theme`, `status` `[ H ]`–`[ Ne ]`, `toast`, `icons`, `format`, `shell` with `createFloatingNavBar` returning `{ element, setActive, setShape, setSurface }`, `router`, `pwa`).
- `auth/` — Calculator-compatible Cloud Firestore REST API v1 PBKDF2-HMAC-SHA256 auth client (`auth.js`), `createAuthView()`, `crypto.js`, `validation.js`, and `demo.html`.
- `rules/` — Locked `/accounts/{username}` base `firestore.rules`, extension template, `firebase-blueprint.base.json`, and zero-dep `spaced-compose-rules` CLI.
- `pwa/` — Relative `./` `manifest.template.json` and offline `sw.template.js` (bypassing `firestore.googleapis.com`).
- `docs/` — Complete `SPACED.md` specification + visual reference sheets (`splash_screen.png`, `main_theme.png`, `unified_signin.png`).

---

## What's New in v1.2.0

- **Floating Pill Glass Navigation Dock (Default):** Fixed equal-width grid tabs (`max-width: 392px`, never stretching full width on desktop), outline-only `1.5px` monochrome icons (no filled icon swaps), smooth sliding active highlight (`180ms cubic-bezier(0.22, 1, 0.36, 1)`), and frosted monochrome glass (`backdrop-filter: blur(22px)`, zero gradients). Optional `shape: 'spaced'` and `surface: 'solid'` modifiers remain available via `createFloatingNavBar` / `createBottomNav` and `setShape()` / `setSurface()`.
- **Viewport-Locked Enclosed Internal Scroll:** `css/base.css` and `css/shell.css` lock `html`/`body` and app shells to `100dvh` (`overflow: hidden; overscroll-behavior: none;`), pin headers and docks outside the scrollable area, and enclose scrollable page content inside `.system-main` / `.page-main` (`overflow-y: auto; overscroll-behavior: contain;`) with thin monochrome scrollbars to prevent browser pull-to-refresh reloads.
- **Desktop Dock Hide Fix:** `.fnav-dock.mobile-bottom-nav` cleanly overrides `.fnav-dock` so mobile docks stay hidden at `>= 768px` regardless of stylesheet import order.

---

## Migration Workflow

### Step 1: Verify & tag a release in `spaced-core`

```bash
npm test
git tag v1.2.0
git push origin v1.2.0
```

*(Optionally publish to GitHub Packages or npm with `npm publish`, or install directly from GitHub via tag.)*

### Step 2: Install in any Vite or Node SPACED app

Install directly from GitHub tag (no npm registry setup required):

```bash
npm install github:thalaivar96/spaced-core#v1.2.0
```

Or if published to npm / GitHub Packages:

```bash
npm install @spaced/core
```

### Step 3: Wire theme, framework, auth, and PWA in your Vite app

In `src/main.js` (or `src/main.ts`):

```js
import '@spaced/core/css';
import {
  applyTheme,
  readTheme,
  mountSplash,
  readSession,
  clearSession,
  createAuthView,
  createAppShell,
  createHashRouter,
  createAboutContent,
  iconSettings,
  registerServiceWorker,
} from '@spaced/core';

applyTheme(readTheme());
mountSplash({ appName: 'NOTES', duration: 500 });
registerServiceWorker('./sw.js', './');

const root = document.getElementById('app');
const router = createHashRouter({
  routes: ['home', 'about'],
  defaultRoute: 'home',
  onChange: () => {
    render();
    const scrollEl = root.querySelector('.system-main, .page-main');
    if (scrollEl) scrollEl.scrollTop = 0;
  },
});
router.start();

function render() {
  root.innerHTML = '';
  const session = readSession();
  if (!session) {
    root.appendChild(
      createAuthView({
        appVersion: 'v1.2.0',
        onAuthenticated: () => render(),
      })
    );
    return;
  }

  if (router.getRoute() === 'about') {
    const about = createAboutContent({
      appTitle: 'SPACED / NOTES',
      statusCode: 'He',
      version: 'v1.2.0',
      launchDate: '26/12/2026',
      username: session.username,
      onLogout: () => {
        clearSession();
        render();
      },
    });
    root.appendChild(
      createAppShell({
        appName: 'ABOUT',
        onBack: () => router.navigate('home'),
        content: about,
      }).shell
    );
    return;
  }

  const settingsBtn = document.createElement('button');
  settingsBtn.className = 'icon-btn';
  settingsBtn.setAttribute('aria-label', 'Settings');
  settingsBtn.appendChild(iconSettings());
  settingsBtn.addEventListener('click', () => router.navigate('about'));

  const mainContent = document.createElement('p');
  mainContent.textContent = `Signed in as ${session.username}`;

  root.appendChild(
    createAppShell({
      appName: 'NOTES',
      actions: [settingsBtn],
      content: mainContent,
    }).shell
  );
}

render();
```

### Step 4: Persistent floating navigation dock (multi-view apps)

Keep the dock element mounted outside route swaps so the sliding indicator animates smoothly:

```js
import { createFloatingNavBar, iconHome, iconCalendar, iconSearch, iconSettings } from '@spaced/core';

const dock = createFloatingNavBar({
  items: [
    { id: 'home', label: 'HOME', icon: iconHome },
    { id: 'calendar', label: 'CALENDAR', icon: iconCalendar },
    { id: 'search', label: 'SEARCH', icon: iconSearch },
    { id: 'settings', label: 'SETTINGS', icon: iconSettings },
  ],
  activeId: 'home',
  useCurrentPage: true,
  shape: 'pill',    // default; optional: 'spaced'
  surface: 'glass', // default (blur 22px, zero gradients); optional: 'solid'
  onSelect: (id) => router.navigate(id),
});

dock.element.classList.add('mobile-bottom-nav');
// On route change:
dock.setActive(router.getRoute());
// Optional runtime toggles:
// dock.setShape('spaced');
// dock.setSurface('solid');
```

### Step 5: Compose `firestore.rules` for each app

Keep the shared `/accounts/{username}` credential rules locked in `@spaced/core` and define only your app's subcollection rules in `firestore.extension.rules`:

```bash
# Auth-only app (no extra Firestore subcollections)
npx spaced-compose-rules --out firestore.rules

# App with subcollections under /accounts/{username}/{appId}/...
npx spaced-compose-rules --ext ./firestore.extension.rules --out firestore.rules
```

Add `"compose-rules": "spaced-compose-rules --ext ./firestore.extension.rules --out firestore.rules"` to your app's `package.json` scripts so rules stay in sync whenever you upgrade `@spaced/core`.

### Step 6: Copy PWA templates into `public/`

Copy `manifest.template.json` and `sw.template.js` from `node_modules/@spaced/core/pwa/` into your app's `public/` directory and replace `{app}`, `{version}`, and `APPNAME`.

---

## Enclosed Internal Scroll Checklist

All SPACED apps using `.system-shell` or `.shell` follow these layout rules:

- Never scroll `html` or `body` — `css/base.css` applies `overscroll-behavior-y: none;` globally and locks `height: 100dvh; overflow: hidden; overscroll-behavior: none;` whenever `.system-shell` or `.shell` is mounted.
- Keep headers and floating docks outside `.system-main` / `.page-main`.
- Place all scrollable content inside `.system-main` or `.page-main` (`overflow-y: auto; overscroll-behavior: contain;`).
- Reset `scrollTop = 0` on `.system-main` / `.page-main` on route navigation.
- When using a sticky sidebar inside `.system-main`, apply `position: sticky` directly to the grid column item rather than a shrink-wrapped child container.

---

## Testing

```bash
npm test
```
