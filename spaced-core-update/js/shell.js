// Vanilla DOM app shell, splash lifecycle, header mark, and floating bottom nav builders.

import { iconBack } from './icons.js';
import { getStatusMeta } from './status.js';
import { THEME_DARK, toggleTheme } from './theme.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function formatShortUsername(username) {
  const cleaned = String(username ?? '').trim();
  return (cleaned.slice(0, 2) || 'ID').toUpperCase();
}

export function buildBrandMark(appName, brand = 'SPACED') {
  const mark = el('span', 'brand-mark');
  mark.appendChild(el('span', 'spaced', brand));
  mark.appendChild(el('span', 'sep', '/'));
  mark.appendChild(el('span', 'app-name', appName));
  return mark;
}

/**
 * Mount or dismiss the ~500ms #0E0E0E splash screen cleanly.
 * Automatically skips when ?autostart=1 is present for automated tests.
 */
export function mountSplash({
  appName = 'APP',
  brand = 'SPACED',
  duration = 500,
  splashEl = null,
} = {}) {
  if (typeof document === 'undefined') return () => {};
  const skipSplash =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  let node = splashEl || document.getElementById('splash');
  if (!node && !skipSplash) {
    node = el('div', 'splash');
    node.id = 'splash';
    node.setAttribute('role', 'status');
    node.setAttribute('aria-label', `Loading ${brand} ${appName}`);
    const stack = el('div', 'splash-stack');
    stack.appendChild(el('div', 'splash-app', appName));
    stack.appendChild(el('div', 'splash-brand', brand));
    node.appendChild(stack);
    document.body.prepend(node);
  }

  if (!node) return () => {};
  if (skipSplash) {
    node.remove();
    return () => {};
  }

  let removed = false;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    node.classList.add('is-leaving');
    setTimeout(() => node.remove(), 130);
  };

  setTimeout(dismiss, duration);
  return dismiss;
}

/**
 * Build a 100dvh viewport-locked SPACED shell with pinned header and optional bottom nav.
 */
export function createAppShell({
  appName = 'APP',
  brand = 'SPACED',
  onBack = null,
  actions = [],
  content = null,
  scrollable = true,
  bottomNav = null,
  className = '',
} = {}) {
  const shell = el('div', `shell${className ? ` ${className}` : ''}`);

  const header = el('header', 'top-header');
  const left = el('div', 'header-left');
  if (typeof onBack === 'function') {
    const backBtn = el('button', 'icon-btn');
    backBtn.type = 'button';
    backBtn.setAttribute('aria-label', 'Back');
    backBtn.appendChild(iconBack());
    backBtn.addEventListener('click', onBack);
    left.appendChild(backBtn);
  }
  left.appendChild(buildBrandMark(appName, brand));
  header.appendChild(left);

  if (actions.length > 0) {
    const actionWrap = el('div', 'header-actions');
    for (const node of actions) {
      actionWrap.appendChild(node);
    }
    header.appendChild(actionWrap);
  }

  shell.appendChild(header);

  const main = el('main', scrollable ? 'page-main' : 'shell-main');
  if (content) {
    main.appendChild(content);
  }
  shell.appendChild(main);

  if (bottomNav) {
    shell.appendChild(bottomNav);
  }

  return { shell, header, main };
}

/**
 * Build the fixed equal-width icon-over-label floating navigation dock.
 * Defaults to pill shape + translucent monochrome glass surface (zero gradients)
 * with outline-only 1.5px icons and a smooth sliding active highlight.
 * Keep the returned element mounted across route changes for smooth indicator motion.
 * Returns { element, setActive, setShape, setSurface }.
 */
export function createFloatingNavBar({
  items = [],
  activeId = '',
  ariaLabel = 'Primary navigation',
  useCurrentPage = false,
  inline = false,
  shape = 'pill',
  surface = 'glass',
  onSelect = () => {},
} = {}) {
  let currentActive = activeId;
  let currentShape = shape;
  let currentSurface = surface;

  const nav = el('nav', `fnav-dock${inline ? ' is-inline' : ''}`);
  nav.setAttribute('aria-label', ariaLabel);

  const track = el('div', 'fnav-track');
  track.style.setProperty('--fnav-count', String(items.length || 1));

  const indicator = el('span', 'fnav-indicator');
  indicator.setAttribute('aria-hidden', 'true');
  track.appendChild(indicator);

  const buttons = new Map();

  function sync() {
    const activeIdx = Math.max(
      0,
      items.findIndex((item) => item.id === currentActive)
    );
    track.style.setProperty('--fnav-index', String(activeIdx));
    nav.classList.toggle('is-spaced', currentShape === 'spaced');
    nav.classList.toggle('is-solid', currentSurface === 'solid');

    for (const [id, btn] of buttons.entries()) {
      const isActive = id === currentActive;
      btn.classList.toggle('is-active', isActive);
      if (useCurrentPage) {
        if (isActive) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      } else {
        btn.setAttribute('aria-pressed', String(isActive));
      }
    }
  }

  for (const item of items) {
    const btn = el('button', 'fnav-item');
    btn.type = 'button';

    const iconBuilder = item.icon || item.outlineIcon;
    if (typeof iconBuilder === 'function') {
      const iconWrap = el('span', 'fnav-icon');
      iconWrap.appendChild(iconBuilder());
      btn.appendChild(iconWrap);
    }

    btn.appendChild(el('span', 'fnav-label', item.label));

    btn.addEventListener('click', () => {
      if (currentActive !== item.id) {
        currentActive = item.id;
        sync();
      }
      onSelect(item.id);
    });

    buttons.set(item.id, btn);
    track.appendChild(btn);
  }

  nav.appendChild(track);
  sync();

  return {
    element: nav,
    setActive(nextId) {
      if (currentActive === nextId) return;
      currentActive = nextId;
      sync();
    },
    setShape(nextShape) {
      if (currentShape === nextShape) return;
      currentShape = nextShape;
      sync();
    },
    setSurface(nextSurface) {
      if (currentSurface === nextSurface) return;
      currentSurface = nextSurface;
      sync();
    },
  };
}

/**
 * Convenience wrapper returning the floating bottom nav <nav> element directly.
 */
export function createBottomNav({
  items = [],
  activeId = '',
  ariaLabel = 'Primary navigation',
  useCurrentPage = true,
  shape = 'pill',
  surface = 'glass',
  onSelect = () => {},
} = {}) {
  return createFloatingNavBar({
    items,
    activeId,
    ariaLabel,
    useCurrentPage,
    shape,
    surface,
    onSelect,
  }).element;
}

/**
 * Build a standardized SPACED About / Settings page body following SPACED.md Section 6.D.
 */
export function createAboutContent({
  appTitle = 'SPACED / APP',
  statusCode = 'H',
  version = 'v1.0.0',
  launchDate = '01/01/2026',
  sourceUrl = '',
  theme = THEME_DARK,
  onThemeChange = () => {},
  username = '',
  onLogout = null,
  extraPreferences = [],
} = {}) {
  const frag = document.createDocumentFragment();
  const status = getStatusMeta(statusCode);

  const identitySec = el('section', 'about-section');
  identitySec.appendChild(el('h2', 'about-section-label', 'APP'));

  const idRow = el('div', 'about-identity');
  idRow.appendChild(el('span', 'about-app-title', appTitle));
  const badge = el('span', 'status-badge mono', status.badge);
  badge.setAttribute('aria-label', `Status ${status.label}`);
  idRow.appendChild(badge);
  identitySec.appendChild(idRow);

  const metaRows = el('div', 'meta-rows');
  const addMeta = (key, valNode) => {
    const row = el('div', 'meta-row');
    row.appendChild(el('span', 'meta-key', key));
    row.appendChild(valNode);
    metaRows.appendChild(row);
  };

  addMeta('STATUS', el('span', 'meta-val mono', status.label));
  addMeta('VERSION', el('span', 'meta-val mono', version));
  addMeta('LAUNCH DATE', el('span', 'meta-val mono', launchDate));
  if (sourceUrl) {
    const link = el('a', 'meta-link', 'SOURCE');
    link.href = sourceUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    addMeta('REPOSITORY', link);
  }
  identitySec.appendChild(metaRows);
  frag.appendChild(identitySec);

  const prefSec = el('section', 'about-section');
  prefSec.appendChild(el('h2', 'about-section-label', 'PREFERENCES'));

  let currentTheme = theme;
  const themeRow = el('div', 'theme-toggle-row');
  themeRow.appendChild(el('span', 'meta-key', 'THEME'));

  const themeMeta = el('div', 'theme-toggle-meta');
  const isLight = currentTheme !== THEME_DARK;
  const stateLabel = el('span', 'theme-toggle-state mono', isLight ? 'LIGHT' : 'DARK');
  themeMeta.appendChild(stateLabel);

  const switchBtn = el('button', 'switch');
  switchBtn.type = 'button';
  switchBtn.setAttribute('role', 'switch');
  switchBtn.setAttribute('aria-checked', String(isLight));
  switchBtn.setAttribute('aria-label', 'Toggle dark or light theme');
  switchBtn.appendChild(el('span', 'switch-thumb'));
  switchBtn.addEventListener('click', () => {
    currentTheme = toggleTheme(currentTheme);
    const nextLight = currentTheme !== THEME_DARK;
    stateLabel.textContent = nextLight ? 'LIGHT' : 'DARK';
    switchBtn.setAttribute('aria-checked', String(nextLight));
    onThemeChange(currentTheme);
  });
  themeMeta.appendChild(switchBtn);
  themeRow.appendChild(themeMeta);
  prefSec.appendChild(themeRow);

  for (const node of extraPreferences) {
    prefSec.appendChild(node);
  }
  frag.appendChild(prefSec);

  if (username || typeof onLogout === 'function') {
    const acctSec = el('section', 'about-section');
    acctSec.appendChild(el('h2', 'about-section-label', 'ACCOUNT'));
    const acctRows = el('div', 'meta-rows');
    const userRow = el('div', 'meta-row');
    userRow.appendChild(el('span', 'meta-key', 'USERNAME'));
    userRow.appendChild(el('span', 'meta-val mono', username || '-'));
    acctRows.appendChild(userRow);
    acctSec.appendChild(acctRows);
    acctSec.appendChild(el('p', 'about-account-note', 'Do not reuse real passwords.'));
    if (typeof onLogout === 'function') {
      const logoutBtn = el('button', 'btn btn-outline btn-full', 'LOG OUT');
      logoutBtn.type = 'button';
      logoutBtn.addEventListener('click', onLogout);
      acctSec.appendChild(logoutBtn);
    }
    frag.appendChild(acctSec);
  }

  return frag;
}
