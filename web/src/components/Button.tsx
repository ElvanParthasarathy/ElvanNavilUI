import React, { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
}

/**
 * Primary interactive button using native `<button>` semantics.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    leadingIcon,
    trailingIcon,
    fullWidth = false,
    disabled,
    className = '',
    type = 'button',
    children,
    ...props
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`elvan-btn elvan-btn-${variant} elvan-btn-${size} ${fullWidth ? 'elvan-btn-full' : ''} ${className}`.trim()}
      {...props}
    >
      {loading ? <span className="elvan-spinner elvan-spinner-inline" aria-hidden="true" /> : leadingIcon}
      {children != null && <span className="elvan-btn-label">{children}</span>}
      {!loading && trailingIcon}
    </button>
  );
});

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  'aria-label': string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

/**
 * Circular or square icon-only button requiring an accessible label.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'ghost', size = 'md', className = '', type = 'button', children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`elvan-icon-btn elvan-btn-${variant} elvan-icon-btn-${size} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
});

export interface ToggleButtonProps extends Omit<ButtonProps, 'onChange'> {
  pressed: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

/**
 * Accessible toggle button exposing `aria-pressed`.
 */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { pressed, onPressedChange, onClick, className = '', ...props },
  ref,
) {
  return (
    <Button
      ref={ref}
      aria-pressed={pressed}
      className={`elvan-toggle-btn ${pressed ? 'is-pressed' : ''} ${className}`.trim()}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          onPressedChange?.(!pressed);
        }
      }}
      {...props}
    />
  );
});
