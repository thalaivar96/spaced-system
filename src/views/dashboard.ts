import { el, clearChildren, createStatusBadge, createSwitchControl } from '../lib/dom';
import { iconArrowRight, iconMinus, iconPlus, iconReset } from '../lib/icons';
import {
  APP_VERSION,
  HARD_RULES,
  LAUNCH_DATE_DISPLAY,
  SPACED_MOTTO,
  SPACED_STATUS,
  SPACED_STATUS_ORDER,
  SPACED_TOKENS,
  STATUS_EXTRAS,
  formatIndianDate,
  formatTime12Hour,
  isAppleDesktop,
  type AppRoute,
  type StatusCode,
  type ThemeMode,
} from '../lib/spaced';

export interface DashboardOptions {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
  onNotify: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

export function renderDashboardView({
  theme,
  onToggleTheme,
  onNavigate,
  onNotify,
}: DashboardOptions): HTMLElement {
  let selectedStatus: StatusCode = 'C';
  let specimenCount = 1428;
  const isLight = theme === 'light';

  const root = el('div', 'stack-lg');

  // 1. Hero / Motive Band
  const heroSection = el('section', 'dash-hero-grid');

  const heroMain = el('div', 'surface-card surface-card-lg dash-hero-main');
  const heroTop = el('div', 'stack-md');

  const heroKicker = el('div', 'hero-kicker mono');
  heroKicker.appendChild(el('span', '', 'SPECIFICATION'));
  heroKicker.appendChild(el('span', 'sep', '·'));
  heroKicker.appendChild(el('span', '', APP_VERSION.toUpperCase()));
  heroKicker.appendChild(el('span', 'sep', '·'));
  heroKicker.appendChild(el('span', '', 'PURE MONOCHROME'));
  heroTop.appendChild(heroKicker);

  heroTop.appendChild(el('h1', 'hero-headline', 'Design with subtraction.'));
  heroTop.appendChild(
    el(
      'p',
      'hero-copy',
      'SPACED is a strict monochrome design and architecture baseline for everyday utilities and developer tools. Dark-theme first, zero gradients, zero shadows, zero emojis, and identical Firestore identity logic across Web and Android.'
    )
  );

  const mottoBand = el('div', 'motto-band');
  mottoBand.appendChild(el('span', 'motto-label', 'MOTTO'));
  mottoBand.appendChild(el('p', 'motto-text mono', SPACED_MOTTO));
  heroTop.appendChild(mottoBand);
  heroMain.appendChild(heroTop);

  const heroActions = el('div', 'row-wrap');
  const openStudioBtn = el('button', 'btn btn-primary');
  openStudioBtn.type = 'button';
  openStudioBtn.appendChild(document.createTextNode('OPEN STUDIO'));
  openStudioBtn.appendChild(iconArrowRight(16));
  openStudioBtn.addEventListener('click', () => onNavigate('studio'));
  heroActions.appendChild(openStudioBtn);

  const hardRulesLink = el('a', 'btn btn-outline', 'HARD RULES');
  hardRulesLink.href = '#hard-rules';
  hardRulesLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('hard-rules')?.scrollIntoView({ behavior: 'smooth' });
  });
  heroActions.appendChild(hardRulesLink);
  heroMain.appendChild(heroActions);
  heroSection.appendChild(heroMain);

  // Active Polarity Panel
  const heroPanel = el('div', 'surface-card surface-card-lg dash-hero-panel');

  const panelHead = el('div', 'row-between');
  const panelTitleWrap = el('div', 'stack-xs');
  panelTitleWrap.appendChild(el('span', 'section-kicker', 'ACTIVE POLARITY'));
  panelTitleWrap.appendChild(el('span', 'about-app-title', isLight ? 'LIGHT' : 'DARK'));
  panelHead.appendChild(panelTitleWrap);
  panelHead.appendChild(createStatusBadge('C'));
  heroPanel.appendChild(panelHead);

  const bars = el('div', 'stack-sm');
  const canvasBar = el('div', 'polarity-bar is-canvas');
  canvasBar.appendChild(el('span', 'meta-key', 'CANVAS'));
  canvasBar.appendChild(el('span', 'mono', isLight ? '#F4F4F4' : '#0E0E0E'));
  bars.appendChild(canvasBar);

  const invertedBar = el('div', 'polarity-bar is-inverted');
  invertedBar.appendChild(el('span', 'polarity-label', 'INVERTED PRIMARY'));
  invertedBar.appendChild(el('span', 'mono', isLight ? '#141414' : '#EAEAEA'));
  bars.appendChild(invertedBar);
  heroPanel.appendChild(bars);

  const metaRows = el('div', 'meta-rows');
  metaRows.style.borderTop = '1px solid var(--border-subtle)';
  metaRows.style.paddingTop = '16px';

  const dateRow = el('div', 'meta-row');
  dateRow.appendChild(el('span', 'meta-key', 'DATE · TIME'));
  const liveClockEl = el(
    'span',
    'meta-val mono',
    `${formatIndianDate(new Date())} · ${formatTime12Hour(new Date())}`
  );
  dateRow.appendChild(liveClockEl);
  metaRows.appendChild(dateRow);

  const geomRow = el('div', 'meta-row');
  geomRow.appendChild(el('span', 'meta-key', 'GEOMETRY'));
  geomRow.appendChild(el('span', 'meta-val mono', '8PX · 12PX · 0 SHADOW'));
  metaRows.appendChild(geomRow);

  const themeRow = el('div', 'theme-toggle-row');
  themeRow.appendChild(el('span', 'meta-key', 'THEME TOGGLE'));
  themeRow.appendChild(
    createSwitchControl({
      checked: isLight,
      ariaLabel: 'Toggle light theme',
      onChange: () => onToggleTheme(),
    })
  );
  metaRows.appendChild(themeRow);
  heroPanel.appendChild(metaRows);
  heroSection.appendChild(heroPanel);
  root.appendChild(heroSection);

  // Live India clock refresh while element is attached
  const clockInterval = window.setInterval(() => {
    if (!document.body.contains(liveClockEl)) {
      window.clearInterval(clockInterval);
      return;
    }
    const now = new Date();
    liveClockEl.textContent = `${formatIndianDate(now)} · ${formatTime12Hour(now)}`;
  }, 15000);

  // 2. Color Architecture Visualizer (Display Only — Zero Copy)
  const colorSection = el('section', 'stack-md');
  const colorHeader = el('div', 'section-header');
  const colorHeadLeft = el('div', 'stack-xs');
  colorHeadLeft.appendChild(el('h2', 'section-title', 'COLOR ARCHITECTURE'));
  colorHeadLeft.appendChild(
    el(
      'p',
      'section-desc',
      `Active ${isLight ? 'Light' : 'Dark'} pure monochrome token values (display only).`
    )
  );
  colorHeader.appendChild(colorHeadLeft);
  colorHeader.appendChild(el('span', 'section-kicker mono', `${SPACED_TOKENS.length} TOKENS`));
  colorSection.appendChild(colorHeader);

  const coreGrid = el('div', 'token-grid');
  for (const token of SPACED_TOKENS.filter((t) => t.category !== 'semantic')) {
    const hex = isLight ? token.light : token.dark;
    const card = el('div', 'token-card');
    const swatch = el('div', 'token-swatch');
    swatch.style.backgroundColor = hex;
    card.appendChild(swatch);
    const meta = el('div', 'token-meta');
    meta.appendChild(el('span', 'token-name', token.name));
    meta.appendChild(el('span', 'token-hex mono', hex));
    meta.appendChild(el('span', 'token-usage', token.usage));
    card.appendChild(meta);
    coreGrid.appendChild(card);
  }
  colorSection.appendChild(coreGrid);

  const semanticWrap = el('div', 'stack-sm');
  semanticWrap.appendChild(
    el('span', 'section-kicker', 'MUTED SEMANTIC EXCEPTION (SPARSE, ALWAYS PAIRED WITH LABEL)')
  );
  const semanticGrid = el('div', 'semantic-grid');
  for (const token of SPACED_TOKENS.filter((t) => t.category === 'semantic')) {
    const hex = isLight ? token.light : token.dark;
    const card = el('div', 'semantic-card');
    const left = el('div', 'row-wrap');
    const chip = el('span', 'semantic-chip');
    chip.style.backgroundColor = hex;
    left.appendChild(chip);
    const labels = el('div', 'stack-xs');
    labels.appendChild(el('span', 'section-title', token.name.replace('SEMANTIC-', '')));
    labels.appendChild(el('span', 'token-usage', token.usage));
    left.appendChild(labels);
    card.appendChild(left);
    card.appendChild(el('span', 'token-hex mono', hex));
    semanticGrid.appendChild(card);
  }
  semanticWrap.appendChild(semanticGrid);
  colorSection.appendChild(semanticWrap);
  root.appendChild(colorSection);

  // 3. Motive & Hard Bans
  const rulesSection = el('section', 'stack-md');
  rulesSection.id = 'hard-rules';
  const rulesHeader = el('div', 'section-header');
  const rulesHeadLeft = el('div', 'stack-xs');
  rulesHeadLeft.appendChild(el('h2', 'section-title', 'MOTIVE & HARD BANS'));
  rulesHeadLeft.appendChild(
    el(
      'p',
      'section-desc',
      'Every SPACED product obeys six structural constraints before shipping.'
    )
  );
  rulesHeader.appendChild(rulesHeadLeft);
  rulesHeader.appendChild(el('span', 'section-kicker mono', '0 EXCEPTIONS'));
  rulesSection.appendChild(rulesHeader);

  const rulesGrid = el('div', 'rules-grid');
  for (const item of HARD_RULES) {
    const ruleItem = el('div', 'rule-item');
    const ruleTop = el('div', 'row-wrap');
    ruleTop.appendChild(el('span', 'section-kicker mono', item.index));
    ruleTop.appendChild(el('h3', 'section-title', item.title));
    ruleItem.appendChild(ruleTop);
    ruleItem.appendChild(el('p', 'section-desc', item.rule));
    rulesGrid.appendChild(ruleItem);
  }
  rulesSection.appendChild(rulesGrid);
  root.appendChild(rulesSection);

  // 4. Typography & Formats Specimen
  const typoSection = el('section', 'two-col-grid');

  const uiCard = el('div', 'surface-card dash-hero-main');
  const uiHead = el('div', 'section-header');
  uiHead.appendChild(el('span', 'section-kicker', 'UI FONT · INTER'));
  uiHead.appendChild(el('span', 'meta-val mono', '400 · 500 · 600 · 700'));
  uiCard.appendChild(uiHead);

  const uiBody = el('div', 'stack-sm');
  uiBody.appendChild(el('p', 'specimen-display', 'Aa Bb Cc 123'));
  uiBody.appendChild(
    el('p', 'meta-key', 'CLEAR · SETTINGS · SIGN IN · ACCOUNT · BOOKMARKS')
  );
  uiBody.appendChild(
    el(
      'p',
      'section-desc',
      'Buttons, navigation items, section headers, and status badges stay ALL UPPERCASE with subtle letter spacing. Body text and error explanations remain in terse sentence case.'
    )
  );
  uiCard.appendChild(uiBody);

  const uiFoot = el('div', 'row-between');
  uiFoot.style.borderTop = '1px solid var(--border-subtle)';
  uiFoot.style.paddingTop = '12px';
  uiFoot.appendChild(el('span', 'section-kicker', 'VOICE: ULTRA-TERSE'));
  uiFoot.appendChild(el('span', 'section-kicker mono', '0 items · Saved · Invalid credentials'));
  uiCard.appendChild(uiFoot);
  typoSection.appendChild(uiCard);

  // Space Mono Tabular Specimen Card
  const dataCard = el('div', 'surface-card dash-hero-main');
  const dataHead = el('div', 'section-header');
  dataHead.appendChild(el('span', 'section-kicker', 'DATA FONT · SPACE MONO'));
  dataHead.appendChild(el('span', 'meta-val mono', 'TABULAR-NUMS'));
  dataCard.appendChild(dataHead);

  const counterRow = el('div', 'row-between');
  const counterWrap = el('div', 'stack-xs');
  counterWrap.appendChild(el('span', 'section-kicker', 'TOTAL RUNS'));
  const counterVal = el('span', 'counter-value mono', specimenCount.toLocaleString('en-IN'));
  counterWrap.appendChild(counterVal);
  counterRow.appendChild(counterWrap);

  const counterBtns = el('div', 'row-wrap');
  const decBtn = el('button', 'icon-btn icon-btn-bordered');
  decBtn.type = 'button';
  decBtn.setAttribute('aria-label', 'Decrement sample count');
  decBtn.appendChild(iconMinus(15));
  decBtn.addEventListener('click', () => {
    specimenCount = Math.max(0, specimenCount - 1);
    counterVal.textContent = specimenCount.toLocaleString('en-IN');
  });

  const incBtn = el('button', 'icon-btn icon-btn-bordered');
  incBtn.type = 'button';
  incBtn.setAttribute('aria-label', 'Increment sample count');
  incBtn.appendChild(iconPlus(15));
  incBtn.addEventListener('click', () => {
    specimenCount += 1;
    counterVal.textContent = specimenCount.toLocaleString('en-IN');
  });

  const rstBtn = el('button', 'icon-btn icon-btn-bordered');
  rstBtn.type = 'button';
  rstBtn.setAttribute('aria-label', 'Reset sample count');
  rstBtn.appendChild(iconReset(14));
  rstBtn.addEventListener('click', () => {
    const prev = specimenCount;
    specimenCount = 1428;
    counterVal.textContent = specimenCount.toLocaleString('en-IN');
    onNotify('Reset', 'UNDO', () => {
      specimenCount = prev;
      counterVal.textContent = specimenCount.toLocaleString('en-IN');
    });
  });

  counterBtns.appendChild(decBtn);
  counterBtns.appendChild(incBtn);
  counterBtns.appendChild(rstBtn);
  counterRow.appendChild(counterBtns);
  dataCard.appendChild(counterRow);

  const dataFoot = el('div', 'row-between');
  dataFoot.style.borderTop = '1px solid var(--border-subtle)';
  dataFoot.style.paddingTop = '12px';
  dataFoot.appendChild(el('span', 'meta-val mono', `${LAUNCH_DATE_DISPLAY} · 5:08 PM`));
  dataFoot.appendChild(
    el('span', 'section-kicker mono', isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]')
  );
  dataCard.appendChild(dataFoot);
  typoSection.appendChild(dataCard);
  root.appendChild(typoSection);

  // 5. Periodic Table Release Scale
  const scaleSection = el('section', 'stack-md');
  const scaleHeader = el('div', 'section-header');
  const scaleLeft = el('div', 'stack-xs');
  scaleLeft.appendChild(el('h2', 'section-title', 'ELEMENTAL STATUS SCALE'));
  scaleLeft.appendChild(
    el('p', 'section-desc', 'Select a Periodic Table badge to inspect maturity criteria.')
  );
  scaleHeader.appendChild(scaleLeft);
  scaleHeader.appendChild(el('span', 'section-kicker mono', 'ATOMIC #1 — #10'));
  scaleSection.appendChild(scaleHeader);

  const badgePicker = el('div', 'row-wrap');
  const detailBox = el('div', 'surface-card status-detail-grid');

  function renderStatusScale(): void {
    clearChildren(badgePicker);
    for (const code of SPACED_STATUS_ORDER) {
      const btn = el('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(selectedStatus === code));
      btn.appendChild(createStatusBadge(code, { showLabel: true, active: selectedStatus === code }));
      btn.addEventListener('click', () => {
        selectedStatus = code;
        renderStatusScale();
      });
      badgePicker.appendChild(btn);
    }

    clearChildren(detailBox);
    const active = SPACED_STATUS[selectedStatus];
    const extras = STATUS_EXTRAS[selectedStatus];
    const left = el('div', 'row-wrap');
    left.appendChild(createStatusBadge(active.code));
    const leftText = el('div', 'stack-xs');
    leftText.appendChild(el('span', 'section-title', active.label));
    leftText.appendChild(
      el(
        'span',
        'section-kicker mono',
        `ATOMIC #${active.atomicNumber} · ${extras.element.toUpperCase()}`
      )
    );
    left.appendChild(leftText);
    detailBox.appendChild(left);

    const right = el('div', 'status-detail-body');
    right.appendChild(el('span', 'meta-val', active.description));
    right.style.textAlign = 'left';
    right.firstElementChild!.setAttribute('style', 'text-align: left; font-weight: 500;');
    right.appendChild(el('span', 'section-desc', extras.criteria));
    detailBox.appendChild(right);
  }

  renderStatusScale();
  scaleSection.appendChild(badgePicker);
  scaleSection.appendChild(detailBox);
  root.appendChild(scaleSection);

  // 6. Studio & Auth Callout Band
  const callout = el('section', 'callout-band');
  const calloutText = el('div', 'stack-xs');
  calloutText.appendChild(el('h2', 'section-title', 'INSPECT EVERY CONTROL LIVE'));
  calloutText.appendChild(
    el(
      'p',
      'section-desc',
      'Open SPACED Studio to test buttons, navigation rails, inputs, modal sheets, status badges, splash transitions, and unified Cloud Firestore REST authentication in real time.'
    )
  );
  callout.appendChild(calloutText);

  const calloutBtns = el('div', 'row-wrap');
  const studioCta = el('button', 'btn btn-primary btn-compact', 'OPEN STUDIO');
  studioCta.type = 'button';
  studioCta.addEventListener('click', () => onNavigate('studio'));
  const authCta = el('button', 'btn btn-outline btn-compact', 'AUTH SCREEN');
  authCta.type = 'button';
  authCta.addEventListener('click', () => onNavigate('auth'));
  const aboutCta = el('button', 'btn btn-outline btn-compact', 'ABOUT');
  aboutCta.type = 'button';
  aboutCta.addEventListener('click', () => onNavigate('settings'));
  calloutBtns.appendChild(studioCta);
  calloutBtns.appendChild(authCta);
  calloutBtns.appendChild(aboutCta);
  callout.appendChild(calloutBtns);
  root.appendChild(callout);

  return root;
}
