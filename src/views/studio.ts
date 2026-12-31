import {
  createFloatingNavBar,
  mountInfinitySpace,
  type FloatingNavShape,
  type FloatingNavSurface,
  type InfinityMode,
  type InfinitySpaceHandle,
} from '@spaced/core';
import { clearChildren, createStatusBadge, createSwitchControl, el } from '../lib/dom';
import {
  readStudioPreferences,
  writeStudioPreferences,
} from '../lib/storage';
import {
  iconBookmark,
  iconBox,
  iconCalendar,
  iconChevronDown,
  iconChevronRight,
  iconCompass,
  iconDotMatrix,
  iconHome,
  iconLayers,
  iconLock,
  iconMinus,
  iconPlus,
  iconReset,
  iconSearch,
  iconSettings,
  iconShare,
  iconSliders,
  iconSquare,
  iconUser,
} from '../lib/icons';
import {
  APP_VERSION,
  RADIUS_PRESETS,
  SPACED_MOTTO,
  SPACED_STATUS,
  SPACED_STATUS_ORDER,
  createDefaultStudioState,
  formatIndianDate,
  formatTime12Hour,
  isAppleDesktop,
  resetStudioVisualDefaults,
  sanitizeUpperLabel,
  type ButtonSimState,
  type RadiusPreset,
  type StatusCode,
  type StudioCategory,
  type StudioState,
  type ThemeMode,
} from '../lib/spaced';

const CATEGORIES: readonly { id: StudioCategory; label: string; icon: () => SVGSVGElement }[] = [
  { id: 'all', label: 'ALL SHEET', icon: () => iconLayers(15) },
  { id: 'buttons', label: 'BUTTONS', icon: () => iconSquare(15) },
  { id: 'navigation', label: 'NAVIGATION', icon: () => iconCompass(15) },
  { id: 'containers', label: 'CONTAINERS', icon: () => iconBox(15) },
  { id: 'inputs', label: 'INPUTS & BADGES', icon: () => iconSliders(15) },
  { id: 'shell', label: 'SPLASH & AUTH', icon: () => iconLock(15) },
  { id: 'infinity', label: 'INFINITY SPACE', icon: () => iconDotMatrix(15) },
];

const BOTTOM_TABS = [
  {
    id: 'home',
    label: 'HOME',
    icon: () => iconHome(18),
  },
  {
    id: 'calendar',
    label: 'CALENDAR',
    icon: () => iconCalendar(18),
  },
  {
    id: 'search',
    label: 'SEARCH',
    icon: () => iconSearch(18),
  },
  {
    id: 'settings',
    label: 'SETTINGS',
    icon: () => iconSettings(18),
  },
] as const;

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'HOME', icon: () => iconHome() },
  { id: 'account', label: 'ACCOUNT', icon: () => iconUser() },
  { id: 'calendar', label: 'CALENDAR', icon: () => iconCalendar(16) },
  { id: 'search', label: 'SEARCH', icon: () => iconSearch() },
  { id: 'bookmarks', label: 'BOOKMARKS', icon: () => iconBookmark(16) },
  { id: 'settings', label: 'SETTINGS', icon: () => iconSettings() },
] as const;

const SEGMENT_OPTIONS = ['ALL', 'PENDING', 'ARCHIVED', 'DRAFT'] as const;
const BREADCRUMBS = ['SPACED', 'SETTINGS', 'ACCOUNT', 'SECURITY'] as const;

export interface StudioViewOptions {
  globalTheme: ThemeMode;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
  onRegisterCleanup?: (cleanup: () => void) => void;
}

export function renderStudioView({
  globalTheme,
  onNotify,
  onRegisterCleanup,
}: StudioViewOptions): HTMLElement {
  let state: StudioState = createDefaultStudioState();
  let dirtyBeforeHydrate = false;

  // Interactive inner preview states
  let confirmingPurge = false;
  let activeGhost: 'cancel' | 'source' = 'source';
  let iconClicks = 0;
  let bottomTab: (typeof BOTTOM_TABS)[number]['id'] = 'calendar';
  let dockShape: FloatingNavShape = 'pill';
  let dockSurface: FloatingNavSurface = 'glass';
  let infinityMode: InfinityMode = 'canvas';
  let activeInfinityHandle: InfinitySpaceHandle | null = null;
  let pendingInfinityMount: {
    mode: InfinityMode;
    shell: HTMLElement;
    hero: HTMLElement | null;
    footer: HTMLElement | null;
    scrollMain: HTMLElement;
  } | null = null;
  let infinityNoteEl: HTMLElement | null = null;

  function disposeInfinity(): void {
    pendingInfinityMount = null;
    if (activeInfinityHandle) {
      activeInfinityHandle.destroy();
      activeInfinityHandle = null;
    }
  }

  onRegisterCleanup?.(disposeInfinity);

  function persistPreferences(): void {
    dirtyBeforeHydrate = true;
    void writeStudioPreferences({
      studioState: state,
      dockShape,
      dockSurface,
      infinityMode,
    });
  }
  let sidebarItem: (typeof SIDEBAR_ITEMS)[number]['id'] = 'account';
  let segment: (typeof SEGMENT_OPTIONS)[number] = 'ALL';
  let crumbDepth = 4;
  let runs = 1428;
  let sheetSelection = 'ACCOUNT';
  let textSample = '';
  let secretSample = 'spaced-key';
  let showSecret = false;
  let formatSample = 'JSON (.json)';
  let toggleA = true;
  let toggleB = false;
  let selectedBadge: StatusCode = 'C';
  let previewAuthMode: 'signin' | 'signup' = 'signin';
  let previewShowPass = false;
  let previewForgotNote = false;

  const root = el('div', 'stack-md');

  // Masthead
  const masthead = el('div', 'surface-card surface-card-lg studio-masthead');
  const mastLeft = el('div', 'stack-xs');
  mastLeft.appendChild(el('h1', 'about-app-title', 'SPACED STUDIO — COMPONENT & THEME SHEET'));
  mastLeft.appendChild(
    el(
      'p',
      'section-kicker mono',
      `PURE MONOCHROME · DARK-THEME FIRST · ${SPACED_MOTTO.toUpperCase()} · ${APP_VERSION.toUpperCase()}`
    )
  );
  masthead.appendChild(mastLeft);

  const mastRight = el('div', 'studio-masthead-meta');
  const previewReadoutWrap = el('div', 'stack-xs');
  previewReadoutWrap.appendChild(el('span', 'motto-label', 'LIVE PREVIEW'));
  const previewReadout = el('span', 'meta-val mono', '');
  previewReadoutWrap.appendChild(previewReadout);
  mastRight.appendChild(previewReadoutWrap);
  mastRight.appendChild(createStatusBadge('C'));
  masthead.appendChild(mastRight);
  root.appendChild(masthead);

  // Controls Bar
  const controlsBar = el('div', 'surface-card');
  const controlsGrid = el('div', 'studio-controls-grid');

  // 1. Stage Polarity
  const polarityGroup = el('div', 'stack-xs');
  polarityGroup.appendChild(el('span', 'motto-label', 'STAGE POLARITY'));
  const polaritySeg = el('div', 'segmented-control');
  polaritySeg.style.backgroundColor = 'var(--bg-base)';
  const polarityButtons = new Map<'sync' | ThemeMode, HTMLButtonElement>();
  for (const mode of ['sync', 'dark', 'light'] as const) {
    const btn = el('button', 'segmented-item', mode.toUpperCase());
    btn.type = 'button';
    btn.addEventListener('click', () => {
      state = { ...state, previewThemeOverride: mode };
      persistPreferences();
      syncStageAppearance();
      syncControlBar();
    });
    polarityButtons.set(mode, btn);
    polaritySeg.appendChild(btn);
  }
  polarityGroup.appendChild(polaritySeg);
  controlsGrid.appendChild(polarityGroup);

  // 2. Button State
  const simGroup = el('div', 'stack-xs');
  simGroup.appendChild(el('span', 'motto-label', 'BUTTON STATE'));
  const simSelectWrap = el('div', 'select-wrap');
  const simSelect = el('select', 'field-select');
  simSelect.setAttribute('aria-label', 'Button simulation state');
  for (const opt of [
    { value: 'interactive', label: 'INTERACTIVE' },
    { value: 'hover', label: 'FORCE HOVER' },
    { value: 'pressed', label: 'FORCE PRESSED' },
    { value: 'disabled', label: 'FORCE DISABLED' },
  ] as const) {
    const o = el('option', '', opt.label);
    o.value = opt.value;
    simSelect.appendChild(o);
  }
  simSelect.value = state.simState;
  simSelect.addEventListener('change', () => {
    state = { ...state, simState: simSelect.value as ButtonSimState };
    persistPreferences();
    renderStageSections();
  });
  simSelectWrap.appendChild(simSelect);
  const simCaret = el('span', 'select-caret');
  simCaret.appendChild(iconChevronDown(15));
  simSelectWrap.appendChild(simCaret);
  simGroup.appendChild(simSelectWrap);
  controlsGrid.appendChild(simGroup);

  // 3. Radius Geometry
  const radiusGroup = el('div', 'stack-xs');
  radiusGroup.appendChild(el('span', 'motto-label', 'RADIUS'));
  const radiusSeg = el('div', 'segmented-control');
  radiusSeg.style.backgroundColor = 'var(--bg-base)';
  const radiusButtons = new Map<RadiusPreset, HTMLButtonElement>();
  for (const preset of ['default', 'tight', 'sharp'] as const) {
    const btn = el(
      'button',
      'segmented-item',
      preset === 'default' ? '8/12' : preset === 'tight' ? '4/8' : '0'
    );
    btn.type = 'button';
    btn.addEventListener('click', () => {
      state = { ...state, radiusPreset: preset };
      persistPreferences();
      syncStageAppearance();
      syncControlBar();
    });
    radiusButtons.set(preset, btn);
    radiusSeg.appendChild(btn);
  }
  radiusGroup.appendChild(radiusSeg);
  controlsGrid.appendChild(radiusGroup);

  // 4. Primary Button Label
  const labelGroup = el('div', 'stack-xs');
  const labelLbl = el('label', 'motto-label', 'BUTTON LABEL');
  labelLbl.setAttribute('for', 'studio-primary-label');
  labelGroup.appendChild(labelLbl);
  const labelInput = document.createElement('input');
  labelInput.id = 'studio-primary-label';
  labelInput.type = 'text';
  labelInput.maxLength = 18;
  labelInput.value = state.primaryLabel;
  labelInput.placeholder = 'CONTINUE';
  labelInput.className = 'field-input';
  labelInput.style.height = '40px';
  labelInput.style.fontSize = '11px';
  labelInput.style.textTransform = 'uppercase';
  labelInput.addEventListener('input', () => {
    state = { ...state, primaryLabel: labelInput.value };
    persistPreferences();
    renderStageSections();
  });
  labelGroup.appendChild(labelInput);
  controlsGrid.appendChild(labelGroup);

  // 5. Reset
  const resetWrap = el('div', 'row-wrap');
  resetWrap.style.justifyContent = 'flex-end';
  const resetBtn = el('button', 'btn btn-outline btn-compact');
  resetBtn.type = 'button';
  resetBtn.appendChild(iconReset(14));
  resetBtn.appendChild(document.createTextNode('RESET'));
  resetBtn.addEventListener('click', () => {
    const prev = { ...state };
    state = resetStudioVisualDefaults(state);
    persistPreferences();
    labelInput.value = state.primaryLabel;
    simSelect.value = state.simState;
    cardTitleInput.value = state.cardTitle;
    syncStageAppearance();
    syncControlBar();
    renderStageSections();
    onNotify('Reset defaults', 'UNDO', () => {
      state = prev;
      persistPreferences();
      labelInput.value = state.primaryLabel;
      simSelect.value = state.simState;
      cardTitleInput.value = state.cardTitle;
      syncStageAppearance();
      syncControlBar();
      renderStageSections();
    });
  });
  resetWrap.appendChild(resetBtn);
  controlsGrid.appendChild(resetWrap);
  controlsBar.appendChild(controlsGrid);
  root.appendChild(controlsBar);

  // Workspace: Sidebar Rail + Stage
  const workspace = el('div', 'studio-workspace');

  const aside = el('aside');
  const rail = el('div', 'sidebar-rail studio-sidebar-sticky');
  const categoryButtons = new Map<StudioCategory, HTMLButtonElement>();
  for (const cat of CATEGORIES) {
    const btn = el('button', 'sidebar-item');
    btn.type = 'button';
    btn.appendChild(cat.icon());
    btn.appendChild(el('span', '', cat.label));
    btn.addEventListener('click', () => {
      state = { ...state, category: cat.id };
      persistPreferences();
      syncSidebar();
      renderStageSections();
    });
    categoryButtons.set(cat.id, btn);
    rail.appendChild(btn);
  }

  const cardTitleBox = el('div', 'stack-xs');
  cardTitleBox.style.padding = '10px 4px 4px';
  cardTitleBox.style.borderTop = '1px solid var(--border-subtle)';
  cardTitleBox.style.marginTop = '6px';
  const cardTitleLabel = el('label', 'motto-label', 'CARD TITLE');
  cardTitleLabel.setAttribute('for', 'studio-card-title');
  cardTitleBox.appendChild(cardTitleLabel);
  const cardTitleInput = document.createElement('input');
  cardTitleInput.id = 'studio-card-title';
  cardTitleInput.type = 'text';
  cardTitleInput.maxLength = 22;
  cardTitleInput.value = state.cardTitle;
  cardTitleInput.className = 'field-input';
  cardTitleInput.style.height = '34px';
  cardTitleInput.style.fontSize = '11px';
  cardTitleInput.style.textTransform = 'uppercase';
  cardTitleInput.addEventListener('input', () => {
    state = { ...state, cardTitle: cardTitleInput.value };
    persistPreferences();
    renderStageSections();
  });
  cardTitleBox.appendChild(cardTitleInput);
  rail.appendChild(cardTitleBox);
  aside.appendChild(rail);
  workspace.appendChild(aside);

  const stage = el('div', 'studio-stage');
  workspace.appendChild(stage);
  root.appendChild(workspace);

  function syncStageAppearance(): void {
    const effectiveTheme =
      state.previewThemeOverride === 'sync' ? globalTheme : state.previewThemeOverride;
    const radius = RADIUS_PRESETS[state.radiusPreset];
    stage.setAttribute('data-preview-theme', effectiveTheme);
    stage.style.setProperty('--radius-control', radius.control);
    stage.style.setProperty('--radius-card', radius.card);
    previewReadout.textContent = `${effectiveTheme.toUpperCase()} · ${radius.label}`;
    syncInfinityPolarityNote();
  }

  function syncInfinityPolarityNote(): void {
    if (!infinityNoteEl) return;
    const mismatch =
      state.previewThemeOverride !== 'sync' && state.previewThemeOverride !== globalTheme;
    infinityNoteEl.hidden = !mismatch;
  }

  function syncControlBar(): void {
    for (const [mode, btn] of polarityButtons.entries()) {
      const active = state.previewThemeOverride === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const [preset, btn] of radiusButtons.entries()) {
      const active = state.radiusPreset === preset;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function syncSidebar(): void {
    for (const [id, btn] of categoryButtons.entries()) {
      const active = state.category === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    cardTitleBox.hidden = state.category !== 'all' && state.category !== 'containers';
  }

  function openDemoSheet(): void {
    const backdrop = el('div', 'sheet-backdrop');
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'studio-sheet-title');

    const panel = el('div', 'sheet-panel stack-sm');
    const title = el('h3', 'sheet-title', 'MODAL SHEET PREVIEW');
    title.id = 'studio-sheet-title';
    panel.appendChild(title);
    panel.appendChild(
      el(
        'p',
        'section-desc',
        'Single elevation surface with 12px radius, 1px solid border-strong outline, and keyboard Escape dismissal.'
      )
    );
    const closeBtn = el('button', 'btn btn-primary btn-full', 'CLOSE SHEET');
    closeBtn.type = 'button';

    const closeSheet = () => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet();
    };

    closeBtn.addEventListener('click', closeSheet);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSheet();
    });
    document.addEventListener('keydown', onKeyDown);

    panel.appendChild(closeBtn);
    backdrop.appendChild(panel);
    document.body.appendChild(backdrop);
    closeBtn.focus();
  }

  function renderButtonsSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '01 / BUTTONS & ACTIONS'));
    head.appendChild(el('span', 'section-kicker mono', `STATE: ${state.simState.toUpperCase()}`));
    sec.appendChild(head);

    const resolvedPrimary = sanitizeUpperLabel(state.primaryLabel, 'CONTINUE', 18);
    const simClass =
      state.simState === 'hover'
        ? ' btn-sim-hover'
        : state.simState === 'pressed'
          ? ' btn-sim-pressed'
          : '';

    // Primary
    const primWrap = el('div', 'stack-xs');
    primWrap.appendChild(el('span', 'motto-label', 'PRIMARY BUTTON (INVERTED)'));
    const primRow = el('div', 'row-wrap');
    const livePrimary = el('button', `btn btn-primary btn-compact${simClass}`, resolvedPrimary);
    livePrimary.type = 'button';
    livePrimary.disabled = state.simState === 'disabled';
    livePrimary.addEventListener('click', () => onNotify(`${resolvedPrimary} triggered`));
    primRow.appendChild(livePrimary);

    for (const [lbl, bg, fg] of [
      ['DEFAULT', 'var(--btn-primary-bg)', 'var(--btn-primary-fg)'],
      ['HOVER', 'var(--btn-primary-hover)', 'var(--btn-primary-fg)'],
      ['PRESSED', 'var(--btn-primary-press)', 'var(--btn-primary-fg)'],
      ['DISABLED', 'var(--btn-disabled-bg)', 'var(--btn-disabled-fg)'],
    ] as const) {
      const chip = el('span', 'studio-state-chip', lbl);
      chip.style.backgroundColor = bg;
      chip.style.color = fg;
      primRow.appendChild(chip);
    }
    primWrap.appendChild(primRow);
    sec.appendChild(primWrap);

    // Outline
    const outWrap = el('div', 'stack-xs');
    outWrap.appendChild(el('span', 'motto-label', 'SECONDARY / OUTLINE BUTTON'));
    const outRow = el('div', 'row-wrap');
    const liveOutline = el(
      'button',
      `btn btn-outline btn-compact${simClass}`,
      resolvedPrimary === 'CONTINUE' ? 'DEFAULT' : resolvedPrimary
    );
    liveOutline.type = 'button';
    liveOutline.disabled = state.simState === 'disabled';
    liveOutline.addEventListener('click', () => onNotify('Outline clicked'));
    outRow.appendChild(liveOutline);

    for (const [lbl, bg, border, fg] of [
      ['HOVER', 'var(--bg-surface-hover)', 'var(--border-strong)', 'var(--text-primary)'],
      ['PRESSED', 'var(--bg-surface-press)', 'var(--border-strong)', 'var(--text-primary)'],
      ['DISABLED', 'transparent', 'var(--border-subtle)', 'var(--text-muted)'],
    ] as const) {
      const chip = el('span', 'studio-state-chip', lbl);
      chip.style.backgroundColor = bg;
      chip.style.border = `1px solid ${border}`;
      chip.style.color = fg;
      outRow.appendChild(chip);
    }
    outWrap.appendChild(outRow);
    sec.appendChild(outWrap);

    // Ghost
    const ghostWrap = el('div', 'stack-xs');
    ghostWrap.appendChild(el('span', 'motto-label', 'GHOST / BORDERLESS BUTTON'));
    const ghostRow = el('div', 'row-wrap');
    ghostRow.style.gap = '20px';

    const ghostBtns = new Map<'cancel' | 'source', HTMLButtonElement>();
    const syncGhostBtns = () => {
      for (const [id, b] of ghostBtns.entries()) {
        b.classList.toggle('is-active', activeGhost === id);
      }
    };

    for (const [id, lbl, note] of [
      ['cancel', 'CANCEL', 'Cancelled'],
      ['source', 'VIEW SOURCE', 'Viewing source'],
    ] as const) {
      const btn = el(
        'button',
        `ghost-tab-btn${activeGhost === id ? ' is-active' : ''}`,
        lbl
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        activeGhost = id;
        syncGhostBtns();
        onNotify(note);
      });
      ghostBtns.set(id, btn);
      ghostRow.appendChild(btn);
    }
    ghostWrap.appendChild(ghostRow);
    sec.appendChild(ghostWrap);

    // Icon Action Buttons
    const iconWrap = el('div', 'stack-xs');
    const iconHead = el('div', 'row-between');
    iconHead.appendChild(el('span', 'motto-label', 'ICON ACTION BUTTON (1.5PX STROKE)'));
    const iconCountBadge = el(
      'span',
      'section-kicker mono',
      iconClicks > 0 ? `${iconClicks} clicks` : ''
    );
    iconHead.appendChild(iconCountBadge);
    iconWrap.appendChild(iconHead);

    const iconRow = el('div', 'row-wrap');
    for (const [lbl, ico] of [
      ['Next', () => iconChevronRight(18)],
      ['Search', () => iconSearch()],
      ['Settings', () => iconSettings()],
      ['Share', () => iconShare(18)],
    ] as const) {
      const btn = el('button', 'icon-btn icon-btn-bordered');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Sample ${lbl} icon button`);
      btn.appendChild(ico());
      btn.addEventListener('click', () => {
        iconClicks += 1;
        iconCountBadge.textContent = `${iconClicks} clicks`;
        onNotify(lbl);
      });
      iconRow.appendChild(btn);
    }
    iconWrap.appendChild(iconRow);
    sec.appendChild(iconWrap);

    // Destructive Action
    const dangerWrap = el('div', 'stack-xs');
    dangerWrap.style.borderTop = '1px solid var(--border-subtle)';
    dangerWrap.style.paddingTop = '16px';
    dangerWrap.appendChild(
      el('span', 'motto-label', 'DESTRUCTIVE ACTION (MUTED EXCEPTION — IRREVERSIBLE ONLY)')
    );
    const dangerRow = el('div', 'row-wrap');

    const renderDangerRow = () => {
      clearChildren(dangerRow);
      const delBtn = el('button', 'btn-danger-ghost', 'DELETE RECORD');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        confirmingPurge = true;
        renderDangerRow();
      });
      dangerRow.appendChild(delBtn);

      if (confirmingPurge) {
        const confirmBtn = el('button', 'btn btn-danger btn-chip', 'CONFIRM PURGE');
        confirmBtn.type = 'button';
        confirmBtn.addEventListener('click', () => {
          confirmingPurge = false;
          renderDangerRow();
          onNotify('Record purged (demo)', 'UNDO', () => onNotify('Restored'));
        });
        dangerRow.appendChild(confirmBtn);

        const keepBtn = el('button', 'btn-ghost', 'KEEP');
        keepBtn.type = 'button';
        keepBtn.addEventListener('click', () => {
          confirmingPurge = false;
          renderDangerRow();
        });
        dangerRow.appendChild(keepBtn);
      } else {
        const previewDanger = el('span', 'studio-state-chip', 'CONFIRM PURGE');
        previewDanger.style.border = '1px solid var(--semantic-error)';
        previewDanger.style.color = 'var(--semantic-error)';
        previewDanger.style.opacity = '0.7';
        dangerRow.appendChild(previewDanger);
      }
    };

    renderDangerRow();
    dangerWrap.appendChild(dangerRow);
    sec.appendChild(dangerWrap);

    return sec;
  }

  function renderNavigationSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '02 / NAVIGATION & TAB SYSTEMS'));
    head.appendChild(el('span', 'section-kicker mono', 'SINGLE ACTIVE ITEM'));
    sec.appendChild(head);

    const grid = el('div', 'studio-nav-grid');
    const left = el('div', 'stack-md');

    // Fixed Icon-Over-Label Floating Dock Prototype (Studio Preview Only)
    const bottomWrap = el('div', 'stack-xs');
    const bottomHead = el('div', 'row-between');
    bottomHead.appendChild(el('span', 'motto-label', 'MOBILE BOTTOM NAVIGATION BAR (PREVIEW)'));
    bottomWrap.appendChild(bottomHead);

    const dockControls = el('div', 'studio-dock-controls');

    const shapeGrp = el('div', 'stack-xs');
    shapeGrp.appendChild(el('span', 'motto-label', 'SHAPE'));
    const shapeSeg = el('div', 'segmented-control');
    shapeSeg.style.backgroundColor = 'var(--bg-base)';
    const shapeBtns = new Map<'spaced' | 'pill', HTMLButtonElement>();
    for (const val of ['spaced', 'pill'] as const) {
      const btn = el('button', 'segmented-item', val.toUpperCase());
      btn.type = 'button';
      btn.addEventListener('click', () => {
        dockShape = val;
        persistPreferences();
        syncDockPreview();
      });
      shapeBtns.set(val, btn);
      shapeSeg.appendChild(btn);
    }
    shapeGrp.appendChild(shapeSeg);
    dockControls.appendChild(shapeGrp);

    const surfaceGrp = el('div', 'stack-xs');
    surfaceGrp.appendChild(el('span', 'motto-label', 'SURFACE'));
    const surfaceSeg = el('div', 'segmented-control');
    surfaceSeg.style.backgroundColor = 'var(--bg-base)';
    const surfaceBtns = new Map<'solid' | 'glass', HTMLButtonElement>();
    for (const val of ['solid', 'glass'] as const) {
      const btn = el('button', 'segmented-item', val.toUpperCase());
      btn.type = 'button';
      btn.addEventListener('click', () => {
        dockSurface = val;
        persistPreferences();
        syncDockPreview();
      });
      surfaceBtns.set(val, btn);
      surfaceSeg.appendChild(btn);
    }
    surfaceGrp.appendChild(surfaceSeg);
    dockControls.appendChild(surfaceGrp);

    bottomWrap.appendChild(dockControls);

    const bottomStage = el('div', 'studio-dock-stage');

    // Pure monochrome backdrop lines so translucent glass blur is clearly visible
    const glassBackdrop = el('div', 'studio-dock-backdrop');
    glassBackdrop.setAttribute('aria-hidden', 'true');
    const rowTop = el('div', 'studio-dock-backdrop-row mono');
    rowTop.appendChild(el('span', '', 'SPACED / SYSTEM'));
    rowTop.appendChild(el('span', '', 'V1.4.0'));
    const rowMid = el('div', 'studio-dock-backdrop-row is-muted mono');
    rowMid.appendChild(el('span', '', 'MONOCHROME'));
    rowMid.appendChild(el('span', '', '27/12/2026'));
    const rowBot = el('div', 'studio-dock-backdrop-row mono');
    rowBot.appendChild(el('span', '', 'ZERO GRADIENTS'));
    rowBot.appendChild(el('span', '', 'SOLID / GLASS'));
    glassBackdrop.appendChild(rowTop);
    glassBackdrop.appendChild(el('div', 'studio-dock-backdrop-block'));
    glassBackdrop.appendChild(rowMid);
    glassBackdrop.appendChild(el('div', 'studio-dock-backdrop-block'));
    glassBackdrop.appendChild(rowBot);
    bottomStage.appendChild(glassBackdrop);

    const dock = createFloatingNavBar({
      items: BOTTOM_TABS,
      activeId: bottomTab,
      ariaLabel: 'Studio bottom navigation preview',
      shape: dockShape,
      surface: dockSurface,
      onSelect: (id) => {
        bottomTab = id as (typeof BOTTOM_TABS)[number]['id'];
        const selected = BOTTOM_TABS.find((t) => t.id === id);
        if (selected) onNotify(`Tab: ${selected.label}`);
      },
    });
    bottomStage.appendChild(dock.element);
    bottomWrap.appendChild(bottomStage);
    left.appendChild(bottomWrap);

    const syncDockPreview = () => {
      dock.setShape(dockShape);
      dock.setSurface(dockSurface);
      bottomStage.classList.toggle('has-glass-backdrop', dockSurface === 'glass');

      for (const [val, btn] of shapeBtns.entries()) {
        const active = val === dockShape;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
      for (const [val, btn] of surfaceBtns.entries()) {
        const active = val === dockSurface;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    };
    syncDockPreview();

    // Segmented Control
    const segWrap = el('div', 'stack-xs');
    segWrap.appendChild(el('span', 'motto-label', 'SEGMENTED CONTROL / TAB SWITCHER'));
    const seg = el('div', 'segmented-control');
    seg.style.backgroundColor = 'var(--bg-base)';
    const segButtons = new Map<(typeof SEGMENT_OPTIONS)[number], HTMLButtonElement>();
    const syncSegButtons = () => {
      for (const [optKey, b] of segButtons.entries()) {
        const active = segment === optKey;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
    };
    for (const opt of SEGMENT_OPTIONS) {
      const active = segment === opt;
      const btn = el('button', `segmented-item${active ? ' is-active' : ''}`, opt);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.addEventListener('click', () => {
        segment = opt;
        syncSegButtons();
      });
      segButtons.set(opt, btn);
      seg.appendChild(btn);
    }
    segWrap.appendChild(seg);
    left.appendChild(segWrap);

    // Breadcrumbs
    const crumbWrap = el('div', 'stack-xs');
    const crumbHead = el('div', 'row-between studio-crumb-head');
    crumbHead.appendChild(el('span', 'motto-label', 'COMPACT BREADCRUMB NAV'));
    const restoreBtn = el('button', 'auth-link', 'RESTORE');
    restoreBtn.type = 'button';
    restoreBtn.addEventListener('click', () => {
      crumbDepth = BREADCRUMBS.length;
      renderBreadcrumbs();
    });
    crumbHead.appendChild(restoreBtn);
    crumbWrap.appendChild(crumbHead);

    const crumbNav = el('div', 'breadcrumb-nav');
    crumbNav.style.backgroundColor = 'var(--bg-base)';
    const renderBreadcrumbs = () => {
      restoreBtn.hidden = crumbDepth >= BREADCRUMBS.length;
      clearChildren(crumbNav);
      BREADCRUMBS.slice(0, crumbDepth).forEach((crumb, idx) => {
        if (idx > 0) {
          const sep = el('span', 'breadcrumb-sep');
          sep.appendChild(iconChevronRight(12));
          crumbNav.appendChild(sep);
        }
        const isLast = idx === crumbDepth - 1;
        const btn = el(
          'button',
          isLast ? 'breadcrumb-current' : 'ghost-tab-btn',
          crumb
        );
        btn.type = 'button';
        btn.style.padding = '0';
        btn.addEventListener('click', () => {
          crumbDepth = idx + 1;
          renderBreadcrumbs();
        });
        crumbNav.appendChild(btn);
      });
    };
    renderBreadcrumbs();
    crumbWrap.appendChild(crumbNav);
    left.appendChild(crumbWrap);
    grid.appendChild(left);

    // Vertical Sidebar Rail Preview
    const right = el('div', 'stack-xs');
    right.appendChild(el('span', 'motto-label', 'VERTICAL NAVIGATION / SIDEBAR RAIL'));
    const railPreview = el('div', 'sidebar-rail');
    railPreview.style.backgroundColor = 'var(--bg-base)';
    const railButtons = new Map<(typeof SIDEBAR_ITEMS)[number]['id'], HTMLButtonElement>();
    const syncRailButtons = () => {
      for (const [id, b] of railButtons.entries()) {
        const active = sidebarItem === id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
    };
    for (const item of SIDEBAR_ITEMS) {
      const active = sidebarItem === item.id;
      const btn = el('button', `sidebar-item${active ? ' is-active' : ''}`);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.appendChild(item.icon());
      btn.appendChild(el('span', '', item.label));
      btn.addEventListener('click', () => {
        sidebarItem = item.id;
        syncRailButtons();
      });
      railButtons.set(item.id, btn);
      railPreview.appendChild(btn);
    }
    right.appendChild(railPreview);
    grid.appendChild(right);

    sec.appendChild(grid);
    return sec;
  }

  function renderContainersSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '03 / CONTAINERS, SHEETS & PANELS'));
    const headActions = el('div', 'row-wrap');
    const sheetTrigger = el('button', 'btn btn-outline btn-compact', 'OPEN MODAL SHEET');
    sheetTrigger.type = 'button';
    sheetTrigger.addEventListener('click', openDemoSheet);
    const toastTrigger = el('button', 'btn btn-outline btn-compact', 'PREVIEW TOAST');
    toastTrigger.type = 'button';
    toastTrigger.addEventListener('click', () =>
      onNotify('Saved', 'UNDO', () => onNotify('Reverted'))
    );
    headActions.appendChild(sheetTrigger);
    headActions.appendChild(toastTrigger);
    head.appendChild(headActions);
    sec.appendChild(head);

    const grid = el('div', 'studio-cards-grid');

    // Card 1: Standard Container
    const card1 = el('div', 'studio-inner-card');
    const c1Top = el('div', 'stack-xs');
    c1Top.appendChild(el('h3', 'card-header', sanitizeUpperLabel(state.cardTitle, 'CARD HEADER')));
    c1Top.appendChild(el('span', 'card-subtitle', 'TERSE SUBTITLE'));
    c1Top.appendChild(
      el(
        'p',
        'section-desc',
        'Pure monochrome layout without gradients or drop shadows. Whitespace first, occasional 1px divider, 12px radius.'
      )
    );
    card1.appendChild(c1Top);
    card1.appendChild(el('span', 'section-kicker mono', 'ID: 4092 · 26/12/2026 · 5:08 PM'));
    grid.appendChild(card1);

    // Card 2: Whitespace & Divider
    const card2 = el('div', 'studio-inner-card');
    card2.appendChild(el('span', 'motto-label', 'WHITESPACE & DIVIDER'));
    const divRows = el('div', 'stack-xs');
    const r1 = el('div', 'section-desc', 'Hierarchical spacing');
    r1.style.paddingBottom = '10px';
    r1.style.borderBottom = '1px solid var(--border-subtle)';
    const r2 = el('div', 'section-title', 'Grouping container');
    r2.style.textTransform = 'none';
    r2.style.letterSpacing = '0';
    r2.style.paddingBottom = '10px';
    r2.style.borderBottom = '1px solid var(--border-subtle)';
    const r3 = el('div', 'section-kicker mono', '1px solid border-subtle');
    divRows.appendChild(r1);
    divRows.appendChild(r2);
    divRows.appendChild(r3);
    card2.appendChild(divRows);
    grid.appendChild(card2);

    // Card 3: Sheet Preview Options
    const card3 = el('div', 'studio-inner-card is-strong');
    card3.appendChild(el('span', 'section-title', 'ACCOUNT OPTIONS'));
    const optsWrap = el('div', 'stack-xs');
    for (const opt of [
      { id: 'ACCOUNT', icon: () => iconUser() },
      { id: 'CALENDAR', icon: () => iconCalendar(15) },
      { id: 'SEARCH', icon: () => iconSearch() },
    ] as const) {
      const active = sheetSelection === opt.id;
      const btn = el('button', `sidebar-item${active ? ' is-active' : ''}`);
      btn.type = 'button';
      btn.appendChild(opt.icon());
      btn.appendChild(el('span', '', opt.id));
      btn.addEventListener('click', () => {
        sheetSelection = opt.id;
        onNotify(`Selected ${opt.id}`);
        renderStageSections();
      });
      optsWrap.appendChild(btn);
    }
    card3.appendChild(optsWrap);
    grid.appendChild(card3);

    // Card 4: Tabular KPI Counter
    const card4 = el('div', 'studio-inner-card');
    const c4Top = el('div', 'stack-xs');
    c4Top.appendChild(el('span', 'motto-label', 'TOTAL RUNS'));
    const runsVal = el('span', 'counter-value mono', runs.toLocaleString('en-IN'));
    c4Top.appendChild(runsVal);
    const delta = el('span', 'mono', '+12.4%');
    delta.style.fontSize = '11px';
    delta.style.color = 'var(--semantic-ok)';
    c4Top.appendChild(delta);
    card4.appendChild(c4Top);

    const kpiBtns = el('div', 'row-wrap');
    const dBtn = el('button', 'icon-btn icon-btn-bordered');
    dBtn.type = 'button';
    dBtn.setAttribute('aria-label', 'Decrement total runs');
    dBtn.appendChild(iconMinus(14));
    dBtn.addEventListener('click', () => {
      runs = Math.max(0, runs - 1);
      runsVal.textContent = runs.toLocaleString('en-IN');
    });
    const iBtn = el('button', 'icon-btn icon-btn-bordered');
    iBtn.type = 'button';
    iBtn.setAttribute('aria-label', 'Increment total runs');
    iBtn.appendChild(iconPlus(14));
    iBtn.addEventListener('click', () => {
      runs += 1;
      runsVal.textContent = runs.toLocaleString('en-IN');
    });
    const rsBtn = el('button', 'icon-btn icon-btn-bordered');
    rsBtn.type = 'button';
    rsBtn.setAttribute('aria-label', 'Reset total runs');
    rsBtn.appendChild(iconReset(13));
    rsBtn.addEventListener('click', () => {
      const prev = runs;
      runs = 1428;
      runsVal.textContent = runs.toLocaleString('en-IN');
      onNotify('Reset', 'UNDO', () => {
        runs = prev;
        runsVal.textContent = runs.toLocaleString('en-IN');
      });
    });
    kpiBtns.appendChild(dBtn);
    kpiBtns.appendChild(iBtn);
    kpiBtns.appendChild(rsBtn);
    card4.appendChild(kpiBtns);
    grid.appendChild(card4);

    sec.appendChild(grid);
    return sec;
  }

  function renderInputsSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '04 / INPUTS, SELECTORS & BADGES'));
    head.appendChild(
      el('span', 'section-kicker mono', isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]')
    );
    sec.appendChild(head);

    const cols = el('div', 'two-col-grid');

    // Left column: inputs
    const left = el('div', 'stack-md');

    const textGrp = el('div', 'field-group');
    const textLbl = el('label', 'field-label', 'TEXT INPUT');
    textLbl.setAttribute('for', 'studio-sample-input');
    textGrp.appendChild(textLbl);
    const textIn = document.createElement('input');
    textIn.id = 'studio-sample-input';
    textIn.type = 'text';
    textIn.className = 'field-input';
    textIn.placeholder = 'ENTER AUTH KEY...';
    textIn.value = textSample;
    textIn.addEventListener('input', () => {
      textSample = textIn.value;
    });
    textGrp.appendChild(textIn);
    left.appendChild(textGrp);

    const passGrp = el('div', 'field-group');
    const passLbl = el('label', 'field-label', 'PASSWORD INPUT WITH INLINE TOGGLE');
    passLbl.setAttribute('for', 'studio-sample-secret');
    passGrp.appendChild(passLbl);
    const passWrap = el('div', 'field-input-wrap');
    const passIn = document.createElement('input');
    passIn.id = 'studio-sample-secret';
    passIn.type = showSecret ? 'text' : 'password';
    passIn.className = 'field-input has-toggle';
    passIn.value = secretSample;
    passIn.addEventListener('input', () => {
      secretSample = passIn.value;
    });
    const togglePass = el('button', 'field-toggle', showSecret ? 'HIDE' : 'SHOW');
    togglePass.type = 'button';
    togglePass.addEventListener('click', () => {
      showSecret = !showSecret;
      passIn.type = showSecret ? 'text' : 'password';
      togglePass.textContent = showSecret ? 'HIDE' : 'SHOW';
    });
    passWrap.appendChild(passIn);
    passWrap.appendChild(togglePass);
    passGrp.appendChild(passWrap);
    left.appendChild(passGrp);

    const errGrp = el('div', 'field-group');
    errGrp.appendChild(el('span', 'field-label', 'ERROR STATE'));
    const errIn = document.createElement('input');
    errIn.type = 'text';
    errIn.readOnly = true;
    errIn.value = 'user.invalid';
    errIn.setAttribute('aria-label', 'Invalid input example');
    errIn.className = 'field-input is-error';
    errGrp.appendChild(errIn);
    errGrp.appendChild(el('span', 'field-error-text', 'Invalid username'));
    left.appendChild(errGrp);
    cols.appendChild(left);

    // Right column: select, switches, badges
    const right = el('div', 'stack-md');

    const selGrp = el('div', 'field-group');
    const selLbl = el('label', 'field-label', 'SELECT / DROPDOWN');
    selLbl.setAttribute('for', 'studio-sample-select');
    selGrp.appendChild(selLbl);
    const selWrap = el('div', 'select-wrap');
    const sel = document.createElement('select');
    sel.id = 'studio-sample-select';
    sel.className = 'field-select';
    for (const val of ['JSON (.json)', 'CSV (.csv)', 'TEXT (.txt)']) {
      const o = el('option', '', val);
      o.value = val;
      sel.appendChild(o);
    }
    sel.value = formatSample;
    sel.addEventListener('change', () => {
      formatSample = sel.value;
      onNotify(`Format: ${formatSample}`);
    });
    selWrap.appendChild(sel);
    const caret = el('span', 'select-caret');
    caret.appendChild(iconChevronDown(15));
    selWrap.appendChild(caret);
    selGrp.appendChild(selWrap);
    right.appendChild(selGrp);

    // Switches
    const swGrp = el('div', 'stack-sm');
    swGrp.appendChild(el('span', 'field-label', 'TOGGLE / SWITCH'));
    const swRow = el('div', 'row-wrap');
    swRow.style.gap = '24px';

    const makeLabeledSwitch = (initial: boolean, label: string, onSet: (v: boolean) => void) => {
      const holder = el('div', 'row-wrap');
      const stateTxt = el('span', 'theme-toggle-state mono', initial ? 'ON' : 'OFF');
      stateTxt.style.textAlign = 'left';
      holder.appendChild(
        createSwitchControl({
          checked: initial,
          ariaLabel: label,
          onChange: (next) => {
            onSet(next);
            stateTxt.textContent = next ? 'ON' : 'OFF';
          },
        })
      );
      holder.appendChild(stateTxt);
      return holder;
    };

    swRow.appendChild(makeLabeledSwitch(toggleA, 'Toggle sample A', (v) => (toggleA = v)));
    swRow.appendChild(makeLabeledSwitch(toggleB, 'Toggle sample B', (v) => (toggleB = v)));
    swGrp.appendChild(swRow);
    right.appendChild(swGrp);

    // Badges
    const badgeGrp = el('div', 'stack-sm');
    badgeGrp.style.borderTop = '1px solid var(--border-subtle)';
    badgeGrp.style.paddingTop = '14px';
    const badgeHead = el('div', 'row-between');
    badgeHead.appendChild(el('span', 'field-label', 'STATUS BADGES'));
    const activeMeta = SPACED_STATUS[selectedBadge];
    badgeHead.appendChild(
      el('span', 'section-kicker mono', `${activeMeta.badge} · ${activeMeta.label}`)
    );
    badgeGrp.appendChild(badgeHead);

    const badgeList = el('div', 'row-wrap');
    for (const code of SPACED_STATUS_ORDER) {
      const btn = el('button');
      btn.type = 'button';
      btn.appendChild(createStatusBadge(code, { showLabel: true, active: selectedBadge === code }));
      btn.addEventListener('click', () => {
        selectedBadge = code;
        renderStageSections();
      });
      badgeList.appendChild(btn);
    }
    badgeGrp.appendChild(badgeList);
    right.appendChild(badgeGrp);
    cols.appendChild(right);

    sec.appendChild(cols);
    return sec;
  }

  function renderShellAuthSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '05 / SPLASH SCREEN & UNIFIED AUTH PREVIEW'));
    head.appendChild(
      el(
        'span',
        'section-kicker mono',
        `${formatIndianDate(new Date())} · ${formatTime12Hour(new Date())}`
      )
    );
    sec.appendChild(head);

    const cols = el('div', 'two-col-grid');

    // Contained Splash Screen Preview
    const splashCol = el('div', 'stack-sm');
    const splashHead = el('div', 'row-between');
    splashHead.appendChild(el('span', 'motto-label', 'SPLASH SCREEN (~500MS, ZERO SPINNER)'));
    const replayBtn = el('button', 'btn btn-outline btn-compact', 'REPLAY SPLASH');
    replayBtn.type = 'button';
    splashHead.appendChild(replayBtn);
    splashCol.appendChild(splashHead);

    const splashBox = el('div', 'splash-preview-box');
    const splashStack = el('div', 'splash-stack');
    const splashAppTitle = el(
      'div',
      'splash-app',
      sanitizeUpperLabel(state.splashAppName, 'APP NAME', 18)
    );
    splashStack.appendChild(splashAppTitle);
    splashStack.appendChild(el('div', 'splash-brand', 'SPACED'));
    splashBox.appendChild(splashStack);
    splashCol.appendChild(splashBox);

    replayBtn.addEventListener('click', () => {
      const overlay = el('div', 'splash splash-contained');
      const stack = el('div', 'splash-stack');
      stack.appendChild(
        el('div', 'splash-app', sanitizeUpperLabel(state.splashAppName, 'APP NAME', 18))
      );
      stack.appendChild(el('div', 'splash-brand', 'SPACED'));
      overlay.appendChild(stack);
      splashBox.appendChild(overlay);
      window.setTimeout(() => {
        overlay.classList.add('is-leaving');
        window.setTimeout(() => overlay.remove(), 130);
      }, 480);
    });

    const splashInputGrp = el('div', 'stack-xs');
    const splashLbl = el('label', 'motto-label', 'SPLASH APP NAME');
    splashLbl.setAttribute('for', 'studio-splash-name');
    splashInputGrp.appendChild(splashLbl);
    const splashIn = document.createElement('input');
    splashIn.id = 'studio-splash-name';
    splashIn.type = 'text';
    splashIn.maxLength = 18;
    splashIn.value = state.splashAppName;
    splashIn.placeholder = 'APP NAME';
    splashIn.className = 'field-input';
    splashIn.addEventListener('input', () => {
      state = { ...state, splashAppName: splashIn.value };
      persistPreferences();
      splashAppTitle.textContent = sanitizeUpperLabel(state.splashAppName, 'APP NAME', 18);
    });
    splashInputGrp.appendChild(splashIn);
    splashCol.appendChild(splashInputGrp);
    cols.appendChild(splashCol);

    // Non-Mutating Unified Auth Card Preview
    const authCol = el('div', 'stack-sm');
    const authTop = el('div', 'row-between');
    authTop.appendChild(el('span', 'motto-label', 'UNIFIED SIGN IN (PREVIEW ONLY)'));
    authTop.appendChild(el('span', 'section-kicker mono', 'NO FIRESTORE WRITE'));
    authCol.appendChild(authTop);

    const previewCard = el('div', 'auth-card');
    previewCard.style.maxWidth = '100%';
    const cardHead = el('div', 'auth-header');
    const kicker = el('div', 'auth-kicker');
    kicker.appendChild(document.createTextNode('SPACED'));
    kicker.appendChild(el('span', 'slash', '/'));
    kicker.appendChild(document.createTextNode('AUTH'));
    cardHead.appendChild(kicker);
    cardHead.appendChild(
      el('h3', 'auth-title', previewAuthMode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN')
    );
    cardHead.appendChild(
      el(
        'p',
        'auth-subtitle',
        previewAuthMode === 'signup'
          ? 'CHOOSE A SPACED USERNAME AND PASSWORD'
          : 'ENTER YOUR SPACED CREDENTIALS'
      )
    );
    previewCard.appendChild(cardHead);

    const previewForm = el('form', 'auth-form');
    previewForm.noValidate = true;

    const uGrp = el('div', 'field-group');
    uGrp.appendChild(el('span', 'field-label', 'USERNAME'));
    const uIn = document.createElement('input');
    uIn.type = 'text';
    uIn.className = 'field-input';
    uIn.placeholder = 'username';
    uIn.setAttribute('aria-label', 'Preview username');
    uGrp.appendChild(uIn);
    previewForm.appendChild(uGrp);

    const pGrp = el('div', 'field-group');
    pGrp.appendChild(el('span', 'field-label', 'PASSWORD'));
    const pWrap = el('div', 'field-input-wrap');
    const pIn = document.createElement('input');
    pIn.type = previewShowPass ? 'text' : 'password';
    pIn.className = 'field-input has-toggle';
    pIn.placeholder = previewAuthMode === 'signup' ? 'min 6 characters' : '••••••••••••';
    pIn.setAttribute('aria-label', 'Preview password');
    const pToggle = el('button', 'field-toggle', previewShowPass ? 'HIDE' : 'SHOW');
    pToggle.type = 'button';
    pToggle.addEventListener('click', () => {
      previewShowPass = !previewShowPass;
      pIn.type = previewShowPass ? 'text' : 'password';
      pToggle.textContent = previewShowPass ? 'HIDE' : 'SHOW';
    });
    pWrap.appendChild(pIn);
    pWrap.appendChild(pToggle);
    pGrp.appendChild(pWrap);
    previewForm.appendChild(pGrp);

    const pMeta = el('div', 'auth-meta-row');
    if (previewAuthMode === 'signin') {
      const forgot = el('button', 'auth-link', 'FORGOT PASSWORD?');
      forgot.type = 'button';
      forgot.addEventListener('click', () => {
        previewForgotNote = true;
        renderStageSections();
      });
      pMeta.appendChild(forgot);
    } else {
      pMeta.appendChild(el('span', 'auth-security-note', 'Do not reuse real passwords.'));
    }
    pMeta.appendChild(
      el('span', 'auth-shortcut mono', isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]')
    );
    previewForm.appendChild(pMeta);

    if (previewForgotNote) {
      previewForm.appendChild(
        el('p', 'auth-message', 'Reset managed manually. Contact admin.')
      );
    }

    const pActions = el('div', 'auth-actions');
    const subBtn = el(
      'button',
      'btn btn-primary',
      previewAuthMode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN'
    );
    subBtn.type = 'submit';
    const swBtn = el(
      'button',
      'btn btn-outline',
      previewAuthMode === 'signup' ? 'BACK TO SIGN IN' : 'CREATE AN ACCOUNT'
    );
    swBtn.type = 'button';
    swBtn.addEventListener('click', () => {
      previewAuthMode = previewAuthMode === 'signin' ? 'signup' : 'signin';
      previewForgotNote = false;
      renderStageSections();
    });
    pActions.appendChild(subBtn);
    pActions.appendChild(swBtn);
    previewForm.appendChild(pActions);

    previewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      onNotify(
        previewAuthMode === 'signup'
          ? 'Preview mode: account creation disabled'
          : 'Preview mode: sign in disabled'
      );
    });

    previewCard.appendChild(previewForm);
    previewCard.appendChild(
      el('div', 'auth-footer mono', `SESSION: SECURE · ${APP_VERSION.toUpperCase()}`)
    );
    authCol.appendChild(previewCard);
    cols.appendChild(authCol);

    sec.appendChild(cols);
    return sec;
  }

  function renderInfinitySpaceSection(): HTMLElement {
    const sec = el('section', 'studio-section');
    const head = el('div', 'section-header');
    head.appendChild(el('h2', 'section-title', '06 / INFINITY SPACE'));
    head.appendChild(el('span', 'section-kicker mono', 'OPT-IN · V1.5.0'));
    sec.appendChild(head);

    const toolbar = el('div', 'row-between');
    toolbar.style.flexWrap = 'wrap';
    toolbar.style.gap = '12px';

    const modeGroup = el('div', 'row-wrap');
    modeGroup.style.gap = '10px';
    modeGroup.style.alignItems = 'center';
    modeGroup.appendChild(el('span', 'motto-label', 'MODE'));

    const modeSeg = el('div', 'segmented-control');
    modeSeg.style.backgroundColor = 'var(--bg-base)';
    for (const mode of ['canvas', 'frame'] as const) {
      const active = infinityMode === mode;
      const btn = el('button', `segmented-item${active ? ' is-active' : ''}`, mode.toUpperCase());
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.addEventListener('click', () => {
        if (infinityMode === mode) return;
        infinityMode = mode;
        persistPreferences();
        renderStageSections();
        onNotify(`InfinitySpace: ${mode.toUpperCase()}`);
      });
      modeSeg.appendChild(btn);
    }
    modeGroup.appendChild(modeSeg);
    toolbar.appendChild(modeGroup);

    const noteEl = el('span', 'section-kicker mono', 'Canvas dots follow global theme toggle');
    infinityNoteEl = noteEl;
    syncInfinityPolarityNote();
    toolbar.appendChild(noteEl);
    sec.appendChild(toolbar);

    const shell = el('div', 'studio-infinity-shell');
    const header = el('div', 'top-header studio-infinity-header');
    const brand = el('div', 'auth-kicker');
    brand.style.margin = '0';
    brand.appendChild(document.createTextNode('SPACED'));
    brand.appendChild(el('span', 'slash', '/'));
    brand.appendChild(document.createTextNode('INFINITY'));
    header.appendChild(brand);
    header.appendChild(createStatusBadge('C'));
    shell.appendChild(header);

    const main = el('div', 'page-main studio-infinity-main');
    let heroEl: HTMLElement | null = null;
    let footerEl: HTMLElement | null = null;

    if (infinityMode === 'canvas') {
      const primaryCard = el('div', 'card studio-inner-card');
      const top = el('div', 'stack-xs');
      top.appendChild(el('span', 'motto-label', 'INFINITYSPACE-CANVAS'));
      top.appendChild(el('h3', 'card-header', 'FROSTED SURFACE OVER HALFTONE MATRIX'));
      top.appendChild(
        el(
          'p',
          'section-desc',
          'Staggered monochrome dot matrix rendered on an opt-in backdrop canvas behind translucent cards and header.'
        )
      );
      primaryCard.appendChild(top);
      primaryCard.appendChild(
        el('span', 'section-kicker mono', `DEFAULT MODE · ${formatIndianDate(new Date())} · 18PX GRID`)
      );
      const actions = el('div', 'row-wrap');
      const actPrimary = el('button', 'btn btn-primary btn-compact', 'CONTINUE');
      actPrimary.type = 'button';
      actPrimary.addEventListener('click', () => onNotify('InfinitySpace canvas action'));
      const actOutline = el('button', 'btn btn-outline btn-compact', 'INSPECT');
      actOutline.type = 'button';
      actOutline.addEventListener('click', () => onNotify('Backdrop canvas active'));
      actions.appendChild(actPrimary);
      actions.appendChild(actOutline);
      primaryCard.appendChild(actions);
      main.appendChild(primaryCard);

      const surfaceCard = el('div', 'studio-inner-card');
      surfaceCard.setAttribute('data-infinity-surface', '');
      surfaceCard.appendChild(el('span', 'motto-label', 'SCROLLABLE LAYER · [DATA-INFINITY-SURFACE]'));
      surfaceCard.appendChild(
        el(
          'p',
          'section-desc',
          'Scroll inside this preview viewport to shift the diagonal wave phase smoothly across the halftone grid.'
        )
      );
      surfaceCard.appendChild(
        el('span', 'section-kicker mono', 'ZERO GRADIENTS · PURE MONOCHROME · OPT-IN ONLY')
      );
      main.appendChild(surfaceCard);

      const tailCard = el('div', 'studio-inner-card');
      tailCard.setAttribute('data-infinity-surface', '');
      tailCard.appendChild(el('span', 'motto-label', 'LIFECYCLE'));
      tailCard.appendChild(
        el(
          'p',
          'section-desc',
          'Destroy disposes requestAnimationFrame, ResizeObserver, and MutationObserver immediately on route change.'
        )
      );
      tailCard.appendChild(el('span', 'section-kicker mono', 'REDUCED-MOTION SAFE'));
      main.appendChild(tailCard);
    } else {
      heroEl = el('div', 'infinity-frame-hero studio-infinity-hero');
      heroEl.appendChild(el('span', 'motto-label', 'INFINITYSPACE-FRAME'));
      heroEl.appendChild(el('h3', 'studio-infinity-hero-title', 'MONOCHROME HALFTONE FRAME'));
      heroEl.appendChild(
        el(
          'p',
          'studio-infinity-hero-copy',
          'Full-bleed halftone matrix anchors the hero and fades seamlessly into solid base ground for reading clarity.'
        )
      );
      main.appendChild(heroEl);

      const body = el('div', 'studio-infinity-body');
      body.appendChild(el('span', 'motto-label', 'SOLID CONTENT REGION'));
      body.appendChild(
        el(
          'p',
          'section-desc',
          'Body copy sits on opaque --bg-base with zero translucency overhead while hero and footer carry the dot-matrix echo.'
        )
      );
      body.appendChild(el('span', 'section-kicker mono', 'BG: #0E0E0E / #F4F4F4 · 1PX DIVIDERS'));
      main.appendChild(body);

      footerEl = el('div', 'infinity-frame-footer studio-infinity-footer');
      footerEl.appendChild(el('span', 'motto-label', 'HALFTONE FOOTER ECHO'));
      footerEl.appendChild(el('span', 'section-kicker mono', `V1.5.0 · SPACED`));
      main.appendChild(footerEl);
    }

    shell.appendChild(main);
    sec.appendChild(shell);

    pendingInfinityMount = {
      mode: infinityMode,
      shell,
      hero: heroEl,
      footer: footerEl,
      scrollMain: main,
    };

    return sec;
  }

  function renderStageSections(): void {
    disposeInfinity();
    infinityNoteEl = null;

    const scrollHost = stage.closest('.system-main') as HTMLElement | null;
    const prevY = scrollHost ? scrollHost.scrollTop : window.scrollY;
    const prevX = scrollHost ? scrollHost.scrollLeft : window.scrollX;
    const prevHeight = stage.offsetHeight;
    if (prevHeight > 0) {
      stage.style.minHeight = `${prevHeight}px`;
    }

    const cat = state.category;
    const nextSections: HTMLElement[] = [];
    if (cat === 'all' || cat === 'buttons') nextSections.push(renderButtonsSection());
    if (cat === 'all' || cat === 'navigation') nextSections.push(renderNavigationSection());
    if (cat === 'all' || cat === 'containers') nextSections.push(renderContainersSection());
    if (cat === 'all' || cat === 'inputs') nextSections.push(renderInputsSection());
    if (cat === 'all' || cat === 'shell') nextSections.push(renderShellAuthSection());
    if (cat === 'all' || cat === 'infinity') nextSections.push(renderInfinitySpaceSection());

    stage.replaceChildren(...nextSections);
    if (pendingInfinityMount) {
      const mountSpec = pendingInfinityMount;
      pendingInfinityMount = null;
      activeInfinityHandle = mountInfinitySpace(mountSpec);
    }
    stage.style.minHeight = '';
    if (scrollHost) {
      if (scrollHost.scrollTop !== prevY || scrollHost.scrollLeft !== prevX) {
        scrollHost.scrollTo({ top: prevY, left: prevX, behavior: 'auto' });
      }
    } else if (window.scrollY !== prevY || window.scrollX !== prevX) {
      window.scrollTo({ top: prevY, left: prevX, behavior: 'auto' });
    }
  }

  syncStageAppearance();
  syncControlBar();
  syncSidebar();
  renderStageSections();

  void readStudioPreferences().then((saved) => {
    if (dirtyBeforeHydrate || !root.isConnected) return;
    state = saved.studioState;
    dockShape = saved.dockShape;
    dockSurface = saved.dockSurface;
    infinityMode = saved.infinityMode;
    labelInput.value = state.primaryLabel;
    simSelect.value = state.simState;
    cardTitleInput.value = state.cardTitle;
    syncStageAppearance();
    syncControlBar();
    syncSidebar();
    renderStageSections();
  });

  return root;
}
