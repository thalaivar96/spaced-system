import { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import {
  APP_VERSION,
  HARD_RULES,
  LAUNCH_DATE_DISPLAY,
  SPACED_MOTTO,
  SPACED_STATUS,
  SPACED_STATUS_ORDER,
  SPACED_TOKENS,
  formatIndianDate,
  formatTime12Hour,
  type AppRoute,
  type StatusCode,
  type ThemeMode,
} from '../lib/spaced';
import { isAppleDesktop } from '../lib/validation';

interface DashboardViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

export function DashboardView({
  theme,
  onToggleTheme,
  onNavigate,
  onNotify,
}: DashboardViewProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedStatus, setSelectedStatus] = useState<StatusCode>('C');
  const [specimenCount, setSpecimenCount] = useState<number>(1428);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const activeStatus = SPACED_STATUS[selectedStatus];
  const isLight = theme === 'light';
  const coreTokens = SPACED_TOKENS.filter((t) => t.category !== 'semantic');
  const semanticTokens = SPACED_TOKENS.filter((t) => t.category === 'semantic');

  function handleResetCounter() {
    const prev = specimenCount;
    setSpecimenCount(1428);
    onNotify('Reset', 'UNDO', () => setSpecimenCount(prev));
  }

  return (
    <div className="flex flex-col gap-12">
      {/* Hero / Motive Band */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div
          className="flex flex-col justify-between gap-8 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex flex-col gap-5">
            <div className="font-mono-tabular flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              <span>SPECIFICATION</span>
              <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
              <span>{APP_VERSION.toUpperCase()}</span>
              <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
              <span>PURE MONOCHROME</span>
            </div>

            <h1 className="max-w-[16ch] text-[clamp(32px,5vw,52px)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance]">
              Design with subtraction.
            </h1>

            <p className="max-w-[62ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              SPACED is a strict monochrome design and architecture baseline for everyday utilities
              and developer tools. Dark-theme first, zero gradients, zero shadows, zero emojis, and
              identical identity logic across Web and Android.
            </p>

            <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                MOTTO
              </span>
              <p className="font-mono-tabular text-[14px] font-bold tracking-[0.01em] text-[var(--text-primary)]">
                {SPACED_MOTTO}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap bg-[var(--btn-primary-bg)] px-5 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)] active:bg-[var(--btn-primary-press)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              OPEN STUDIO
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
            <a
              href="#hard-rules"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('hard-rules')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex h-[46px] shrink-0 items-center justify-center whitespace-nowrap border border-[var(--border-subtle)] bg-transparent px-5 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              HARD RULES
            </a>
          </div>
        </div>

        {/* Live Theme Visualization Panel */}
        <div
          className="flex flex-col justify-between gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                ACTIVE POLARITY
              </span>
              <span className="text-[20px] font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
                {isLight ? 'LIGHT' : 'DARK'}
              </span>
            </div>
            <StatusBadge code="C" />
          </div>

          {/* Contrast Preview Bar */}
          <div className="flex flex-col gap-3">
            <div
              className="flex h-[56px] items-center justify-between border border-[var(--border-strong)] bg-[var(--bg-base)] px-4"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                CANVAS
              </span>
              <span className="font-mono-tabular text-[13px] text-[var(--text-primary)]">
                {isLight ? '#F4F4F4' : '#0E0E0E'}
              </span>
            </div>
            <div
              className="flex h-[56px] items-center justify-between bg-[var(--btn-primary-bg)] px-4 text-[var(--btn-primary-fg)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
                INVERTED PRIMARY
              </span>
              <span className="font-mono-tabular text-[13px] font-bold">
                {isLight ? '#141414' : '#EAEAEA'}
              </span>
            </div>
          </div>

          {/* Metadata rows */}
          <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                DATE · TIME
              </span>
              <span className="font-mono-tabular text-[12px] text-[var(--text-primary)]">
                {formatIndianDate(now)} · {formatTime12Hour(now)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                GEOMETRY
              </span>
              <span className="font-mono-tabular text-[12px] text-[var(--text-primary)]">
                8PX · 12PX · 0 SHADOW
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                THEME TOGGLE
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={theme === 'light'}
                aria-label="Toggle light theme"
                onClick={onToggleTheme}
                className="relative h-[28px] w-[48px] shrink-0 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] transition-colors duration-100 aria-checked:border-[var(--btn-primary-bg)] aria-checked:bg-[var(--btn-primary-bg)]"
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
        </div>
      </section>

      {/* Color Architecture Visualizer */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
              COLOR ARCHITECTURE
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Active {isLight ? 'Light' : 'Dark'} pure monochrome token values.
            </p>
          </div>
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
            {SPACED_TOKENS.length} TOKENS
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {coreTokens.map((token) => {
            const hex = isLight ? token.light : token.dark;
            return (
              <div
                key={token.name}
                className="flex flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                <div
                  className="h-[52px] w-full border-b border-[var(--border-subtle)]"
                  style={{ backgroundColor: hex }}
                />
                <div className="flex flex-col gap-1 p-3">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                    {token.name}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                    {hex}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">{token.usage}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Muted Semantic Exceptions */}
        <div className="flex flex-col gap-3 pt-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
            MUTED SEMANTIC EXCEPTION (SPARSE, ALWAYS PAIRED WITH LABEL)
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {semanticTokens.map((token) => {
              const hex = isLight ? token.light : token.dark;
              return (
                <div
                  key={token.name}
                  className="flex items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left"
                  style={{ borderRadius: 'var(--radius-control)' }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-5 w-5 shrink-0 border border-[var(--border-subtle)]"
                      style={{ backgroundColor: hex, borderRadius: '4px' }}
                    />
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                        {token.name.replace('SEMANTIC-', '')}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{token.usage}</span>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
                    {hex}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Motive & Hard Rules */}
      <section id="hard-rules" className="flex flex-col gap-5 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
              MOTIVE &amp; HARD BANS
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Every SPACED product obeys six structural constraints before shipping.
            </p>
          </div>
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
            0 EXCEPTIONS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {HARD_RULES.map((item) => (
            <div
              key={item.index}
              className="flex flex-col gap-2 border-b border-[var(--border-subtle)] py-5"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                  {item.index}
                </span>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                  {item.title}
                </h3>
              </div>
              <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                {item.rule}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Formats Specimen */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        <div
          className="flex flex-col justify-between gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              UI FONT · INTER
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              400 · 500 · 600 · 700
            </span>
          </div>
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-[28px] font-bold leading-[1.15] tracking-[0.02em] text-[var(--text-primary)]">
                Aa Bb Cc 123
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                CLEAR · SETTINGS · SIGN IN · ACCOUNT · BOOKMARKS
              </p>
            </div>
            <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              Buttons, navigation items, section headers, and status badges stay ALL UPPERCASE with
              subtle letter spacing. Body text and error explanations remain in terse sentence case.
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
            <span>VOICE: ULTRA-TERSE</span>
            <span className="font-mono-tabular">0 items · Copied · Saved</span>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              DATA FONT · SPACE MONO
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              TABULAR-NUMS
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                TOTAL RUNS
              </span>
              <span className="font-mono-tabular text-[36px] font-bold leading-none text-[var(--text-primary)]">
                {specimenCount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrement sample count"
                onClick={() => setSpecimenCount((c) => Math.max(0, c - 1))}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                <Minus size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Increment sample count"
                onClick={() => setSpecimenCount((c) => c + 1)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                <Plus size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Reset sample count"
                onClick={handleResetCounter}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                <RotateCcw size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[12px] text-[var(--text-secondary)]">
            <span className="font-mono-tabular">
              {LAUNCH_DATE_DISPLAY} · 5:08 PM
            </span>
            <span className="font-mono-tabular text-[var(--text-muted)]">
              {isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]'}
            </span>
          </div>
        </div>
      </section>

      {/* Periodic Table Release Scale */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
              ELEMENTAL STATUS SCALE
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Select a Periodic Table badge to inspect maturity criteria.
            </p>
          </div>
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
            ATOMIC #1 — #10
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {SPACED_STATUS_ORDER.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setSelectedStatus(code)}
              aria-pressed={selectedStatus === code}
              className="cursor-pointer p-1"
            >
              <StatusBadge code={code} showLabel active={selectedStatus === code} />
            </button>
          ))}
        </div>

        <div
          className="grid grid-cols-1 gap-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:grid-cols-12 sm:items-center"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex items-center gap-4 sm:col-span-4">
            <StatusBadge code={activeStatus.code} />
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                {activeStatus.label}
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                ATOMIC #{activeStatus.atomicNumber} · {activeStatus.element.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-3 sm:col-span-8 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <span className="text-[13px] font-medium text-[var(--text-primary)]">
              {activeStatus.description}
            </span>
            <span className="text-[13px] text-[var(--text-secondary)]">
              {activeStatus.criteria}
            </span>
          </div>
        </div>
      </section>

      {/* Studio & Auth Callout Band */}
      <section className="flex flex-col items-start justify-between gap-6 border-t border-[var(--border-subtle)] pt-8 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[14px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
            INSPECT EVERY CONTROL LIVE
          </h2>
          <p className="max-w-[56ch] text-[13px] leading-[1.55] text-[var(--text-secondary)]">
            Open SPACED Studio to test buttons, navigation rails, inputs, modal sheets, status
            badges, splash transitions, and the unified RTDB sign-in card in real time.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-[var(--btn-primary-bg)] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            OPEN STUDIO
          </button>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border border-[var(--border-subtle)] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            AUTH SCREEN
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border border-[var(--border-subtle)] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            ABOUT
          </button>
        </div>
      </section>
    </div>
  );
}
