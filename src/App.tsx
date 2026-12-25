import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SplashOverlay } from './components/SplashOverlay';
import { ToastBar, type ToastState } from './components/ToastBar';
import { clearSession, readSession, type SpacedSession } from './lib/auth';
import {
  applyTheme,
  parseHashRoute,
  readTheme,
  toggleTheme,
  type AppRoute,
  type ThemeMode,
} from './lib/spaced';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import { SettingsView } from './views/SettingsView';
import { StudioView } from './views/StudioView';

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined' ? 'dashboard' : parseHashRoute(window.location.hash)
  );
  const [theme, setTheme] = useState<ThemeMode>(() => applyTheme(readTheme()));
  const [session, setSession] = useState<SpacedSession | null>(() => readSession());
  const [showSplash, setShowSplash] = useState<boolean>(() => !shouldSkipSplash());
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(1);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const notify = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = toastSeqRef.current++;
      setToast({ id, message, actionLabel, onAction });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        toastTimerRef.current = null;
      }, actionLabel ? 3600 : 2200);
    },
    []
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const hash = next === 'dashboard' ? '#/' : `#/${next}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = toggleTheme(current);
      notify(next === 'light' ? 'Light theme' : 'Dark theme');
      return next;
    });
  }, [notify]);

  const handleAuthenticated = useCallback(
    (nextSession: SpacedSession) => {
      setSession(nextSession);
      notify(`Signed in: ${nextSession.username}`);
      navigate('dashboard');
    },
    [navigate, notify]
  );

  const handleSignOut = useCallback(() => {
    clearSession();
    setSession(null);
    notify('Signed out');
  }, [notify]);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      {showSplash ? <SplashOverlay appName="DASHBOARD" durationMs={480} onDone={handleSplashDone} /> : null}

      <AppShell
        route={route}
        theme={theme}
        session={session}
        onNavigate={navigate}
        onToggleTheme={handleToggleTheme}
      >
        {route === 'dashboard' ? (
          <DashboardView
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onNavigate={navigate}
            onNotify={notify}
          />
        ) : null}

        {route === 'studio' ? (
          <StudioView globalTheme={theme} onNotify={notify} />
        ) : null}

        {route === 'auth' ? (
          <AuthView
            session={session}
            onAuthenticated={handleAuthenticated}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        ) : null}

        {route === 'settings' ? (
          <SettingsView
            theme={theme}
            session={session}
            onToggleTheme={handleToggleTheme}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        ) : null}
      </AppShell>

      <ToastBar toast={toast} onDismiss={dismissToast} />
    </>
  );
}
