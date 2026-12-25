import { getStatusMeta, type StatusCode } from '../lib/spaced';

interface StatusBadgeProps {
  code: StatusCode;
  showLabel?: boolean;
  active?: boolean;
}

export function StatusBadge({ code, showLabel = false, active = false }: StatusBadgeProps) {
  const meta = getStatusMeta(code);

  return (
    <span className="inline-flex flex-col items-center gap-1.5">
      <span
        className={`font-mono-tabular inline-flex h-[28px] shrink-0 items-center justify-center whitespace-nowrap border px-2.5 text-[12px] tracking-[0.04em] transition-colors duration-100 ${
          active
            ? 'border-[var(--text-primary)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
            : 'border-[var(--border-strong)] bg-transparent text-[var(--text-primary)]'
        }`}
        style={{ borderRadius: 'var(--radius-control)' }}
      >
        {meta.badge}
      </span>
      {showLabel ? (
        <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
          {meta.label}
        </span>
      ) : null}
    </span>
  );
}
