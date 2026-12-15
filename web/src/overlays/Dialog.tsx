import React, { useEffect, useId, useRef } from 'react';
import { NavilIcon } from '../icons';
import { bindBottomSheet } from '../utils/bottomSheet';
import { Button } from '../components/Button';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full';
  closeLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Accessible modal dialog powered by browser-native `<dialog>.showModal()`,
 * providing focus trapping, Escape dismissal, and focus restoration.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  closeLabel = 'Close dialog',
  children,
  footer,
  className = '',
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && dialog) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
      return () => {
        if (dialog.open || dialog.hasAttribute('open')) {
          if (typeof dialog.close === 'function') dialog.close();
          else dialog.removeAttribute('open');
        }
      };
    }

    if (!open && previousFocusRef.current) {
      previousFocusRef.current.focus({ preventScroll: true });
      previousFocusRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    const handleClose = () => {
      if (open) onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      className={`elvan-dialog elvan-dialog-${size} ${className}`.trim()}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="elvan-dialog-surface">
        {(title || closeLabel) && (
          <div className="elvan-dialog-header">
            <div className="elvan-dialog-heading">
              {title && (
                <h2 id={titleId} className="elvan-dialog-title">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="elvan-dialog-desc">
                  {description}
                </p>
              )}
            </div>
            <button type="button" className="elvan-dialog-close" aria-label={closeLabel} onClick={onClose}>
              <NavilIcon name="X" size={18} />
            </button>
          </div>
        )}
        <div className="elvan-dialog-body">{children}</div>
        {footer && <div className="elvan-dialog-footer">{footer}</div>}
      </div>
    </dialog>
  );
}

export interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: React.ReactNode;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
}

/**
 * Confirmation modal dialog for destructive or high-impact actions.
 */
export function AlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}: AlertDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <div className="elvan-dialog-actions">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <span className="elvan-sr-only" role="alert">
        {title}
      </span>
    </Dialog>
  );
}

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  closeLabel?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Drag-to-dismiss mobile bottom sheet using native `<dialog>`.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  closeLabel = 'Close sheet',
  children,
  className = '',
}: BottomSheetProps) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const sheet = sheetRef.current;
    const handle = handleRef.current;
    if (!open || !sheet || !handle) return;

    const controller = bindBottomSheet(sheet, handle, onClose);
    if (!sheet.open) {
      if (typeof sheet.showModal === 'function') sheet.showModal();
      else sheet.setAttribute('open', '');
    }

    return () => {
      controller.dispose();
      if (sheet.open) sheet.close();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={title ? titleId : undefined}
      className={`elvan-bottom-sheet ${className}`.trim()}
    >
      <div className="elvan-bottom-sheet-surface">
        <button ref={handleRef} type="button" className="elvan-bottom-sheet-handle" aria-label={closeLabel} />
        {title && (
          <h2 id={titleId} className="elvan-bottom-sheet-title">
            {title}
          </h2>
        )}
        <div className="elvan-bottom-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}

export interface DropdownMenuItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  trigger: (props: {
    ref: React.RefObject<HTMLButtonElement>;
    'aria-expanded': boolean;
    'aria-haspopup': 'menu';
    onClick: () => void;
  }) => React.ReactNode;
  items: ReadonlyArray<DropdownMenuItem>;
  ariaLabel: string;
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Accessible anchored menu supporting Escape dismissal and ArrowUp/ArrowDown navigation.
 */
export function DropdownMenu({ trigger, items, ariaLabel, align = 'end', className = '' }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const firstEnabled = itemRefs.current.find((el) => el && !el.disabled);
      firstEnabled?.focus({ preventScroll: true });
    }
  }, [open]);

  const moveFocus = (currentIndex: number, delta: number) => {
    const enabled = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabled.length === 0) return;
    const pos = enabled.indexOf(currentIndex);
    const next = enabled[(pos + delta + enabled.length) % enabled.length];
    itemRefs.current[next]?.focus();
  };

  return (
    <div ref={wrapRef} className={`elvan-dropdown ${className}`.trim()}>
      {trigger({
        ref: triggerRef,
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        onClick: () => setOpen((prev) => !prev),
      })}
      {open && (
        <div role="menu" aria-label={ariaLabel} className={`elvan-dropdown-menu elvan-dropdown-${align}`}>
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={`elvan-dropdown-item ${item.selected ? 'is-selected' : ''} ${item.danger ? 'is-danger' : ''}`}
              onClick={() => {
                item.onSelect();
                setOpen(false);
                triggerRef.current?.focus({ preventScroll: true });
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  moveFocus(idx, 1);
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  moveFocus(idx, -1);
                }
              }}
            >
              {item.icon && <span className="elvan-dropdown-item-icon">{item.icon}</span>}
              <span className="elvan-dropdown-item-label">{item.label}</span>
              {item.selected && <NavilIcon name="Check" size={16} className="elvan-dropdown-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
