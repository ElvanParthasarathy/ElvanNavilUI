import { useLayoutEffect, useRef, type RefObject } from 'react';

interface GestureState {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  dragging: boolean;
  downLink: HTMLAnchorElement | null;
  currentTarget: HTMLAnchorElement | null;
}

/**
 * Coordinates the original Astro mobile bottom capsule pill physics & sliding indicator.
 * Keeps gesture listeners and suppression timers in stable refs across route transitions so the
 * active pill slides cleanly between tabs instead of snapping or resetting mid-gesture.
 */
export function useFloatingNavPill(
  trackRef: RefObject<HTMLDivElement | null>,
  cleanPath: string,
  mobileNavigation: boolean,
  navCount: number,
) {
  const gestureRef = useRef<GestureState | null>(null);
  const pendingLinkRef = useRef<HTMLAnchorElement | null>(null);
  const suppressNativeClickUntilRef = useRef(0);
  const travelTimerRef = useRef(0);

  const syncPillRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const pill = track.querySelector<HTMLElement>('.mobile-nav-pill');
    if (!pill) return;

    const mobileQuery = window.matchMedia('(max-width: 768px)');
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

    const visibleLinks = () =>
      Array.from(track.querySelectorAll<HTMLAnchorElement>('.nav-item')).filter((el) => {
        const style = getComputedStyle(el);
        return style.display !== 'none' && el.offsetWidth > 0 && el.offsetHeight > 0;
      });

    const positionPill = (link: HTMLAnchorElement, fingerCoord?: number) => {
      if (!track.clientWidth || !track.clientHeight) return;
      const trackW = track.clientWidth;
      const overlap = 4;
      const w = clamp(link.offsetWidth + overlap * 2, 0, trackW + overlap * 2);
      const minX = -overlap;
      const maxX = Math.max(minX, trackW - w + overlap);
      let x = link.offsetLeft - overlap;
      if (typeof fingerCoord === 'number') {
        const rect = track.getBoundingClientRect();
        const scaleX = trackW > 0 ? rect.width / trackW : 1;
        const localX = (fingerCoord - rect.left) / (scaleX || 1);
        x = localX - w / 2;
      }
      x = clamp(x, minX, maxX);
      pill.style.setProperty('--pill-x', `${x}px`);
      pill.style.setProperty('--pill-y', '0px');
      pill.style.setProperty('--pill-width', `${w}px`);
      pill.style.removeProperty('--pill-height');
      pill.setAttribute('data-ready', 'true');
    };

    const pulseTravel = () => {
      window.clearTimeout(travelTimerRef.current);
      track.setAttribute('data-traveling', 'true');
      travelTimerRef.current = window.setTimeout(() => {
        travelTimerRef.current = 0;
        track.removeAttribute('data-traveling');
      }, 150);
    };

    const clearPreview = () => {
      track.querySelectorAll('.nav-preview').forEach((el) => el.classList.remove('nav-preview'));
    };

    const cancelPendingNav = () => {
      window.clearTimeout(travelTimerRef.current);
      travelTimerRef.current = 0;
      pendingLinkRef.current = null;
      track.removeAttribute('data-traveling');
      clearPreview();
    };

    const commitVisualTab = (link: HTMLAnchorElement, fingerCoord?: number) => {
      pendingLinkRef.current = link;
      track.querySelectorAll<HTMLAnchorElement>('.nav-item').forEach((el) => {
        el.classList.toggle('nav-preview', el === link && !el.classList.contains('active'));
      });
      positionPill(link, fingerCoord);
    };

    const syncPill = () => {
      if (gestureRef.current || !mobileQuery.matches) return;
      const links = visibleLinks();
      const pending = pendingLinkRef.current;
      const selected =
        pending && links.includes(pending)
          ? pending
          : links.find((el) => el.classList.contains('active'));
      if (!selected) {
        pill.removeAttribute('data-ready');
        return;
      }
      positionPill(selected);
    };

    syncPillRef.current = syncPill;

    const nearestLink = (clientX: number) => {
      const links = visibleLinks();
      let best: HTMLAnchorElement | null = null;
      let bestDist = Infinity;
      for (const link of links) {
        const rect = link.getBoundingClientRect();
        const dist = Math.abs(clientX - (rect.left + rect.width / 2));
        if (dist < bestDist) {
          bestDist = dist;
          best = link;
        }
      }
      return best;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || !mobileQuery.matches) return;
      const direct =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('.nav-item') : null;
      if (direct) direct.setAttribute('data-tip-suppressed', 'true');
      track.setAttribute('data-pressing', 'true');
      if (direct && !direct.classList.contains('active')) {
        commitVisualTab(direct);
        pulseTravel();
      }
      gestureRef.current = {
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        downLink: direct,
        currentTarget: direct,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      const gesture = gestureRef.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const delta = Math.abs(event.clientX - gesture.startX);
      if (!gesture.dragging && delta >= 8) {
        gesture.dragging = true;
        track.setAttribute('data-dragging', 'true');
        try {
          track.setPointerCapture(event.pointerId);
        } catch {
          // Ignore in JSDOM tests.
        }
      }
      if (!gesture.dragging) return;
      const hit = nearestLink(event.clientX);
      if (hit) {
        if (hit !== gesture.currentTarget) {
          gesture.currentTarget = hit;
          pulseTravel();
        }
        commitVisualTab(hit, event.clientX);
      }
    };

    const finishGesture = (event: PointerEvent, cancelled = false) => {
      const gesture = gestureRef.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      gestureRef.current = null;
      track.removeAttribute('data-pressing');
      track.removeAttribute('data-dragging');
      track.querySelectorAll('[data-tip-suppressed]').forEach((el) => el.removeAttribute('data-tip-suppressed'));

      const hit = cancelled
        ? null
        : gesture.dragging
          ? nearestLink(event.clientX)
          : gesture.downLink || nearestLink(event.clientX);

      const directAnchor =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('.nav-item') : null;
      const isMouseAbort =
        !cancelled &&
        gesture.pointerType === 'mouse' &&
        !gesture.dragging &&
        gesture.downLink !== directAnchor;

      if (cancelled || isMouseAbort || !hit) {
        cancelPendingNav();
        syncPill();
        return;
      }

      if (hit.classList.contains('active')) {
        cancelPendingNav();
        if (gesture.dragging || gesture.pointerType !== 'mouse') {
          suppressNativeClickUntilRef.current = Date.now() + 260;
        }
        if (window.scrollY > 24) window.scrollTo({ top: 0, behavior: 'smooth' });
        syncPill();
        return;
      }

      if (gesture.dragging || gesture.pointerType !== 'mouse') {
        commitVisualTab(hit);
        suppressNativeClickUntilRef.current = Date.now() + 260;
        hit.click();
      } else {
        // Keep pending target highlighted until the trusted click commits the route change.
        commitVisualTab(hit);
      }
    };

    const onPointerCancel = (event: PointerEvent) => finishGesture(event, true);
    const onLostCapture = (event: PointerEvent) => finishGesture(event, true);
    const onClickCapture = (event: MouseEvent) => {
      if (event.isTrusted && Date.now() < suppressNativeClickUntilRef.current) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncPill) : null;
    ro?.observe(track);
    const onMediaChange = () => syncPill();
    mobileQuery.addEventListener('change', onMediaChange);
    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', finishGesture);
    track.addEventListener('pointercancel', onPointerCancel);
    track.addEventListener('lostpointercapture', onLostCapture);
    track.addEventListener('click', onClickCapture, true);

    syncPill();

    return () => {
      window.clearTimeout(travelTimerRef.current);
      travelTimerRef.current = 0;
      track.removeAttribute('data-pressing');
      track.removeAttribute('data-dragging');
      track.removeAttribute('data-traveling');
      ro?.disconnect();
      mobileQuery.removeEventListener('change', onMediaChange);
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', finishGesture);
      track.removeEventListener('pointercancel', onPointerCancel);
      track.removeEventListener('lostpointercapture', onLostCapture);
      track.removeEventListener('click', onClickCapture, true);
    };
  }, [trackRef]);

  // Once React updates `.active` on route changes, drop pending override and slide to the active tab.
  useLayoutEffect(() => {
    pendingLinkRef.current = null;
    const track = trackRef.current;
    if (track) {
      track.querySelectorAll('.nav-preview').forEach((el) => el.classList.remove('nav-preview'));
    }
    syncPillRef.current();
  }, [trackRef, cleanPath, mobileNavigation, navCount]);
}
