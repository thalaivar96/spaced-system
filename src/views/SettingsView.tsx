import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { SpacedSession } from '../lib/auth';
import {
  APP_VERSION,
  LAUNCH_DATE_DISPLAY,
  RECOMMENDED_RTDB_RULES,
  SOURCE_REPO_URL,
  SPACED_MOTTO,
  formatHistoryTimestamp,
  type AppRoute,
  type ThemeMode,
} from '../lib/spaced';

interface SettingsViewProps {
  theme: ThemeMode;
  session: SpacedSession | null;
  onToggleTheme: () => void;
  onSignOut: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function SettingsView({
  theme,
  session,
  onToggleTheme,
  onSignOut,
  onNavigate,
}: SettingsViewProps) {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-[22px] font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
          SETTINGS &amp; ABOUT
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Global theme preference, session status, specification metadata, and token export.
        </p>
      </div>

      {/* Section: Identity / About */}
      <section className="border-y border-[var(--border-subtle)] py-6">
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
          ABOUT
        </div>

        <div className="mb-5 flex items-center justify-between gap-4">
          <span className="text-[18px] font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
            SPACED / SYSTEM
          </span>
          <StatusBadge code="C" />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              VERSION
            </span>
            <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
              {APP_VERSION}
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              LAUNCH DATE
            </span>
            <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
              {LAUNCH_DATE_DISPLAY}
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              STATUS
            </span>
            <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
              [ C ] CORE
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              MOTTO
            </span>
            <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
              {SPACED_MOTTO}
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              SOURCE CODE
            </span>
            <a
              href={SOURCE_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] underline underline-offset-3 hover:text-[var(--text-secondary)]"
            >
              SOURCE
            </a>
          </div>
        </div>
      </section>

      {/* Section: Appearance */}
      <section className="border-b border-[var(--border-subtle)] py-6">
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
          APPEARANCE
        </div>

        <div className="flex min-h-[44px] items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-primary)]">
              THEME MODE
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              key: spaced:theme
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular min-w-[44px] text-right text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              {theme === 'light' ? 'LIGHT' : 'DARK'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'light'}
              aria-label="Toggle light theme"
              onClick={onToggleTheme}
              className="relative h-[28px] w-[48px] shrink-0 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-colors duration-100 aria-checked:border-[var(--btn-primary-bg)] aria-checked:bg-[var(--btn-primary-bg)]"
            >
              <span
                className={`absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full transition-transform duration-110 ${
                  theme === 'light'
                    ? 'translate-x-[20px] bg-[var(--btn-primary-fg)]'
                    : 'translate-x-0 bg-[var(--text-secondary)]'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Section: Account */}
      <section className="border-b border-[var(--border-subtle)] py-6">
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
          ACCOUNT
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex min-h-[28px] items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              USERNAME
            </span>
            <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
              {session ? session.username : 'Not signed in'}
            </span>
          </div>
          {session ? (
            <div className="flex min-h-[28px] items-center justify-between gap-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                SIGNED IN AT
              </span>
              <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
                {formatHistoryTimestamp(session.signedInAt)}
              </span>
            </div>
          ) : null}
        </div>

        <p className="mt-3 mb-4 text-[12px] leading-[1.45] text-[var(--text-muted)]">
          Shared SSO key <span className="font-mono-tabular">spaced:session</span>. Logging out
          clears local session only and preserves RTDB records.
        </p>

        <div className="flex flex-wrap gap-2.5">
          {session ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-[42px] cursor-pointer items-center justify-center border border-[var(--border-subtle)] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              LOG OUT
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="inline-flex h-[42px] cursor-pointer items-center justify-center bg-[var(--btn-primary-bg)] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              SIGN IN
            </button>
          )}
        </div>
      </section>

      {/* Section: Baseline RTDB Rules (Display Only) */}
      <section className="py-6">
        <button
          type="button"
          aria-expanded={showRules}
          onClick={() => setShowRules((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
            BASELINE RTDB RULES
          </span>
          {showRules ? (
            <ChevronUp size={16} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
          ) : (
            <ChevronDown size={16} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
          )}
        </button>

        {showRules ? (
          <div className="mt-4">
            <pre
              className="spaced-scroll font-mono-tabular overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-[11px] leading-[1.6] text-[var(--text-secondary)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {RECOMMENDED_RTDB_RULES}
            </pre>
          </div>
        ) : null}
      </section>
    </div>
  );
}
