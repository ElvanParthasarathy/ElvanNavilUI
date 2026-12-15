import React, { useEffect, useRef } from 'react';
import { ElvanIcon } from '../icons';
import { bindBottomSheet } from '../utils/bottomSheet';

export interface MobileSearchDockProps {
  open: boolean;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  placeholder?: string;
  inputAriaLabel?: string;
  closeAriaLabel?: string;
  clearAriaLabel?: string;
  id?: string;
  restoreFocusTo?: React.RefObject<HTMLElement | null>;
}

/**
 * Exact mobile keyboard-offset search pill dock (`SearchPill.astro` / `navil-ui.js`).
 */
export function MobileSearchDock({
  open,
  value,
  onChange,
  onClose,
  placeholder = 'Search...',
  inputAriaLabel = 'Search',
  closeAriaLabel = 'Close search',
  clearAriaLabel = 'Clear search',
  id,
  restoreFocusTo,
}: MobileSearchDockProps) {
  const dockRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dock = dockRef.current;
    if (!dock || !open) return;

    const input = inputRef.current;
    const focusTimer = window.setTimeout(() => {
      if (input) {
        input.focus({ preventScroll: true });
        const len = input.value.length;
        input.setSelectionRange?.(len, len);
      }
    }, 30);

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (!vv) {
        dock.style.setProperty('--writing-keyboard-offset', '0px');
        return;
      }
      const offset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      dock.style.setProperty('--writing-keyboard-offset', `${offset}px`);
    };

    syncViewport();
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      window.clearTimeout(focusTimer);
      dock.style.removeProperty('--writing-keyboard-offset');
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [open]);

  const clearOrDismiss = () => {
    if (value) {
      onChange('');
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    onClose();
    requestAnimationFrame(() => restoreFocusTo?.current?.focus({ preventScroll: true }));
  };

  return (
    <div
      ref={dockRef}
      id={id}
      className="writing-search-dock"
      role="search"
      hidden={!open}
    >
      <label className="writing-search-pill">
        <ElvanIcon name="MagnifyingGlass" size={20} />
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              clearOrDismiss();
            }
          }}
          placeholder={placeholder}
          aria-label={inputAriaLabel}
        />
      </label>
      <button
        type="button"
        className="top-dot-btn"
        aria-label={value ? clearAriaLabel : closeAriaLabel}
        onClick={clearOrDismiss}
      >
        <ElvanIcon name="X" size={20} />
      </button>
    </div>
  );
}

export interface ControlsBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  closeLabel?: string;
  children: React.ReactNode;
}

/**
 * Draggable mobile bottom sheet (`WritingControlsSheet` + `bindBottomSheet`) matching `.writing-controls-sheet`.
 */
export function ControlsBottomSheet({
  open,
  onClose,
  title,
  closeLabel = 'Close panel',
  children,
}: ControlsBottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const handle = handleRef.current;
    if (!dialog || !handle) return;

    const controller = bindBottomSheet(dialog, handle, () => {
      onClose();
      previousFocusRef.current?.focus({ preventScroll: true });
      previousFocusRef.current = null;
    });

    if (open) {
      if (!dialog.open) {
        previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal?.();
      }
    } else if (dialog.open) {
      controller.dismiss();
    }

    return () => controller.dispose();
  }, [open, onClose]);

  return (
    <dialog ref={dialogRef} className="writing-controls-sheet" aria-label={typeof title === 'string' ? title : closeLabel}>
      <div className="writing-sheet-surface">
        <button ref={handleRef} type="button" className="writing-sheet-handle" aria-label={closeLabel} />
        <div className="writing-sheet-heading">
          <h2>{title}</h2>
        </div>
        <div className="writing-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}
