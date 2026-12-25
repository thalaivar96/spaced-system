import { useState } from 'react';
import {
  Bookmark,
  Calendar,
  ChevronRight,
  Home,
  Search,
  Settings,
  Share,
  User,
} from 'lucide-react';

export type ButtonSimState = 'interactive' | 'hover' | 'pressed' | 'disabled';

interface ButtonsSectionProps {
  primaryLabel: string;
  simState: ButtonSimState;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

export function ButtonsSection({ primaryLabel, simState, onNotify }: ButtonsSectionProps) {
  const [confirmingPurge, setConfirmingPurge] = useState(false);
  const [activeGhost, setActiveGhost] = useState<'cancel' | 'source'>('source');
  const [iconClicks, setIconClicks] = useState(0);

  const label = (primaryLabel.trim() || 'CONTINUE').toUpperCase();

  const simPrimaryClass =
    simState === 'hover'
      ? 'bg-[var(--btn-primary-hover)] text-[var(--btn-primary-fg)]'
      : simState === 'pressed'
        ? 'bg-[var(--btn-primary-press)] text-[var(--btn-primary-fg)]'
        : simState === 'disabled'
          ? 'bg-[var(--btn-disabled-bg)] text-[var(--btn-disabled-fg)] cursor-not-allowed'
          : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] active:bg-[var(--btn-primary-press)]';

  const simOutlineClass =
    simState === 'hover'
      ? 'border-[var(--border-strong)] bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
      : simState === 'pressed'
        ? 'border-[var(--border-strong)] bg-[var(--bg-surface-press)] text-[var(--text-primary)]'
        : simState === 'disabled'
          ? 'border-[var(--border-subtle)] text-[var(--text-muted)] cursor-not-allowed'
          : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] active:bg-[var(--bg-surface-press)]';

  return (
    <section
      className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      style={{ borderRadius: 'var(--radius-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          01 / BUTTONS &amp; ACTIONS
        </h2>
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          STATE: {simState.toUpperCase()}
        </span>
      </div>

      {/* Primary Button + State Matrix */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          PRIMARY BUTTON (INVERTED)
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={simState === 'disabled'}
            onClick={() => onNotify(`${label} triggered`)}
            className={`inline-flex h-[42px] min-w-[148px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap px-6 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${simPrimaryClass}`}
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            {label}
          </button>
          <span
            className="inline-flex h-[36px] items-center bg-[var(--btn-primary-bg)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            DEFAULT
          </span>
          <span
            className="inline-flex h-[36px] items-center bg-[var(--btn-primary-hover)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            HOVER
          </span>
          <span
            className="inline-flex h-[36px] items-center bg-[var(--btn-primary-press)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            PRESSED
          </span>
          <span
            className="inline-flex h-[36px] items-center bg-[var(--btn-disabled-bg)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-disabled-fg)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            DISABLED
          </span>
        </div>
      </div>

      {/* Secondary / Outline Button */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          SECONDARY / OUTLINE BUTTON
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={simState === 'disabled'}
            onClick={() => onNotify('Outline clicked')}
            className={`inline-flex h-[40px] min-w-[148px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border bg-transparent px-5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${simOutlineClass}`}
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            {label === 'CONTINUE' ? 'DEFAULT' : label}
          </button>
          <span
            className="inline-flex h-[36px] items-center border border-[var(--border-strong)] bg-[var(--bg-surface-hover)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            HOVER
          </span>
          <span
            className="inline-flex h-[36px] items-center border border-[var(--border-strong)] bg-[var(--bg-surface-press)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            PRESSED
          </span>
          <span
            className="inline-flex h-[36px] items-center border border-[var(--border-subtle)] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            DISABLED
          </span>
        </div>
      </div>

      {/* Ghost / Borderless */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          GHOST / BORDERLESS BUTTON
        </span>
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => {
              setActiveGhost('cancel');
              onNotify('Cancelled');
            }}
            className={`relative cursor-pointer py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${
              activeGhost === 'cancel'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            CANCEL
            {activeGhost === 'cancel' ? (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--text-primary)]" />
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveGhost('source');
              onNotify('Viewing source');
            }}
            className={`relative cursor-pointer py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${
              activeGhost === 'source'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            VIEW SOURCE
            {activeGhost === 'source' ? (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--text-primary)]" />
            ) : null}
          </button>
        </div>
      </div>

      {/* Icon Action Buttons */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
            ICON ACTION BUTTON (1.5PX STROKE)
          </span>
          {iconClicks > 0 ? (
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {iconClicks} clicks
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { label: 'Next', Icon: ChevronRight },
            { label: 'Search', Icon: Search },
            { label: 'Settings', Icon: Settings },
            { label: 'Share', Icon: Share },
          ].map(({ label: ariaLabel, Icon }) => (
            <button
              key={ariaLabel}
              type="button"
              aria-label={`Sample ${ariaLabel} icon button`}
              onClick={() => {
                setIconClicks((c) => c + 1);
                onNotify(ariaLabel);
              }}
              className="inline-flex h-[40px] w-[40px] cursor-pointer items-center justify-center border border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:bg-[var(--bg-surface-press)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <Icon size={18} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>

      {/* Destructive Action (Muted Exception) */}
      <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          DESTRUCTIVE ACTION (MUTED EXCEPTION — IRREVERSIBLE ONLY)
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setConfirmingPurge(true)}
            className="cursor-pointer py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--semantic-error)] transition-opacity duration-100 hover:opacity-80"
          >
            DELETE RECORD
          </button>

          {confirmingPurge ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmingPurge(false);
                  onNotify('Record purged (demo)', 'UNDO', () => onNotify('Restored'));
                }}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center border border-[var(--semantic-error)] bg-transparent px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--semantic-error)] transition-colors duration-100 hover:bg-[var(--bg-surface-hover)]"
                style={{ borderRadius: 'var(--radius-control)' }}
              >
                CONFIRM PURGE
              </button>
              <button
                type="button"
                onClick={() => setConfirmingPurge(false)}
                className="cursor-pointer px-2 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                KEEP
              </button>
            </div>
          ) : (
            <span
              className="inline-flex h-[38px] items-center border border-[var(--semantic-error)] px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--semantic-error)] opacity-70"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              CONFIRM PURGE
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

interface NavigationSectionProps {
  onNotify: (message: string) => void;
}

const BOTTOM_TABS = [
  { id: 'home', label: 'HOME', Icon: Home },
  { id: 'calendar', label: 'CALENDAR', Icon: Calendar },
  { id: 'search', label: 'SEARCH', Icon: Search },
  { id: 'settings', label: 'SETTINGS', Icon: Settings },
] as const;

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'HOME', Icon: Home },
  { id: 'account', label: 'ACCOUNT', Icon: User },
  { id: 'calendar', label: 'CALENDAR', Icon: Calendar },
  { id: 'search', label: 'SEARCH', Icon: Search },
  { id: 'bookmarks', label: 'BOOKMARKS', Icon: Bookmark },
  { id: 'settings', label: 'SETTINGS', Icon: Settings },
] as const;

const SEGMENT_OPTIONS = ['ALL', 'PENDING', 'ARCHIVED', 'DRAFT'] as const;
const BREADCRUMBS = ['SPACED', 'SETTINGS', 'ACCOUNT', 'SECURITY'] as const;

export function NavigationSection({ onNotify }: NavigationSectionProps) {
  const [bottomTab, setBottomTab] = useState<(typeof BOTTOM_TABS)[number]['id']>('calendar');
  const [sidebarItem, setSidebarItem] = useState<(typeof SIDEBAR_ITEMS)[number]['id']>('account');
  const [segment, setSegment] = useState<(typeof SEGMENT_OPTIONS)[number]>('ALL');
  const [crumbDepth, setCrumbDepth] = useState<number>(4);

  return (
    <section
      className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      style={{ borderRadius: 'var(--radius-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          02 / NAVIGATION &amp; TAB SYSTEMS
        </h2>
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          SINGLE ACTIVE ITEM
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="flex flex-col gap-6 xl:col-span-8">
          {/* Mobile Bottom Navigation Bar Preview */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              MOBILE BOTTOM NAVIGATION BAR (THUMB-ZONE)
            </span>
            <div
              className="grid grid-cols-4 border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2"
              style={{ borderRadius: 'var(--radius-card)' }}
            >
              {BOTTOM_TABS.map(({ id, label, Icon }) => {
                const active = bottomTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setBottomTab(id);
                      onNotify(`Tab: ${label}`);
                    }}
                    className={`relative flex h-[68px] cursor-pointer flex-col items-center justify-center gap-1.5 transition-colors duration-100 ${
                      active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.5} />
                    <span className="text-[10px] font-medium uppercase tracking-[0.06em] whitespace-nowrap">
                      {label}
                    </span>
                    {active ? (
                      <span className="absolute right-[22%] bottom-1.5 left-[22%] h-[2px] bg-[var(--text-primary)]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Segmented Control / Tab Switcher */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              SEGMENTED CONTROL / TAB SWITCHER
            </span>
            <div
              className="grid grid-cols-2 gap-1 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1 sm:grid-cols-4"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {SEGMENT_OPTIONS.map((opt) => {
                const active = segment === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSegment(opt)}
                    className={`h-[34px] cursor-pointer whitespace-nowrap px-3 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${
                      active
                        ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                        : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                    style={{ borderRadius: 'calc(var(--radius-control) - 2px)' }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Breadcrumb Nav */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                COMPACT BREADCRUMB NAV
              </span>
              {crumbDepth < BREADCRUMBS.length ? (
                <button
                  type="button"
                  onClick={() => setCrumbDepth(BREADCRUMBS.length)}
                  className="cursor-pointer text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                >
                  RESTORE
                </button>
              ) : null}
            </div>
            <div
              className="flex flex-wrap items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2.5"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {BREADCRUMBS.slice(0, crumbDepth).map((crumb, idx) => {
                const isLast = idx === crumbDepth - 1;
                return (
                  <span key={crumb} className="inline-flex items-center gap-1.5">
                    {idx > 0 ? (
                      <ChevronRight size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setCrumbDepth(idx + 1)}
                      className={`cursor-pointer text-[11px] uppercase tracking-[0.08em] transition-colors duration-100 ${
                        isLast
                          ? 'font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {crumb}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Vertical Sidebar Rail Preview */}
        <div className="flex flex-col gap-2.5 xl:col-span-4">
          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
            VERTICAL NAVIGATION / SIDEBAR RAIL
          </span>
          <div
            className="flex flex-col gap-1 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2"
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
              const active = sidebarItem === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSidebarItem(id)}
                  className={`flex h-[38px] w-full cursor-pointer items-center gap-3 px-3 text-left text-[11px] uppercase tracking-[0.08em] transition-colors duration-100 ${
                    active
                      ? 'bg-[var(--bg-surface-hover)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: 'var(--radius-control)' }}
                >
                  <Icon size={15} strokeWidth={1.5} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
