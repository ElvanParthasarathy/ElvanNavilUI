import React, { useEffect, useRef } from 'react';
import { ElvanIcon } from '../icons';

export interface TranslSwitchProps {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  isBeta?: boolean;
  className?: string;
}

/**
 * Compact pill toggle switch used inside sticky literary reader headers.
 */
export function TranslSwitch({ label, checked, onChange, isBeta = false, className = '' }: TranslSwitchProps) {
  return (
    <label className={`variant-switch-option ${className}`.trim()}>
      <span className="transl-switch">
        <input
          type="checkbox"
          role="switch"
          className="transl-toggle-input"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="transl-slider" />
      </span>
      <span
        className="transl-switch-label"
        style={isBeta ? { display: 'inline-flex', alignItems: 'center', gap: 4 } : undefined}
      >
        {label}
        {isBeta && (
          <span
            style={{
              fontSize: '0.55rem',
              fontWeight: 700,
              letterSpacing: '0.5px',
              padding: '1px 4px',
              borderRadius: 4,
              background: 'color-mix(in srgb, var(--text-main) 12%, transparent)',
              color: 'var(--text-muted)',
              lineHeight: 1.1,
            }}
          >
            Beta
          </span>
        )}
      </span>
    </label>
  );
}

export interface ExpandPillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  expanded: boolean;
  locked?: boolean;
  primaryLabel: React.ReactNode;
  secondaryLabel?: React.ReactNode;
  primaryLang?: string;
  secondaryLang?: string;
}

/**
 * Dual-line disclosure pill button matching Urai/Notes controls on reader pages.
 */
export function ExpandPill({
  expanded,
  locked = false,
  primaryLabel,
  secondaryLabel,
  primaryLang,
  secondaryLang,
  className = '',
  ...props
}: ExpandPillProps) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      className={`expand-pill ${expanded ? 'active' : ''} ${className}`.trim()}
      {...props}
    >
      {locked ? (
        <ElvanIcon name="LockKey" size={14} />
      ) : (
        <>
          <ElvanIcon name="Plus" weight="bold" size={14} className="pill-expand-icon" />
          <ElvanIcon name="Minus" weight="bold" size={14} className="pill-collapse-icon" />
        </>
      )}
      <div className="pill-text-stack">
        <span className="pill-ta" lang={primaryLang}>
          {primaryLabel}
        </span>
        {secondaryLabel && (
          <span className="pill-en en-sub-inline" lang={secondaryLang}>
            {secondaryLabel}
          </span>
        )}
      </div>
    </button>
  );
}

export interface ReaderDisclosureProps {
  id?: string;
  open: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Animated CSS-grid disclosure container synchronized with native `inert`.
 */
export function ReaderDisclosure({ id, open, children, className = '' }: ReaderDisclosureProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.toggleAttribute('inert', !open);
  }, [open]);

  return (
    <div ref={ref} id={id} className={`reader-disclosure ${className}`.trim()}>
      <div className="reader-disclosure-inner">{children}</div>
    </div>
  );
}
