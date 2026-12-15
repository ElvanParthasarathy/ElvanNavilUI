export interface BottomSheetController {
  dismiss: () => void;
  dispose: () => void;
}

/**
 * Binds pointer drag-to-dismiss, Escape handling, and backdrop click dismissal
 * to a native `<dialog>` bottom sheet and its drag handle button.
 */
export function bindBottomSheet(
  sheet: HTMLDialogElement,
  handle: HTMLButtonElement,
  onClose: () => void,
): BottomSheetController {
  const listeners = new AbortController();
  const listen = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ) => {
    target.addEventListener(type, listener, { signal: listeners.signal });
  };

  let sheetDrag: { pointerId: number; startY: number } | null = null;
  let ignoreHandleClick = false;
  let closingAnimation: Animation | null = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function dismissSheet() {
    if (!sheet.open || closingAnimation) return;
    if (reduceMotion.matches || typeof sheet.animate !== 'function') {
      sheet.close();
      return;
    }
    const style = getComputedStyle(sheet);
    const exitTransform =
      style.getPropertyValue('--elvan-sheet-exit-transform').trim() ||
      style.getPropertyValue('--writing-sheet-exit-transform').trim() ||
      'translateY(100%)';
    sheet.dataset.closing = 'true';
    const animation = sheet.animate(
      [{ transform: style.transform }, { transform: exitTransform }],
      { duration: 220, easing: 'cubic-bezier(0.35, 0, 0.75, 0.15)', fill: 'forwards' },
    );
    closingAnimation = animation;
    animation.finished.then(
      () => {
        if (closingAnimation === animation && sheet.open) sheet.close();
      },
      () => {},
    );
  }

  listen(handle, 'click', (event) => {
    if (event.detail === 0 || !ignoreHandleClick) dismissSheet();
  });

  listen(handle, 'pointerdown', (event) => {
    if (closingAnimation || !event.isPrimary || event.button !== 0) return;
    ignoreHandleClick = false;
    sheetDrag = { pointerId: event.pointerId, startY: event.clientY };
    handle.setPointerCapture?.(event.pointerId);
    sheet.dataset.dragging = 'true';
  });

  listen(handle, 'pointermove', (event) => {
    if (sheetDrag?.pointerId !== event.pointerId) return;
    const dy = Math.max(0, event.clientY - sheetDrag.startY);
    sheet.style.setProperty('--elvan-sheet-drag', `${dy}px`);
    sheet.style.setProperty('--writing-sheet-drag', `${dy}px`);
  });

  function endSheetDrag(event: PointerEvent, cancelled: boolean) {
    if (sheetDrag?.pointerId !== event.pointerId) return;
    const distance = event.clientY - sheetDrag.startY;
    ignoreHandleClick = cancelled || Math.abs(distance) > 8;
    const dismiss = !cancelled && distance > 70;
    sheetDrag = null;
    delete sheet.dataset.dragging;
    if (dismiss) dismissSheet();
    else {
      sheet.style.removeProperty('--elvan-sheet-drag');
      sheet.style.removeProperty('--writing-sheet-drag');
    }
  }

  listen(handle, 'pointerup', (event) => endSheetDrag(event, false));
  listen(handle, 'pointercancel', (event) => endSheetDrag(event, true));
  listen(handle, 'lostpointercapture', (event) => endSheetDrag(event, true));
  listen(sheet, 'click', (event) => {
    if (event.target === sheet) dismissSheet();
  });
  listen(sheet, 'cancel', (event) => {
    event.preventDefault();
    dismissSheet();
  });
  listen(sheet, 'close', () => {
    closingAnimation?.cancel();
    closingAnimation = null;
    sheetDrag = null;
    delete sheet.dataset.closing;
    delete sheet.dataset.dragging;
    sheet.style.removeProperty('--elvan-sheet-drag');
    sheet.style.removeProperty('--writing-sheet-drag');
    onClose();
  });

  return {
    dismiss: dismissSheet,
    dispose() {
      listeners.abort();
      closingAnimation?.cancel();
    },
  };
}
