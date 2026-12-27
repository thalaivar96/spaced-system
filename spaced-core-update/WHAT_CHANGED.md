# WHAT CHANGED — `@spaced/core` v1.1.0 → v1.2.0

Summary of every change between published `@spaced/core` **`1.1.0`** and **`1.2.0`**.

---

## At a Glance

| Area | v1.1.0 | v1.2.0 |
| :--- | :--- | :--- |
| **Package Version** | `1.1.0` | `1.2.0` |
| **Floating Nav Dock Layout** | Expanding `flex` row (`max-width: 380px`); inactive tabs show icon only, active tab expands to show label | Fixed equal-width `grid` (`max-width: 392px`, never full desktop width); icon stacked above `ALL UPPERCASE` label on every tab |
| **Active Tab Indicator** | Expanding button + `fnavLabelIn` animation + filled icon swap (`.fnav-icon-filled`) | Single sliding monochrome pill highlight (`.fnav-indicator`, `180ms cubic-bezier(0.22, 1, 0.36, 1)`) with `1.5px` outline-only icons everywhere |
| **Default Dock Appearance** | Rounded card (`--radius-card`) + solid `--bg-surface` | Pill capsule (`999px`) + translucent monochrome glass (`backdrop-filter: blur(22px)`, zero gradients) |
| **Optional Dock Modifiers** | None | `shape: 'spaced'` (`.is-spaced`) and `surface: 'solid'` (`.is-solid`) via options and `setShape()` / `setSurface()` |
| **Desktop Bottom Dock Visibility** | Bug: `.fnav-dock { display: flex }` in `components.css` overrode `.mobile-bottom-nav { display: none }` in `shell.css` at `>= 768px` | Fixed via `.fnav-dock.mobile-bottom-nav` specificity so desktop shells hide the mobile dock reliably |
| **Page Scrolling Architecture** | Document-level scrolling on `.system-shell` with `position: sticky` header | Viewport-locked `100dvh` shell (`overflow: hidden; overscroll-behavior: none;`), pinned header outside scroll area, and enclosed internal scrolling inside `.system-main` / `.page-main` (`overflow-y: auto; overscroll-behavior: contain;`) |
| **Pull-to-Refresh Protection** | Not blocked | Blocked via `overscroll-behavior-y: none` on `html, body` and `overscroll-behavior: none` on shell-mounted viewports |

---

## File-by-File Changes (9 Files)

### 1. `package.json`
- Bumped `"version"` from `"1.1.0"` to `"1.2.0"`.

### 2. `css/tokens.css`
- Added 4 pure monochrome glass dock tokens (zero gradients) for both **dark** and **light** themes:
  - **Dark:** `--glass-bg: rgba(22, 22, 22, 0.56)`, `--glass-border: rgba(234, 234, 234, 0.22)`, `--glass-active-bg: rgba(234, 234, 234, 0.12)`, `--glass-active-border: rgba(234, 234, 234, 0.24)`
  - **Light:** `--glass-bg: rgba(255, 255, 255, 0.58)`, `--glass-border: rgba(20, 20, 20, 0.18)`, `--glass-active-bg: rgba(20, 20, 20, 0.08)`, `--glass-active-border: rgba(20, 20, 20, 0.18)`

### 3. `css/base.css`
- Added `overscroll-behavior-y: none;` to `html, body`.
- Added viewport-locking rule scoped via `:has()` so standalone non-shell pages remain scrollable:
  - `html:has(.system-shell), html:has(.shell), body:has(.system-shell), body:has(.shell)` → `height: 100%; height: 100dvh; overflow: hidden; overscroll-behavior: none;`

### 4. `css/components.css`
- Replaced the expanding flex bottom nav styles with the fixed equal-width sliding dock:
  - Default `.fnav-dock`: `max-width: 392px`, `border-radius: 999px`, frosted tint and blur rendered on `.fnav-dock::before` (`background-color: var(--glass-bg)`, `background-clip: padding-box`, `-webkit-backdrop-filter: blur(22px)`, `backdrop-filter: blur(22px)`) for reliable mobile compositing.
  - Added `.fnav-dock.is-spaced` (uses `--radius-card` / `--radius-control`) and `.fnav-dock.is-solid` (uses `--bg-surface`, `--border-strong`, disables `::before`).
  - Added `.fnav-track` (`z-index: 1`, `grid-template-columns: repeat(var(--fnav-count, 4), minmax(0, 1fr))`) and `.fnav-indicator` (`transform: translateX(calc(var(--fnav-index, 0) * 100%))`).
  - Changed `.fnav-item` to a fixed `54px` vertical stack (icon above `10px` uppercase label).
  - Scoped tighter mobile preview padding/`8.5px` label styles strictly to `.studio-dock-stage` so full-width mobile bottom docks keep `10px` labels.
  - Added `prefers-reduced-motion` rule disabling dock/indicator transitions.
- **Removed:** old expanding `.fnav-item` horizontal pill behavior, `fnavLabelIn` keyframes, `.fnav-icon-outline`, and `.fnav-icon-filled` rules.

### 5. `css/shell.css`
- Converted `.system-shell` to a viewport-locked container (`height: 100vh; height: 100dvh; max-height: 100dvh; min-height: 0; overflow: hidden;`).
- Changed `.system-header` from `position: sticky; top: 0;` to `position: relative; top: auto; flex: 0 0 auto;` with `env(safe-area-inset-top)` height/padding (`56px` mobile, `58px` at `>= 768px`).
- Converted `.system-main` into a full-width internally scrollable container (`flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;`) with thin monochrome scrollbar matching `.page-main`. Centered content gutters now live in `padding` (`max(16px, calc((100% - 1360px) / 2 + 16px))`) so the scrollbar sits cleanly at the viewport edge.
- Updated floating mobile dock positioning and width cap (`left: 0; right: 0; margin-inline: auto; transform: none; width: min(392px, calc(100% - 24px))`) so mobile browsers composite `backdrop-filter` without transform interference.
- Fixed desktop hide rule specificity (`.fnav-dock.mobile-bottom-nav, .mobile-bottom-nav { display: none; }` at `>= 768px`).

### 6. `js/shell.js`
- Updated `createFloatingNavBar()` to build `.fnav-track`, `.fnav-indicator`, and equal-width `.fnav-item` buttons using `item.icon || item.outlineIcon` (no filled icon swaps).
- Added options `shape = 'pill'` and `surface = 'glass'` (also forwarded by `createBottomNav()`).
- Extended return object from `{ element, setActive }` to **`{ element, setActive, setShape, setSurface }`**.
- **Unchanged:** `js/icons.js` was intentionally kept untouched so existing `icon*Filled` imports remain backward compatible.

### 7. `docs/SPACED.md`
- Added `--glass-active-bg` and `--glass-active-border` to Dark and Light color token tables.
- Updated Sections 5 and 6.C with `backdrop-filter: blur(22px)`, `max-width: 392px`, outline-only icons, persistent dock mounting, and optional `spaced` / `solid` modifiers (`setShape()` / `setSurface()`).
- Added mandatory **Viewport-Locked Enclosed Internal Scroll** requirements across Sections 6.C, 8, and 9 (including route scroll reset and sticky sidebar placement on grid column items).

### 8. `README.md`
- Added **What's New in v1.2.0** and **Enclosed Internal Scroll Checklist**.
- Updated install/tag examples from `v1.0.0` to `v1.2.0`.
- Added usage snippet for persistent `createFloatingNavBar` mounting (`shape: 'pill'`, `surface: 'glass'`, `setActive`, `setShape`, `setSurface`) and resetting `.system-main` / `.page-main` `scrollTop = 0` on navigation.

### 9. `tests/spaced-core.test.mjs`
- Updated CSS/JS assertions for `v1.2.0`: `base.css` (`overscroll-behavior-y: none;`, `overscroll-behavior: none;`, `html:has(.system-shell)`), `--glass-bg` / `--glass-border`, `.fnav-track` / `.fnav-indicator`, `border-radius: 999px`, `backdrop-filter: blur(22px)`, `max-width: 392px`, `.fnav-dock.mobile-bottom-nav`, `overflow-y: auto;`, `overscroll-behavior: contain;`, `max-height: 100dvh;`, `setShape` / `setSurface`, and absence of `fnavLabelIn` / `fnav-icon-filled`.

---

## Upgrade Notes for Consuming Apps

- **Keep the dock mounted outside route swaps** and call `dock.setActive(route)` so the sliding highlight animates cleanly across pages.
- **Reset scroll on the internal container**, not `window`:
  ```js
  const scrollEl = document.querySelector('.system-main, .page-main');
  if (scrollEl) scrollEl.scrollTop = 0;
  ```
- **Preserve scroll position on in-place re-renders** by reading/restoring `scrollEl.scrollTop` instead of `window.scrollY`.
- **Sticky sidebars inside `.system-main`:** apply `position: sticky` directly to the grid column element (e.g., `.workspace > aside`), not a shrink-wrapped child container.
