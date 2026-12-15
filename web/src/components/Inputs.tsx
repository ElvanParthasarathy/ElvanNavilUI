import React, { forwardRef, useId } from 'react';
import { NavilIcon } from '../icons';

export interface FormFieldProps {
  label: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: (controlProps: {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
  }) => React.ReactNode;
}

/**
 * Accessible form field wrapper linking label, hint, and validation message via ARIA IDs.
 */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className = '',
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`elvan-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label className="elvan-field-label" htmlFor={id}>
        <span>{label}</span>
        {required && (
          <span className="elvan-field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <div id={hintId} className="elvan-field-hint">
          {hint}
        </div>
      )}
      {error && (
        <ValidationMessage id={errorId} tone="error">
          {error}
        </ValidationMessage>
      )}
    </div>
  );
}

export interface ValidationMessageProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'error' | 'warning' | 'success';
  children: React.ReactNode;
}

/**
 * Inline form validation feedback.
 */
export function ValidationMessage({ tone = 'error', className = '', children, ...props }: ValidationMessageProps) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`elvan-validation elvan-validation-${tone} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  invalid?: boolean;
  leadingIcon?: React.ReactNode;
  trailingAction?: React.ReactNode;
}

/**
 * Styled native text input.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { invalid = false, leadingIcon, trailingAction, className = '', ...props },
  ref,
) {
  return (
    <div className={`elvan-input-wrap ${invalid ? 'is-invalid' : ''} ${className}`.trim()}>
      {leadingIcon && <span className="elvan-input-adornment">{leadingIcon}</span>}
      <input ref={ref} className="elvan-input" aria-invalid={invalid || props['aria-invalid']} {...props} />
      {trailingAction && <span className="elvan-input-adornment">{trailingAction}</span>}
    </div>
  );
});

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/**
 * Styled native textarea.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { invalid = false, className = '', ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={`elvan-textarea ${invalid ? 'is-invalid' : ''} ${className}`.trim()}
      aria-invalid={invalid || props['aria-invalid']}
      {...props}
    />
  );
});

export interface SearchFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  clearLabel?: string;
  onClear?: () => void;
}

/**
 * Search input with clear button and Escape-to-clear keyboard behavior.
 */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { value, onChange, clearLabel = 'Clear search', onClear, className = '', onKeyDown, ...props },
  ref,
) {
  const handleClear = () => {
    onChange('');
    onClear?.();
  };

  return (
    <div className={`elvan-search-field ${className}`.trim()} role="search">
      <NavilIcon name="MagnifyingGlass" size={18} className="elvan-search-icon" />
      <input
        ref={ref}
        type="text"
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && event.key === 'Escape' && !event.nativeEvent.isComposing && value) {
            event.preventDefault();
            handleClear();
          }
        }}
        className="elvan-search-input"
        {...props}
      />
      {value && (
        <button type="button" className="elvan-search-clear" aria-label={clearLabel} onClick={handleClear}>
          <NavilIcon name="X" size={16} />
        </button>
      )}
    </div>
  );
});

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: ReadonlyArray<SelectOption>;
  placeholder?: string;
  invalid?: boolean;
}

/**
 * Accessible native select control with consistent chevron styling.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, placeholder, invalid = false, className = '', ...props },
  ref,
) {
  return (
    <div className={`elvan-select-wrap ${invalid ? 'is-invalid' : ''} ${className}`.trim()}>
      <select ref={ref} className="elvan-select" aria-invalid={invalid || props['aria-invalid']} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <NavilIcon name="CaretDown" size={16} className="elvan-select-caret" />
    </div>
  );
});

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
}

/**
 * Accessible native checkbox paired with label text.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className = '', id: providedId, ...props },
  ref,
) {
  const autoId = useId();
  const id = providedId ?? autoId;
  return (
    <label htmlFor={id} className={`elvan-checkbox ${className}`.trim()}>
      <input ref={ref} id={id} type="checkbox" className="elvan-checkbox-input" {...props} />
      <span className="elvan-checkbox-box" aria-hidden="true">
        <NavilIcon name="Check" weight="bold" size={13} />
      </span>
      <span className="elvan-checkbox-label">{label}</span>
    </label>
  );
});

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: React.ReactNode;
}

/**
 * Accessible toggle switch using `role="switch"` and `aria-checked`.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { checked, onCheckedChange, label, disabled = false, className = '', id: providedId, ...props },
  ref,
) {
  const autoId = useId();
  const id = providedId ?? autoId;

  return (
    <div className={`elvan-switch-row ${className}`.trim()}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`elvan-switch ${checked ? 'is-checked' : ''}`}
        onClick={() => onCheckedChange(!checked)}
        {...props}
      >
        <span className="elvan-switch-thumb" aria-hidden="true" />
      </button>
      {label && (
        <label htmlFor={id} className="elvan-switch-label">
          {label}
        </label>
      )}
    </div>
  );
});

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  valueDisplay?: React.ReactNode;
}

/**
 * Native range slider with optional label and tabular value readout.
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, valueDisplay, className = '', id: providedId, ...props },
  ref,
) {
  const autoId = useId();
  const id = providedId ?? autoId;
  return (
    <div className={`elvan-slider-wrap ${className}`.trim()}>
      {(label || valueDisplay !== undefined) && (
        <div className="elvan-slider-header">
          {label && (
            <label htmlFor={id} className="elvan-field-label">
              {label}
            </label>
          )}
          {valueDisplay !== undefined && <span className="elvan-slider-value">{valueDisplay}</span>}
        </div>
      )}
      <input ref={ref} id={id} type="range" className="elvan-slider" {...props} />
    </div>
  );
});
