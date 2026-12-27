import type { SpacedSession } from '@spaced/core';
import { el } from '../lib/dom';
import {
  iconDownload,
  iconHome,
  iconLayers,
  iconLock,
  iconMoon,
  iconSettings,
  iconSun,
} from '../lib/icons';
import { createNavDock, type NavDockHandle } from '../lib/nav-dock';
import { pwaController } from '../lib/pwa-install';
import { formatShortUsername, type AppRoute, type ThemeMode } from '../lib/spaced';

const ROUTE_TITLES: Readonly<Record<AppRoute, string>> = {
  dashboard: 'DASHBOARD',
  studio: 'STUDIO',
  auth: 'AUTH',
  settings: 'SETTINGS',
};

const DESKTOP_NAV: readonly { route: AppRoute; label: string }[] = [
  { route: 'dashboard', label: 'DASHBOARD' },
  { route: 'studio', label: 'STUDIO' },
  { route: 'auth', label: 'AUTH' },
  { route: 'settings', label: 'SETTINGS' },
];

export function createMobileNavDock(
  route: AppRoute,
  onNavigate: (route: AppRoute) => void
): NavDockHandle {
  const dock = createNavDock({
    items: [
      { id: 'dashboard', label: 'HOME', icon: () => iconHome(18) },
      { id: 'studio', label: 'STUDIO', icon: () => iconLayers(18) },
      { id: 'auth', label: 'AUTH', icon: () => iconLock(18) },
      { id: 'settings', label: 'SETTINGS', icon: () => iconSettings(18) },
    ],
    activeId: route,
    ariaLabel: 'Mobile navigation',
    shape: 'pill',
    surface: 'glass',
    useCurrentPage: true,
    onSelect: (id) => onNavigate(id as AppRoute),
  });
  dock.element.classList.add('mobile-bottom-nav');
  return dock;
}

export interface AppShellOptions {
  route: AppRoute;
  theme: ThemeMode;
  session: SpacedSession | null;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
  onInstallApp: () => void;
  content: Node;
}

export function renderAppShell({
  route,
  theme,
  session,
  onNavigate,
  onToggleTheme,
  onInstallApp,
  content,
}: AppShellOptions): HTMLElement {
  const shell = el('div', 'system-shell');

  // Top Header
  const header = el('header', 'system-header');
  const inner = el('div', 'system-header-inner');

  const brandLink = el('a', 'brand-mark');
  brandLink.href = '#/';
  brandLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate('dashboard');
  });
  brandLink.appendChild(el('span', 'spaced', 'SPACED'));
  brandLink.appendChild(el('span', 'sep', '/'));
  brandLink.appendChild(el('span', 'app-name', ROUTE_TITLES[route]));
  inner.appendChild(brandLink);

  // Desktop Navigation
  const nav = el('nav', 'system-nav');
  nav.setAttribute('aria-label', 'Primary navigation');
  for (const item of DESKTOP_NAV) {
    const active = item.route === route;
    const btn = el('button', `system-nav-item${active ? ' is-active' : ''}`, item.label);
    btn.type = 'button';
    if (active) btn.setAttribute('aria-current', 'page');
    btn.addEventListener('click', () => onNavigate(item.route));
    nav.appendChild(btn);
  }
  inner.appendChild(nav);

  // Header Actions
  const actions = el('div', 'system-header-actions');

  const pwaState = pwaController.getState();
  if (!pwaState.isStandalone && pwaState.canPrompt) {
    const installBtn = el('button', 'icon-btn icon-btn-bordered');
    installBtn.type = 'button';
    installBtn.setAttribute('aria-label', 'Install app');
    installBtn.title = 'Install SPACED / SYSTEM';
    installBtn.appendChild(iconDownload(17));
    installBtn.addEventListener('click', onInstallApp);
    actions.appendChild(installBtn);
  }

  const themeBtn = el('button', 'icon-btn');
  themeBtn.type = 'button';
  themeBtn.setAttribute(
    'aria-label',
    theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  );
  themeBtn.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  themeBtn.appendChild(theme === 'dark' ? iconSun(18) : iconMoon(18));
  themeBtn.addEventListener('click', onToggleTheme);
  actions.appendChild(themeBtn);

  const sessionBtn = el(
    'button',
    `system-session-btn${session ? ' is-signed-in' : ''}`
  );
  sessionBtn.type = 'button';
  if (session) {
    sessionBtn.setAttribute('aria-label', `Account: ${session.username}`);
    sessionBtn.title = session.username;
    sessionBtn.appendChild(
      el('span', 'session-label-short mono', formatShortUsername(session.username))
    );
    sessionBtn.appendChild(el('span', 'session-label-full mono', session.username));
  } else {
    sessionBtn.textContent = 'SIGN IN';
  }
  sessionBtn.addEventListener('click', () => onNavigate('auth'));
  actions.appendChild(sessionBtn);

  inner.appendChild(actions);
  header.appendChild(inner);
  shell.appendChild(header);

  // Main Content
  const main = el('main', 'system-main');
  main.appendChild(content);
  shell.appendChild(main);

  return shell;
}
