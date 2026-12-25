import { useEffect, useState } from 'react';

interface SplashOverlayProps {
  appName?: string;
  durationMs?: number;
  onDone: () => void;
  contained?: boolean;
}

export function SplashOverlay({
  appName = 'DASHBOARD',
  durationMs = 520,
  onDone,
  contained = false,
}: SplashOverlayProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => {
      setLeaving(true);
    }, durationMs);
    const doneTimer = window.setTimeout(() => {
      onDone();
    }, durationMs + 130);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onDone]);

  return (
    <div
      className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex items-center justify-center bg-[var(--bg-base)] transition-opacity duration-110 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-label={`${appName} SPACED`}
    >
      <div className="flex select-none flex-col items-center gap-2">
        <span className="text-[clamp(28px,6vw,40px)] font-bold uppercase leading-[1.05] tracking-[0.04em] text-[var(--text-primary)]">
          {appName}
        </span>
        <span className="pl-[0.3em] text-[clamp(13px,2.2vw,15px)] font-normal uppercase leading-[1.2] tracking-[0.3em] text-[var(--text-secondary)]">
          SPACED
        </span>
      </div>
    </div>
  );
}
