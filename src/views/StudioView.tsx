import { useState, type CSSProperties } from 'react';
import {
  Box,
  Compass,
  Layers,
  Lock,
  RotateCcw,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import {
  APP_VERSION,
  SPACED_MOTTO,
  type ThemeMode,
} from '../lib/spaced';
import {
  ButtonsSection,
  NavigationSection,
  type ButtonSimState,
} from './studio/StudioControlsSections';
import {
  ContainersSection,
  InputsSection,
  ShellAuthSection,
} from './studio/StudioSurfacesSections';

type StudioCategory = 'all' | 'buttons' | 'navigation' | 'containers' | 'inputs' | 'shell';
type RadiusPreset = 'default' | 'tight' | 'sharp';

const RADIUS_VALUES: Record<RadiusPreset, { control: string; card: string; label: string }> = {
  default: { control: '8px', card: '12px', label: '8/12PX' },
  tight: { control: '4px', card: '8px', label: '4/8PX' },
  sharp: { control: '0px', card: '0px', label: '0PX' },
};

const CATEGORIES: readonly { id: StudioCategory; label: string; Icon: typeof Layers }[] = [
  { id: 'all', label: 'ALL SHEET', Icon: Layers },
  { id: 'buttons', label: 'BUTTONS', Icon: Square },
  { id: 'navigation', label: 'NAVIGATION', Icon: Compass },
  { id: 'containers', label: 'CONTAINERS', Icon: Box },
  { id: 'inputs', label: 'INPUTS & BADGES', Icon: SlidersHorizontal },
  { id: 'shell', label: 'SPLASH & AUTH', Icon: Lock },
];

interface StudioViewProps {
  globalTheme: ThemeMode;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

export function StudioView({ globalTheme, onNotify }: StudioViewProps) {
  const [category, setCategory] = useState<StudioCategory>('all');
  const [previewThemeOverride, setPreviewThemeOverride] = useState<'sync' | ThemeMode>('sync');
  const [simState, setSimState] = useState<ButtonSimState>('interactive');
  const [radiusPreset, setRadiusPreset] = useState<RadiusPreset>('default');
  const [primaryLabel, setPrimaryLabel] = useState('CONTINUE');
  const [cardTitle, setCardTitle] = useState('CARD HEADER');
  const [splashAppName, setSplashAppName] = useState('APP NAME');

  const effectiveTheme: ThemeMode =
    previewThemeOverride === 'sync' ? globalTheme : previewThemeOverride;

  const previewStyle = {
    '--radius-control': RADIUS_VALUES[radiusPreset].control,
    '--radius-card': RADIUS_VALUES[radiusPreset].card,
  } as CSSProperties;

  function handleResetStudio() {
    const prev = { previewThemeOverride, simState, radiusPreset, primaryLabel, cardTitle, splashAppName };
    setPreviewThemeOverride('sync');
    setSimState('interactive');
    setRadiusPreset('default');
    setPrimaryLabel('CONTINUE');
    setCardTitle('CARD HEADER');
    setSplashAppName('APP NAME');
    onNotify('Reset defaults', 'UNDO', () => {
      setPreviewThemeOverride(prev.previewThemeOverride);
      setSimState(prev.simState);
      setRadiusPreset(prev.radiusPreset);
      setPrimaryLabel(prev.primaryLabel);
      setCardTitle(prev.cardTitle);
      setSplashAppName(prev.splashAppName);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Studio Header Banner (matches Component Sheet top masthead) */}
      <div
        className="flex flex-col gap-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 md:flex-row md:items-center md:justify-between"
        style={{ borderRadius: 'var(--radius-card)' }}
      >
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[clamp(20px,3vw,26px)] font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
            SPACED STUDIO — COMPONENT &amp; THEME SHEET
          </h1>
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
            PURE MONOCHROME · DARK-THEME FIRST · {SPACED_MOTTO.toUpperCase()} · {APP_VERSION.toUpperCase()}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4 border-t border-[var(--border-subtle)] pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <div className="flex flex-col gap-0.5 text-left md:text-right">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
              LIVE PREVIEW
            </span>
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--text-primary)]">
              {effectiveTheme.toUpperCase()} · {RADIUS_VALUES[radiusPreset].label}
            </span>
          </div>
          <StatusBadge code="C" />
        </div>
      </div>

      {/* Real-Time Studio Controls Bar */}
      <div
        className="flex flex-col gap-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
        style={{ borderRadius: 'var(--radius-card)' }}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12 xl:items-end">
          {/* Preview Polarity */}
          <div className="flex flex-col gap-1.5 xl:col-span-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
              STAGE POLARITY
            </span>
            <div
              className="grid grid-cols-3 gap-1 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {(['sync', 'dark', 'light'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={previewThemeOverride === mode}
                  onClick={() => setPreviewThemeOverride(mode)}
                  className={`h-[30px] cursor-pointer text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-100 ${
                    previewThemeOverride === mode
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: '6px' }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Button State Simulator */}
          <div className="flex flex-col gap-1.5 xl:col-span-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
              BUTTON STATE
            </span>
            <select
              aria-label="Button simulation state"
              value={simState}
              onChange={(e) => setSimState(e.target.value as ButtonSimState)}
              className="h-[40px] w-full cursor-pointer border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <option value="interactive">INTERACTIVE</option>
              <option value="hover">FORCE HOVER</option>
              <option value="pressed">FORCE PRESSED</option>
              <option value="disabled">FORCE DISABLED</option>
            </select>
          </div>

          {/* Radius Geometry */}
          <div className="flex flex-col gap-1.5 xl:col-span-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
              RADIUS
            </span>
            <div
              className="grid grid-cols-3 gap-1 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              {(['default', 'tight', 'sharp'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={radiusPreset === r}
                  onClick={() => setRadiusPreset(r)}
                  className={`h-[30px] cursor-pointer text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-100 ${
                    radiusPreset === r
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: '6px' }}
                >
                  {r === 'default' ? '8/12' : r === 'tight' ? '4/8' : '0'}
                </button>
              ))}
            </div>
          </div>

          {/* Live Primary Button Label */}
          <div className="flex flex-col gap-1.5 xl:col-span-2">
            <label
              htmlFor="studio-primary-label"
              className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]"
            >
              BUTTON LABEL
            </label>
            <input
              id="studio-primary-label"
              type="text"
              maxLength={18}
              value={primaryLabel}
              onChange={(e) => setPrimaryLabel(e.target.value)}
              placeholder="CONTINUE"
              className="h-[40px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-[11px] uppercase tracking-[0.08em] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            />
          </div>

          {/* Reset */}
          <div className="flex items-center justify-end xl:col-span-2">
            <button
              type="button"
              onClick={handleResetStudio}
              className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap border border-[var(--border-subtle)] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              RESET
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Grid: Sidebar Rail + Live Preview Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Rail (Desktop) / Compact Grid Tabs (Mobile) */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <div
            className="grid grid-cols-2 gap-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 sm:grid-cols-3 lg:sticky lg:top-[78px] lg:flex lg:flex-col"
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            {CATEGORIES.map(({ id, label, Icon }) => {
              const active = category === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(id)}
                  className={`flex h-[38px] cursor-pointer items-center gap-2.5 px-3 text-left text-[11px] uppercase tracking-[0.08em] transition-colors duration-100 ${
                    active
                      ? 'bg-[var(--bg-surface-hover)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: 'var(--radius-control)' }}
                >
                  <Icon size={15} strokeWidth={1.5} className="shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}

            {category === 'containers' || category === 'all' ? (
              <div className="col-span-2 mt-2 flex flex-col gap-1.5 border-t border-[var(--border-subtle)] px-1 pt-3 sm:col-span-3 lg:col-span-1">
                <label
                  htmlFor="studio-card-title"
                  className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]"
                >
                  CARD TITLE
                </label>
                <input
                  id="studio-card-title"
                  type="text"
                  maxLength={22}
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  className="h-[34px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 text-[11px] uppercase tracking-[0.06em] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                  style={{ borderRadius: 'var(--radius-control)' }}
                />
              </div>
            ) : null}
          </div>
        </aside>

        {/* Live Preview Stage (supports scoped Light/Dark & Radius overrides!) */}
        <div
          data-preview-theme={effectiveTheme}
          style={{ ...previewStyle, borderRadius: 'var(--radius-card)' }}
          className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 text-[var(--text-primary)] transition-colors duration-110 sm:p-6 lg:col-span-9 xl:col-span-10"
        >
          {category === 'all' || category === 'buttons' ? (
            <ButtonsSection
              primaryLabel={primaryLabel}
              simState={simState}
              onNotify={onNotify}
            />
          ) : null}

          {category === 'all' || category === 'navigation' ? (
            <NavigationSection onNotify={onNotify} />
          ) : null}

          {category === 'all' || category === 'containers' ? (
            <ContainersSection cardTitle={cardTitle} onNotify={onNotify} />
          ) : null}

          {category === 'all' || category === 'inputs' ? (
            <InputsSection onNotify={onNotify} />
          ) : null}

          {category === 'all' || category === 'shell' ? (
            <ShellAuthSection
              splashAppName={splashAppName}
              onSplashAppNameChange={setSplashAppName}
              onNotify={onNotify}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
