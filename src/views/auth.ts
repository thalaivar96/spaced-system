import {
  FIRESTORE_PROJECT_ID,
  SESSION_STORAGE_KEY,
  createAuthView,
  type SpacedSession,
} from '@spaced/core';
import { el } from '../lib/dom';
import { APP_VERSION, formatSpacedTimestamp, type AppRoute } from '../lib/spaced';

export interface AuthViewOptions {
  session: SpacedSession | null;
  onAuthenticated: (session: SpacedSession) => void;
  onSignOut: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function renderAuthRouteView({
  session,
  onAuthenticated,
  onSignOut,
  onNavigate,
}: AuthViewOptions): HTMLElement {
  const wrap = el('div', 'auth-page-wrap');

  if (!session) {
    const authScreen = createAuthView({
      appVersion: APP_VERSION,
      brandLabel: 'SPACED',
      authLabel: 'AUTH',
      onAuthenticated,
    });
    wrap.appendChild(authScreen);
    return wrap;
  }

  // Signed-in Session View matching Auth Card geometry
  const screen = el('section', 'auth-screen');
  const card = el('div', 'auth-card');

  const header = el('div', 'auth-header');
  const kicker = el('div', 'auth-kicker');
  kicker.appendChild(document.createTextNode('SPACED'));
  kicker.appendChild(el('span', 'slash', '/'));
  kicker.appendChild(document.createTextNode('AUTH'));
  header.appendChild(kicker);
  header.appendChild(el('h1', 'auth-title', 'SESSION ACTIVE'));
  header.appendChild(el('p', 'auth-subtitle', 'SHARED GITHUB PAGES CREDENTIAL'));
  card.appendChild(header);

  const metaRows = el('div', 'meta-rows');
  const addRow = (k: string, v: string) => {
    const row = el('div', 'meta-row');
    row.appendChild(el('span', 'meta-key', k));
    row.appendChild(el('span', 'meta-val mono', v));
    metaRows.appendChild(row);
  };
  addRow('USERNAME', session.username);
  addRow('SIGNED IN', formatSpacedTimestamp(session.signedInAt));
  addRow('BACKEND', `FIRESTORE · ${FIRESTORE_PROJECT_ID}`);
  addRow('SSO KEY', SESSION_STORAGE_KEY);
  card.appendChild(metaRows);

  const note = el(
    'p',
    'about-account-note',
    'Account credentials live in Cloud Firestore REST API v1 (/accounts/{username}). Signing out clears only spaced:session locally.'
  );
  card.appendChild(note);

  const actions = el('div', 'auth-actions');
  const dashBtn = el('button', 'btn btn-primary btn-full', 'CONTINUE TO DASHBOARD');
  dashBtn.type = 'button';
  dashBtn.addEventListener('click', () => onNavigate('dashboard'));
  actions.appendChild(dashBtn);

  const logoutBtn = el('button', 'btn btn-outline btn-full', 'LOG OUT');
  logoutBtn.type = 'button';
  logoutBtn.addEventListener('click', onSignOut);
  actions.appendChild(logoutBtn);
  card.appendChild(actions);

  card.appendChild(el('div', 'auth-footer mono', `SESSION: SECURE · ${APP_VERSION.toUpperCase()}`));
  screen.appendChild(card);
  wrap.appendChild(screen);
  return wrap;
}
