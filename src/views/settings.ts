import { createAboutContent, type SpacedSession } from '@spaced/core';
import firestoreRulesText from '../../firestore.rules?raw';
import { clearChildren, el } from '../lib/dom';
import { iconChevronDown, iconChevronUp, iconDownload } from '../lib/icons';
import { pwaController } from '../lib/pwa-install';
import {
  APP_VERSION,
  LAUNCH_DATE_DISPLAY,
  SOURCE_REPO_URL,
  SPACED_MOTTO,
  type AppRoute,
  type ThemeMode,
} from '../lib/spaced';

export interface SettingsViewOptions {
  theme: ThemeMode;
  session: SpacedSession | null;
  onThemeChange: (nextTheme: ThemeMode) => void;
  onSignOut: () => void;
  onNavigate: (route: AppRoute) => void;
  onNotify: (message: string) => void;
}

export function renderSettingsView({
  theme,
  session,
  onThemeChange,
  onSignOut,
  onNavigate,
  onNotify,
}: SettingsViewOptions): HTMLElement {
  let showRules = false;
  let showIOSGuide = false;

  const container = el('div', 'settings-container');

  // Top Heading
  const head = el('div', 'stack-xs');
  head.style.marginBottom = '20px';
  head.appendChild(el('h1', 'about-app-title', 'SETTINGS & ABOUT'));
  head.appendChild(
    el(
      'p',
      'section-desc',
      'Global theme preference, Cloud Firestore REST session, PWA installation, and composed Firestore rules.'
    )
  );
  container.appendChild(head);

  // Build Motto + PWA Install blocks inside @spaced/core PREFERENCES
  const mottoRow = el('div', 'meta-row pref-row-group');
  mottoRow.appendChild(el('span', 'meta-key', 'MOTTO'));
  mottoRow.appendChild(el('span', 'meta-val mono', SPACED_MOTTO));

  const pwaBlock = el('div', 'pref-row-group stack-xs');

  function renderPwaControl(): void {
    clearChildren(pwaBlock);
    const pwaState = pwaController.getState();

    const row = el('div', 'row-between');
    const labelGroup = el('div', 'stack-xs');
    labelGroup.appendChild(el('span', 'meta-key', 'INSTALLABLE PWA'));
    labelGroup.appendChild(
      el(
        'span',
        'pref-note mono',
        pwaState.isStandalone
          ? 'Standalone mode active'
          : 'Offline shell · ./manifest.json · ./sw.js'
      )
    );
    row.appendChild(labelGroup);

    if (!pwaState.isStandalone) {
      if (pwaState.canPrompt) {
        const installBtn = el('button', 'btn btn-primary btn-compact');
        installBtn.type = 'button';
        installBtn.appendChild(iconDownload(15));
        installBtn.appendChild(document.createTextNode('INSTALL APP'));
        installBtn.addEventListener('click', async () => {
          const accepted = await pwaController.promptInstall();
          if (accepted) onNotify('App installed');
        });
        row.appendChild(installBtn);
      } else if (pwaState.isIOS) {
        const iosBtn = el('button', 'btn btn-outline btn-compact', 'INSTALL ON IOS');
        iosBtn.type = 'button';
        iosBtn.setAttribute('aria-expanded', String(showIOSGuide));
        iosBtn.addEventListener('click', () => {
          showIOSGuide = !showIOSGuide;
          renderPwaControl();
        });
        row.appendChild(iosBtn);
      } else {
        row.appendChild(el('span', 'status-badge mono', 'READY'));
      }
    }
    pwaBlock.appendChild(row);

    if (showIOSGuide && !pwaState.isStandalone && pwaState.isIOS) {
      const guide = el('div', 'ios-guide');
      guide.appendChild(
        document.createTextNode(
          '1. Tap Share in Safari toolbar. 2. Scroll and tap Add to Home Screen.'
        )
      );
      pwaBlock.appendChild(guide);
    }
  }

  renderPwaControl();
  const unsubscribePwa = pwaController.subscribe(() => {
    if (!document.body.contains(pwaBlock)) {
      unsubscribePwa();
      return;
    }
    renderPwaControl();
  });

  // Render standardized @spaced/core About sections
  const aboutFragment = createAboutContent({
    appTitle: 'SPACED / SYSTEM',
    statusCode: 'C',
    version: APP_VERSION,
    launchDate: LAUNCH_DATE_DISPLAY,
    sourceUrl: SOURCE_REPO_URL,
    theme,
    onThemeChange,
    username: session?.username || '',
    onLogout: session ? onSignOut : null,
    extraPreferences: [mottoRow, pwaBlock],
  });
  container.appendChild(aboutFragment);

  // If signed out, render terse Sign In action inside Account section
  if (!session) {
    const signInRow = el('div', 'about-actions');
    const signInBtn = el('button', 'btn btn-primary btn-full', 'SIGN IN');
    signInBtn.type = 'button';
    signInBtn.addEventListener('click', () => onNavigate('auth'));
    signInRow.appendChild(signInBtn);

    const sections = container.querySelectorAll('.about-section');
    const accountSection = sections[sections.length - 1];
    accountSection?.appendChild(signInRow);
  }

  // Display-Only Composed Firestore Rules Accordion (Zero copy/download buttons)
  const rulesSection = el('section', 'about-section');
  const toggleBtn = el('button', 'row-between');
  toggleBtn.type = 'button';
  toggleBtn.style.width = '100%';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.appendChild(el('span', 'about-section-label', 'COMPOSED FIRESTORE RULES'));
  const iconWrap = el('span');
  iconWrap.appendChild(iconChevronDown(16));
  toggleBtn.appendChild(iconWrap);

  const rulesPanel = el('div');
  rulesPanel.hidden = true;
  const rulesPre = el('pre', 'rules-pre mono', firestoreRulesText.trim());
  rulesPanel.appendChild(rulesPre);

  toggleBtn.addEventListener('click', () => {
    showRules = !showRules;
    toggleBtn.setAttribute('aria-expanded', String(showRules));
    rulesPanel.hidden = !showRules;
    clearChildren(iconWrap);
    iconWrap.appendChild(showRules ? iconChevronUp(16) : iconChevronDown(16));
  });

  rulesSection.appendChild(toggleBtn);
  rulesSection.appendChild(rulesPanel);
  container.appendChild(rulesSection);

  return container;
}
