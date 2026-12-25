import type { ReactNode } from 'react';
import { Home, Layers, Lock, Moon, Settings, Sun } from 'lucide-react';
import type { AppRoute, ThemeMode } from '../lib/spaced';
import type { SpacedSession } from '../lib/auth';

interface AppShellProps {
  route: AppRoute;
  theme: ThemeMode;
  session: SpacedSession | null;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
  children: ReactNode;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'DASHBOARD',
  studio: 'STUDIO',
  auth: 'AUTH',
  settings: 'SETTINGS',
};

const NAV_ITEMS: readonly { route: AppRoute; label: string; mobileLabel: string; Icon: typeof Home }[] = [
  { route: 'dashboard', label: 'DASHBOARD', mobileLabel: 'HOME', Icon: Home },
  { route: 'studio', label: 'STUDIO', mobileLabel: 'STUDIO', Icon: Layers },
  { route: 'auth', label: 'AUTH', mobileLabel: 'AUTH', Icon: Lock },
  { route: 'settings', label: 'SETTINGS', mobileLabel: 'SETTINGS', Icon: Settings },
];

export function AppShell({
  route,
  theme,
  session,
  onNavigate,
  onToggleTheme,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Pinned Top Header */}
      <header className="sticky top-0 z-30 h-[58px] w-full shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]">
        <div className="mx-auto flex h-full w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Mark: SPACED / APP NAME */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('dashboard');
            }}
            className="inline-flex shrink-0 items-center whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.1em] select-none"
          >
            <span className="font-medium text-[var(--text-secondary)]">SPACED</span>
            <span className="mx-2 font-normal text-[var(--text-muted)]" aria-hidden="true">/</span>
            <span className="text-[var(--text-primary)]">{ROUTE_TITLES[route]}</span>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden h-full items-center gap-6 md:flex">
            {NAV_ITEMS.map(({ route: itemRoute, label }) => {
              const active = route === itemRoute;
              return (
                <button
                  key={itemRoute}
                  type="button"
                  onClick={() => onNavigate(itemRoute)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-full shrink-0 cursor-pointer items-center whitespace-nowrap px-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${
                    active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                  {active ? (
                    <span
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-transparent text-[var(--text-secondary)] transition-colors duration-100 hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {theme === 'dark' ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className={`inline-flex h-9 shrink-0 cursor-pointer items-center whitespace-nowrap border border-[var(--border-subtle)] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] ${
                session ? 'font-mono-tabular' : ''
              }`}
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {session ? session.username : 'SIGN IN'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-[88px] sm:px-6 md:pt-8 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (Thumb-zone first) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-[62px] grid-cols-4">
          {NAV_ITEMS.map(({ route: itemRoute, mobileLabel, Icon }) => {
            const active = route === itemRoute;
            return (
              <button
                key={itemRoute}
                type="button"
                onClick={() => onNavigate(itemRoute)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 transition-colors duration-100 ${
                  active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-medium uppercase tracking-[0.08em] whitespace-nowrap">
                  {mobileLabel}
                </span>
                {active ? (
                  <span
                    className="absolute right-[24%] bottom-1 left-[24%] h-[2px] bg-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
