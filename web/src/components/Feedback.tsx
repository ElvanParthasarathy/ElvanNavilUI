import React, { createContext, useCallback, useContext, useState } from 'react';
import { NavilIcon } from '../icons';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/**
 * Accessible loading spinner.
 */
export function Spinner({ size = 'md', label = 'Loading', className = '' }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className={`elvan-spinner elvan-spinner-${size} ${className}`.trim()} />
  );
}

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'line' | 'card' | 'circle';
  width?: string;
  height?: string;
}

/**
 * Placeholder shimmer block for async views.
 */
export function Skeleton({ variant = 'line', width, height, className = '', style, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`elvan-skeleton elvan-skeleton-${variant} ${className}`.trim()}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Centered empty-state communication block.
 */
export function EmptyState({ icon, title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`elvan-state-block ${className}`.trim()}>
      {icon && <div className="elvan-state-icon">{icon}</div>}
      <h2 className="elvan-state-title">{title}</h2>
      {description && <p className="elvan-state-desc">{description}</p>}
      {action && <div className="elvan-state-action">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Accessible error recovery state block.
 */
export function ErrorState({ title, description, action, className = '' }: ErrorStateProps) {
  return (
    <div role="alert" className={`elvan-state-block elvan-state-error ${className}`.trim()}>
      <div className="elvan-state-icon">
        <NavilIcon name="WarningCircle" size={28} />
      </div>
      <h2 className="elvan-state-title">{title}</h2>
      {description && <p className="elvan-state-desc">{description}</p>}
      {action && <div className="elvan-state-action">{action}</div>}
    </div>
  );
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
  durationMs?: number;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Provides non-blocking toast notifications with polite screen-reader announcement.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastMessage = { tone: 'info', durationMs: 4200, ...toast, id };
      setToasts((prev) => [...prev, entry]);
      if (entry.durationMs && entry.durationMs > 0) {
        window.setTimeout(() => dismissToast(id), entry.durationMs);
      }
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ pushToast, dismissToast }}>
      {children}
      <div className="elvan-toast-region" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} role="status" className={`elvan-toast elvan-toast-${toast.tone ?? 'info'}`}>
            <div className="elvan-toast-copy">
              <strong className="elvan-toast-title">{toast.title}</strong>
              {toast.description && <span className="elvan-toast-desc">{toast.description}</span>}
            </div>
            <button
              type="button"
              className="elvan-toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <NavilIcon name="X" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Returns `pushToast` and `dismissToast` helpers from `ToastProvider`.
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
