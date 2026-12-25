export interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastBarProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function ToastBar({ toast, onDismiss }: ToastBarProps) {
  if (!toast) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-[max(76px,env(safe-area-inset-bottom))] left-1/2 z-50 flex w-[calc(100%-32px)] max-w-[380px] -translate-x-1/2 justify-center md:bottom-6"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        className="pointer-events-auto inline-flex min-h-[40px] items-center gap-4 border border-[var(--border-strong)] bg-[var(--toast-bg)] px-4 py-2 text-[12px] tracking-[0.04em] text-[var(--toast-fg)]"
        style={{ borderRadius: 'var(--radius-control)' }}
      >
        <span>{toast.message}</span>
        {toast.actionLabel && toast.onAction ? (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="cursor-pointer py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--toast-fg)] underline underline-offset-3 hover:opacity-80"
          >
            {toast.actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
