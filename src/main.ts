import './styles.css';
import {
  applyTheme,
  clearSession,
  createHashRouter,
  mountSplash,
  readSession,
  readTheme,
  showToast,
  toggleTheme,
  type SpacedSession,
} from '@spaced/core';
import { clearChildren } from './lib/dom';
import { pwaController } from './lib/pwa-install';
import { APP_ROUTES, type AppRoute, type ThemeMode } from './lib/spaced';
import { renderAuthRouteView } from './views/auth';
import { renderDashboardView } from './views/dashboard';
import { renderSettingsView } from './views/settings';
import { createMobileNavDock, renderAppShell } from './views/shell';
import { renderStudioView } from './views/studio';

const rootEl = document.getElementById('app');
if (!rootEl) {
  throw new Error('Root #app element not found.');
}

let theme: ThemeMode = applyTheme(readTheme());
let session: SpacedSession | null = readSession();

mountSplash({
  appName: 'SYSTEM',
  brand: 'SPACED',
  duration: 480,
});

pwaController.init();
pwaController.subscribe(() => render());

const notify = (message: string, actionLabel?: string, onAction?: () => void) => {
  showToast(message, {
    actionLabel: actionLabel ?? '',
    onAction: onAction ?? null,
    duration: actionLabel ? 3600 : 2200,
  });
};

const shellMount = document.createElement('div');
rootEl.appendChild(shellMount);

const router = createHashRouter({
  routes: APP_ROUTES,
  defaultRoute: 'dashboard',
  enableEscapeBack: false,
  onChange: () => {
    const mainEl = shellMount.querySelector('.system-main');
    if (mainEl) mainEl.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
  },
});
router.start();

const mobileDock = createMobileNavDock(
  router.getRoute() as AppRoute,
  (next) => router.navigate(next)
);
rootEl.appendChild(mobileDock.element);

function handleToggleTheme(): void {
  theme = toggleTheme(theme);
  notify(theme === 'light' ? 'Light theme' : 'Dark theme');
  render();
}

function handleAuthenticated(nextSession: SpacedSession): void {
  session = nextSession;
  notify(`Signed in: ${nextSession.username}`);
  router.navigate('dashboard', { force: true });
}

function handleSignOut(): void {
  clearSession();
  session = null;
  notify('Signed out');
  render();
}

async function handleInstallApp(): Promise<void> {
  const accepted = await pwaController.promptInstall();
  if (accepted) {
    notify('App installed');
  }
}

let activeViewCleanup: (() => void) | null = null;

function render(): void {
  if (!rootEl) return;
  if (activeViewCleanup) {
    activeViewCleanup();
    activeViewCleanup = null;
  }
  const route = router.getRoute() as AppRoute;
  let content: HTMLElement;

  if (route === 'studio') {
    content = renderStudioView({
      globalTheme: theme,
      onNotify: notify,
      onRegisterCleanup: (fn) => {
        activeViewCleanup = fn;
      },
    });
  } else if (route === 'auth') {
    content = renderAuthRouteView({
      session,
      onAuthenticated: handleAuthenticated,
      onSignOut: handleSignOut,
      onNavigate: (next) => router.navigate(next),
    });
  } else if (route === 'settings') {
    content = renderSettingsView({
      theme,
      session,
      onThemeChange: (nextTheme) => {
        theme = applyTheme(nextTheme);
        notify(theme === 'light' ? 'Light theme' : 'Dark theme');
        render();
      },
      onSignOut: handleSignOut,
      onNavigate: (next) => router.navigate(next),
      onNotify: (msg) => notify(msg),
    });
  } else {
    content = renderDashboardView({
      theme,
      onToggleTheme: handleToggleTheme,
      onNavigate: (next) => router.navigate(next),
      onNotify: notify,
    });
  }

  clearChildren(shellMount);
  shellMount.appendChild(
    renderAppShell({
      route,
      theme,
      session,
      onNavigate: (next) => router.navigate(next),
      onToggleTheme: handleToggleTheme,
      onInstallApp: () => {
        void handleInstallApp();
      },
      content,
    })
  );
  mobileDock.setActive(route);
}

render();
