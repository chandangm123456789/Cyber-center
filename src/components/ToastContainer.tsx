import { X } from 'lucide-react';
import type { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const accentColor =
          toast.kind === 'success'
            ? 'var(--accent)'
            : toast.kind === 'warning'
            ? 'var(--warning)'
            : toast.kind === 'alert'
            ? 'var(--danger)'
            : 'var(--accent-secondary)';

        return (
          <div
            key={toast.id}
            className="cyber-panel animate-toast-in pointer-events-auto flex items-start justify-between gap-3 rounded-xl bg-[var(--bg-panel-solid)] p-4 shadow-2xl"
            style={{ borderColor: accentColor }}
          >
            <div className="min-w-0">
              <div
                className="font-mono-cyber text-xs font-semibold"
                style={{ color: accentColor }}
              >
                {toast.title}
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
