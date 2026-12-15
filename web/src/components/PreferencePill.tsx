import React, { useEffect, useRef } from 'react';

export interface PreferencePillProps {
  count?: 2 | 3;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Exact first-party segmented preference pill recovering the 285ms
 * `cubic-bezier(.22, 1.15, .36, 1)` sliding thumb and pointer-capture drag tracking
 * from PreferencePill.astro and shell-runtime.js.
 */
export function PreferencePill({ count = 2, className = '', style, children }: PreferencePillProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const getOptions = () =>
      Array.from(
        track.querySelectorAll<HTMLButtonElement>('button'),
      );

    let pointer: number | null = null;
    let startX = 0;
    let startY = 0;
    let startIndex = 0;
    let dragged = false;

    const position = (x: number, options: HTMLButtonElement[]) => {
      const first = options[0]?.getBoundingClientRect();
      if (!first || first.width <= 0) return startIndex;
      const value = startIndex + (x - startX) / first.width;
      return Math.max(0, Math.min(options.length - 1, value));
    };

    const clear = () => {
      pointer = null;
      delete track.dataset.dragging;
      track.style.removeProperty('--segment-offset');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      const options = getOptions();
      if (options.length < 2) return;
      const btn = e.target instanceof Element ? e.target.closest('button') : null;
      const hit = btn ? options.indexOf(btn as HTMLButtonElement) : -1;
      if (hit < 0) return;
      dragged = false;
      pointer = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startIndex = hit;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      const options = getOptions();
      if (options.length < 2) return;
      if (!dragged) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dy > 4 && dy > dx) {
          clear();
          return;
        }
        if (dx <= 4 || dx <= dy) return;
        dragged = true;
        try {
          track.setPointerCapture(pointer);
        } catch {
          // Ignore in synthetic jsdom environments.
        }
        track.dataset.dragging = '';
      }
      track.style.setProperty('--segment-offset', `${position(e.clientX, options) * 100}%`);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      const options = getOptions();
      const target = options[Math.round(position(e.clientX, options))];
      const didDrag = dragged;
      clear();
      if (didDrag && target) target.click();
    };

    const onClickCapture = (e: MouseEvent) => {
      if (!dragged || !e.detail) return;
      dragged = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', onPointerUp);
    track.addEventListener('pointercancel', clear);
    track.addEventListener('lostpointercapture', clear);
    track.addEventListener('click', onClickCapture, true);

    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerUp);
      track.removeEventListener('pointercancel', clear);
      track.removeEventListener('lostpointercapture', clear);
      track.removeEventListener('click', onClickCapture, true);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      className={`preference-pill ${className}`.trim()}
      data-preference-segment=""
      style={{ '--preference-count': count, ...style } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
