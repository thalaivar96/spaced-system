import { useState } from 'react';
import { Calendar, ChevronDown, Minus, Plus, RotateCcw, Search, User } from 'lucide-react';
import { SplashOverlay } from '../../components/SplashOverlay';
import { StatusBadge } from '../../components/StatusBadge';
import { AuthCard } from '../AuthView';
import {
  SPACED_STATUS,
  SPACED_STATUS_ORDER,
  formatIndianDate,
  formatTime12Hour,
  type StatusCode,
} from '../../lib/spaced';
import { isAppleDesktop } from '../../lib/validation';

interface ContainersSectionProps {
  cardTitle: string;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

export function ContainersSection({ cardTitle, onNotify }: ContainersSectionProps) {
  const [runs, setRuns] = useState(1428);
  const [sheetSelection, setSheetSelection] = useState('ACCOUNT');

  const resolvedTitle = (cardTitle.trim() || 'CARD HEADER').toUpperCase();

  return (
    <section
      className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      style={{ borderRadius: 'var(--radius-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          03 / CONTAINERS, SHEETS &amp; PANELS
        </h2>
        <button
          type="button"
          onClick={() => onNotify('Saved', 'UNDO', () => onNotify('Reverted'))}
          className="cursor-pointer border border-[var(--border-subtle)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
          style={{ borderRadius: 'var(--radius-control)' }}
        >
          PREVIEW TOAST
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Standard Container Card */}
        <div
          className="flex flex-col justify-between gap-4 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex flex-col gap-2">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
              {resolvedTitle}
            </h3>
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
              TERSE SUBTITLE
            </span>
            <p className="text-[12px] leading-[1.5] text-[var(--text-secondary)]">
              Pure monochrome layout without gradients or drop shadows. Whitespace first,
              occasional 1px divider, 12px radius.
            </p>
          </div>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            ID: 4092 · 25/12/2026 · 5:08 PM
          </span>
        </div>

        {/* Whitespace & Divider Card */}
        <div
          className="flex flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <span className="mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
            WHITESPACE &amp; DIVIDER
          </span>
          <div className="flex flex-col">
            <div className="border-b border-[var(--border-subtle)] py-2.5 text-[12px] text-[var(--text-secondary)]">
              Hierarchical spacing
            </div>
            <div className="border-b border-[var(--border-subtle)] py-2.5 text-[12px] font-semibold text-[var(--text-primary)]">
              Grouping container
            </div>
            <div className="py-2.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
              1px solid border-subtle
            </div>
          </div>
        </div>

        {/* Modal Sheet / Bottom Sheet Preview */}
        <div
          className="flex flex-col gap-3 border border-[var(--border-strong)] bg-[var(--bg-base)] p-4"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
            ACCOUNT OPTIONS
          </span>
          <div className="flex flex-col gap-1">
            {[
              { id: 'ACCOUNT', Icon: User },
              { id: 'CALENDAR', Icon: Calendar },
              { id: 'SEARCH', Icon: Search },
            ].map(({ id, Icon }) => {
              const active = sheetSelection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSheetSelection(id);
                    onNotify(`Selected ${id}`);
                  }}
                  className={`flex h-[34px] cursor-pointer items-center gap-2.5 px-2.5 text-left text-[11px] uppercase tracking-[0.08em] transition-colors duration-100 ${
                    active
                      ? 'bg-[var(--bg-surface-hover)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: 'var(--radius-control)' }}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  <span>{id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* KPI / Metric Display */}
        <div
          className="flex flex-col justify-between gap-4 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              TOTAL RUNS
            </span>
            <span className="font-mono-tabular text-[32px] font-bold leading-none text-[var(--text-primary)]">
              {runs.toLocaleString('en-IN')}
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--semantic-ok)]">
              +12.4%
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Decrement total runs"
              onClick={() => setRuns((r) => Math.max(0, r - 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <Minus size={14} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label="Increment total runs"
              onClick={() => setRuns((r) => r + 1)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <Plus size={14} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label="Reset total runs"
              onClick={() => {
                const prev = runs;
                setRuns(1428);
                onNotify('Reset', 'UNDO', () => setRuns(prev));
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <RotateCcw size={13} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

interface InputsSectionProps {
  onNotify: (message: string) => void;
}

export function InputsSection({ onNotify }: InputsSectionProps) {
  const [textValue, setTextValue] = useState('');
  const [secretValue, setSecretValue] = useState('spaced-key');
  const [showSecret, setShowSecret] = useState(false);
  const [formatValue, setFormatValue] = useState('JSON (.json)');
  const [toggleOn, setToggleOn] = useState(true);
  const [toggleOff, setToggleOff] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<StatusCode>('C');

  return (
    <section
      className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      style={{ borderRadius: 'var(--radius-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          04 / INPUTS, SELECTORS &amp; BADGES
        </h2>
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Text Input & Password */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="studio-sample-input"
              className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]"
            >
              TEXT INPUT
            </label>
            <input
              id="studio-sample-input"
              type="text"
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="ENTER AUTH KEY..."
              className="h-[44px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="studio-sample-secret"
              className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]"
            >
              PASSWORD INPUT WITH INLINE TOGGLE
            </label>
            <div className="relative flex items-center">
              <input
                id="studio-sample-secret"
                type={showSecret ? 'text' : 'password'}
                value={secretValue}
                onChange={(e) => setSecretValue(e.target.value)}
                className="h-[44px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] pr-16 pl-3.5 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                style={{ borderRadius: 'var(--radius-control)' }}
              />
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                className="absolute right-1 h-[36px] cursor-pointer px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                style={{ borderRadius: '6px' }}
              >
                {showSecret ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              ERROR STATE
            </span>
            <input
              type="text"
              readOnly
              value="user.invalid"
              aria-label="Invalid input example"
              className="h-[44px] w-full border border-[var(--semantic-error)] bg-[var(--bg-input)] px-3.5 text-[13px] text-[var(--text-primary)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            />
            <span className="text-[11px] text-[var(--semantic-error)]">Invalid username</span>
          </div>
        </div>

        {/* Select, Switches & Badges */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="studio-sample-select"
              className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]"
            >
              SELECT / DROPDOWN
            </label>
            <div className="relative flex items-center">
              <select
                id="studio-sample-select"
                value={formatValue}
                onChange={(e) => {
                  setFormatValue(e.target.value);
                  onNotify(`Format: ${e.target.value}`);
                }}
                className="h-[44px] w-full cursor-pointer appearance-none border border-[var(--border-subtle)] bg-[var(--bg-input)] pr-10 pl-3.5 text-[13px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                <option value="JSON (.json)">JSON (.json)</option>
                <option value="CSV (.csv)">CSV (.csv)</option>
                <option value="TEXT (.txt)">TEXT (.txt)</option>
              </select>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-3 text-[var(--text-secondary)]"
              />
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              TOGGLE / SWITCH
            </span>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggleOn}
                  aria-label="Toggle sample A"
                  onClick={() => setToggleOn((v) => !v)}
                  className="relative h-[28px] w-[48px] cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] transition-colors duration-100 aria-checked:border-[var(--btn-primary-bg)] aria-checked:bg-[var(--btn-primary-bg)]"
                >
                  <span
                    className={`absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full transition-transform duration-110 ${
                      toggleOn
                        ? 'translate-x-[20px] bg-[var(--btn-primary-fg)]'
                        : 'translate-x-0 bg-[var(--text-secondary)]'
                    }`}
                  />
                </button>
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-primary)]">
                  {toggleOn ? 'ON' : 'OFF'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggleOff}
                  aria-label="Toggle sample B"
                  onClick={() => setToggleOff((v) => !v)}
                  className="relative h-[28px] w-[48px] cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] transition-colors duration-100 aria-checked:border-[var(--btn-primary-bg)] aria-checked:bg-[var(--btn-primary-bg)]"
                >
                  <span
                    className={`absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full transition-transform duration-110 ${
                      toggleOff
                        ? 'translate-x-[20px] bg-[var(--btn-primary-fg)]'
                        : 'translate-x-0 bg-[var(--text-secondary)]'
                    }`}
                  />
                </button>
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                  {toggleOff ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
          </div>

          {/* Periodic Table Status Badges */}
          <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                STATUS BADGES
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {SPACED_STATUS[selectedBadge].badge} · {SPACED_STATUS[selectedBadge].label}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {SPACED_STATUS_ORDER.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedBadge(code)}
                  className="cursor-pointer"
                >
                  <StatusBadge code={code} showLabel active={selectedBadge === code} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ShellAuthSectionProps {
  splashAppName: string;
  onSplashAppNameChange: (value: string) => void;
  onNotify: (message: string) => void;
}

export function ShellAuthSection({
  splashAppName,
  onSplashAppNameChange,
  onNotify,
}: ShellAuthSectionProps) {
  const [replayKey, setReplayKey] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  function triggerReplay() {
    setIsReplaying(true);
    setReplayKey((k) => k + 1);
  }

  return (
    <section
      className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      style={{ borderRadius: 'var(--radius-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          05 / SPLASH SCREEN &amp; UNIFIED AUTH PREVIEW
        </h2>
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {formatIndianDate(new Date())} · {formatTime12Hour(new Date())}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Splash Screen Live Preview */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              SPLASH SCREEN (~500MS, ZERO SPINNER)
            </span>
            <button
              type="button"
              onClick={triggerReplay}
              className="cursor-pointer border border-[var(--border-subtle)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              REPLAY SPLASH
            </button>
          </div>

          <div
            className="relative flex h-[280px] items-center justify-center overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-base)]"
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            <div className="flex select-none flex-col items-center gap-2">
              <span className="text-[clamp(26px,4vw,36px)] font-bold uppercase leading-[1.05] tracking-[0.04em] text-[var(--text-primary)]">
                {(splashAppName.trim() || 'APP NAME').toUpperCase()}
              </span>
              <span className="pl-[0.3em] text-[13px] font-normal uppercase leading-[1.2] tracking-[0.3em] text-[var(--text-secondary)]">
                SPACED
              </span>
            </div>

            {isReplaying ? (
              <SplashOverlay
                key={replayKey}
                contained
                appName={(splashAppName.trim() || 'APP NAME').toUpperCase()}
                durationMs={520}
                onDone={() => setIsReplaying(false)}
              />
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="studio-splash-name"
              className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]"
            >
              SPLASH APP NAME
            </label>
            <input
              id="studio-splash-name"
              type="text"
              maxLength={18}
              value={splashAppName}
              onChange={(e) => onSplashAppNameChange(e.target.value)}
              placeholder="APP NAME"
              className="h-[40px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-[12px] uppercase tracking-[0.06em] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            />
          </div>
        </div>

        {/* Auth Card Live Preview */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              UNIFIED SIGN IN (PREVIEW ONLY)
            </span>
            <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
              NO RTDB WRITE
            </span>
          </div>
          <AuthCard
            previewMode
            onAuthenticated={() => {}}
            onPreviewNotice={(msg) => onNotify(msg)}
          />
        </div>
      </div>
    </section>
  );
}
