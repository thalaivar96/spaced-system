import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { signInWithRtdb, signUpWithRtdb, type SpacedSession } from '../lib/auth';
import { APP_VERSION, formatHistoryTimestamp, type AppRoute } from '../lib/spaced';
import { isAppleDesktop } from '../lib/validation';

interface AuthCardProps {
  onAuthenticated: (session: SpacedSession) => void;
  previewMode?: boolean;
  initialMode?: 'signin' | 'signup';
  brandLabel?: string;
  authLabel?: string;
  onPreviewNotice?: (message: string) => void;
}

export function AuthCard({
  onAuthenticated,
  previewMode = false,
  initialMode = 'signin',
  brandLabel = 'SPACED',
  authLabel = 'AUTH',
  onPreviewNotice,
}: AuthCardProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);

  const isSignup = mode === 'signup';
  const shortcutLabel = isAppleDesktop() ? '[ ⌘ + ↵ ]' : '[ CTRL + ↵ ]';

  function clearMessage() {
    if (!message) return;
    setMessage('');
    setMessageIsError(false);
  }

  async function submitForm() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    setMessageIsError(false);

    if (previewMode) {
      const trimmed = username.trim().toLowerCase();
      if (!/^[a-z0-9_-]{3,20}$/.test(trimmed)) {
        setBusy(false);
        setMessage('Invalid username');
        setMessageIsError(true);
        return;
      }
      if (password.length < 6) {
        setBusy(false);
        setMessage('Password min 6 chars');
        setMessageIsError(true);
        return;
      }
      window.setTimeout(() => {
        setBusy(false);
        setMessage(isSignup ? 'Preview valid — account not written' : 'Preview valid — no RTDB request sent');
        setMessageIsError(false);
        onPreviewNotice?.(isSignup ? 'Account preview validated' : 'Sign-in preview validated');
      }, 280);
      return;
    }

    const result = isSignup
      ? await signUpWithRtdb(username, password)
      : await signInWithRtdb(username, password);

    setBusy(false);

    if (!result.ok) {
      setMessage(result.error);
      setMessageIsError(true);
      return;
    }

    setPassword('');
    setShowPassword(false);
    setMessage('');
    setMessageIsError(false);
    onAuthenticated(result.session);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitForm();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void submitForm();
    }
  }

  return (
    <section
      className="w-full max-w-[392px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 pt-9 pb-7 sm:px-8 sm:pt-10 sm:pb-8"
      style={{ borderRadius: 'var(--radius-card)' }}
      aria-label={isSignup ? 'Create Account' : 'Sign In'}
    >
      <div className="mb-7 text-center">
        <div className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <span>{brandLabel}</span>
          <span className="mx-1.5 text-[var(--text-muted)]" aria-hidden="true">/</span>
          <span>{authLabel}</span>
        </div>
        <h2 className="mb-2 text-[28px] font-bold uppercase leading-[1.15] tracking-[0.03em] text-[var(--text-primary)]">
          {isSignup ? 'CREATE ACCOUNT' : 'SIGN IN'}
        </h2>
        <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
          {isSignup
            ? `CHOOSE A ${brandLabel} USERNAME AND PASSWORD`
            : `ENTER YOUR ${brandLabel} CREDENTIALS`}
        </p>
      </div>

      <form className="flex flex-col gap-[18px]" noValidate onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={previewMode ? 'preview-auth-username' : 'auth-username'}
            className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]"
          >
            USERNAME
          </label>
          <input
            id={previewMode ? 'preview-auth-username' : 'auth-username'}
            type="text"
            placeholder="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            disabled={busy}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              clearMessage();
            }}
            className="h-[44px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-100 focus:border-[var(--border-strong)] focus:outline-none"
            style={{ borderRadius: 'var(--radius-control)' }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor={previewMode ? 'preview-auth-password' : 'auth-password'}
            className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]"
          >
            PASSWORD
          </label>
          <div className="relative flex items-center">
            <input
              id={previewMode ? 'preview-auth-password' : 'auth-password'}
              type={showPassword ? 'text' : 'password'}
              placeholder={isSignup ? 'min 6 characters' : '••••••••••••'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              disabled={busy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearMessage();
              }}
              className="h-[44px] w-full border border-[var(--border-subtle)] bg-[var(--bg-input)] pr-16 pl-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-100 focus:border-[var(--border-strong)] focus:outline-none"
              style={{ borderRadius: 'var(--radius-control)' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1 h-[36px] cursor-pointer px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)] transition-colors duration-100 hover:text-[var(--text-primary)]"
              style={{ borderRadius: '6px' }}
            >
              {showPassword ? 'HIDE' : 'SHOW'}
            </button>
          </div>
        </div>

        <div className="-mt-1 flex min-h-[24px] items-center justify-between gap-3">
          {!isSignup ? (
            <button
              type="button"
              onClick={() => {
                setMessage('Reset managed manually. Contact admin.');
                setMessageIsError(false);
              }}
              className="cursor-pointer py-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)] underline underline-offset-3 transition-colors duration-100 hover:text-[var(--text-primary)]"
            >
              FORGOT PASSWORD?
            </button>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              Do not reuse real passwords.
            </span>
          )}
          <span
            className="font-mono-tabular hidden whitespace-nowrap text-[11px] tracking-[0.04em] text-[var(--text-muted)] sm:inline"
            aria-hidden="true"
          >
            {shortcutLabel}
          </span>
        </div>

        {message ? (
          <p
            role="status"
            aria-live="polite"
            className={`text-[12px] leading-[1.45] ${
              messageIsError ? 'text-[var(--semantic-error)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {message}
          </p>
        ) : null}

        <div className="mt-0.5 flex flex-col gap-2.5">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center bg-[var(--btn-primary-bg)] px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)] active:bg-[var(--btn-primary-press)] disabled:cursor-not-allowed disabled:bg-[var(--btn-disabled-bg)] disabled:text-[var(--btn-disabled-fg)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            {busy
              ? isSignup
                ? 'CREATING...'
                : 'SIGNING IN...'
              : isSignup
                ? 'CREATE ACCOUNT'
                : 'SIGN IN'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setMode(isSignup ? 'signin' : 'signup');
              setMessage('');
              setMessageIsError(false);
            }}
            className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center border border-[var(--border-subtle)] bg-transparent px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] active:bg-[var(--bg-surface-press)] disabled:cursor-not-allowed disabled:text-[var(--text-muted)]"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            {isSignup ? 'BACK TO SIGN IN' : 'CREATE AN ACCOUNT'}
          </button>
        </div>
      </form>

      <div className="font-mono-tabular mt-6 text-center text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
        SESSION: SECURE · {APP_VERSION.toUpperCase()}
      </div>
    </section>
  );
}

interface AuthViewProps {
  session: SpacedSession | null;
  onAuthenticated: (session: SpacedSession) => void;
  onSignOut: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function AuthView({ session, onAuthenticated, onSignOut, onNavigate }: AuthViewProps) {
  if (session) {
    return (
      <div className="flex min-h-[calc(100dvh-180px)] items-center justify-center py-6">
        <section
          className="w-full max-w-[392px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-9 text-center sm:px-8"
          style={{ borderRadius: 'var(--radius-card)' }}
        >
          <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            SPACED <span className="mx-1.5 text-[var(--text-muted)]">/</span> SESSION
          </div>
          <h1 className="mb-2 text-[26px] font-bold uppercase tracking-[0.03em] text-[var(--text-primary)]">
            SIGNED IN
          </h1>
          <p className="font-mono-tabular mb-6 text-[13px] text-[var(--text-secondary)]">
            {session.username}
          </p>

          <div className="mb-6 flex items-center justify-between border-y border-[var(--border-subtle)] py-3 text-[11px]">
            <span className="uppercase tracking-[0.08em] text-[var(--text-muted)]">SIGNED IN AT</span>
            <span className="font-mono-tabular text-[var(--text-primary)]">
              {formatHistoryTimestamp(session.signedInAt)}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center bg-[var(--btn-primary-bg)] px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--btn-primary-fg)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              OPEN DASHBOARD
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center border border-[var(--border-subtle)] px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors duration-100 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
              style={{ borderRadius: 'var(--radius-control)' }}
            >
              LOG OUT
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-180px)] flex-col items-center justify-center gap-6 py-6">
      <h1 className="sr-only">Sign in to SPACED</h1>
      <AuthCard onAuthenticated={onAuthenticated} />
      <p className="max-w-[392px] text-center text-[11px] leading-[1.5] text-[var(--text-muted)]">
        Uses PBKDF2-HMAC-SHA256 (100,000 iterations) over Firebase Realtime Database REST. No
        Firebase Auth SDK and no Analytics.
      </p>
    </div>
  );
}
