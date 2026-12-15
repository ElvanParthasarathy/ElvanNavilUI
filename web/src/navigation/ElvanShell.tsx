import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ElvanIcon, type IconName } from '../icons';

export interface ElvanShellContextValue {
  appShellEl: HTMLDivElement | null;
  desktopActionsEl: HTMLDivElement | null;
}

const ElvanShellContext = createContext<ElvanShellContextValue>({
  appShellEl: null,
  desktopActionsEl: null,
});

export function useElvanShell() {
  return useContext(ElvanShellContext);
}

export interface ElvanShellNavItem {
  key: string;
  href: string;
  label: React.ReactNode;
  subLabel?: React.ReactNode;
  tooltip?: string;
  badge?: string;
  icon?: IconName;
  iconWeight?: 'light' | 'regular';
  avatarSrc?: string;
  visibility?: 'desktop' | 'mobile';
  prefixes?: ReadonlyArray<string>;
}

export interface ElvanShellPopupLink {
  href: string;
  label: React.ReactNode;
  secondaryLabel?: React.ReactNode;
}

export interface ElvanShellLinkRenderProps {
  href: string;
  className?: string;
  'aria-current'?: 'page';
  'aria-label'?: string;
  title?: string;
  rel?: string;
  'data-nav-key'?: string;
  'data-tip'?: string;
  'data-page-back'?: boolean;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  children: React.ReactNode;
}

export interface ElvanShellProps {
  pathname: string;
  navigationType?: 'PUSH' | 'POP' | 'REPLACE';
  rootPaths?: ReadonlyArray<string>;
  navItems: ReadonlyArray<ElvanShellNavItem>;
  mobileNavigation?: boolean;
  backHref?: string;
  backAriaLabel?: string;
  backTitle?: string;
  onBackClick?: (fallbackHref: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  desktopHref?: string;
  desktopTitle?: React.ReactNode;
  desktopSubtitle?: React.ReactNode;
  desktopTitleLang?: string;
  desktopSubtitleLang?: string;
  desktopBadge?: React.ReactNode;
  desktopTopBarActions?: React.ReactNode;
  mobileTitle?: React.ReactNode;
  mobileSubtitle?: React.ReactNode;
  mobileTitleLang?: string;
  mobileSubtitleLang?: string;
  mobileTitleCentered?: boolean;
  mobileCustomPair?: boolean;
  hideMobileHeaderControls?: boolean;
  navigationAriaLabel?: string;
  desktopTopBarAriaLabel?: string;
  profileSrc?: string;
  profileAlt?: string;
  profileName?: string;
  languageTriggerLabel?: React.ReactNode;
  languageTriggerAriaLabel?: string;
  appearanceTriggerAriaLabel?: string;
  languagePreferences?: React.ReactNode;
  appearancePreferences?: React.ReactNode;
  popupLinks?: ReadonlyArray<ElvanShellPopupLink>;
  themeMode?: 'light' | 'auto' | 'dark';
  renderLink?: (props: ElvanShellLinkRenderProps) => React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

type NavMotionClass = 'nav-initial' | 'nav-push' | 'nav-pop' | 'nav-fade' | 'nav-tab' | 'nav-none';

function normPath(path: string): string {
  const clean = (path || '/').replace(/\/$/, '') || '/';
  return clean;
}

function getPathDepth(path: string, rootPaths: ReadonlyArray<string>): number {
  const p = normPath(path);
  if (p === '/') return 0;
  if (rootPaths.includes(p)) return 1;
  const hubs = ['/writings', '/arts', '/portfolio', '/settings', '/projects', '/resume'];
  if (hubs.includes(p)) return 2;
  if (p.startsWith('/writings/stories/series/')) return 4;
  const segments = p.split('/').filter(Boolean);
  if (segments.length === 2 && (segments[0] === 'writings' || segments[0] === 'arts')) return 3;
  if (segments.length >= 3 && (segments[0] === 'writings' || segments[0] === 'arts')) return 5;
  return segments.length + 1;
}

function isNavItemActive(pathname: string, item: ElvanShellNavItem): boolean {
  const clean = normPath(pathname);
  const href = normPath(item.href);
  if (clean === href) return true;
  if (!item.prefixes || item.prefixes.length === 0) return false;
  return item.prefixes.some((prefix) => {
    const cleanPrefix = normPath(prefix);
    return clean === cleanPrefix || clean.startsWith(`${cleanPrefix}/`);
  });
}

function defaultRenderLink({ href, className, onClick, children, ...rest }: ElvanShellLinkRenderProps) {
  return (
    <a href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

/**
 * First-party React implementation recovering the exact original Elvan WebShell,
 * DesktopTopBar, MobileTopBar, FloatingNavigation, Sliding Pill Indicator physics,
 * EdgeFade, MobileHeaderMenu dropdown transitions, and SidebarPreferences popups.
 */
export function ElvanShell({
  pathname,
  navigationType = 'PUSH',
  rootPaths = ['/', '/writings', '/tools', '/downloads', '/about'],
  navItems,
  mobileNavigation = true,
  backHref,
  backAriaLabel = 'Go back',
  backTitle = 'Go to previous page',
  onBackClick,
  desktopHref,
  desktopTitle,
  desktopSubtitle,
  desktopTitleLang,
  desktopSubtitleLang,
  desktopBadge,
  desktopTopBarActions,
  mobileTitle,
  mobileSubtitle,
  mobileTitleLang = 'en',
  mobileSubtitleLang = 'ta',
  mobileTitleCentered = false,
  mobileCustomPair = false,
  hideMobileHeaderControls = false,
  navigationAriaLabel = 'Main navigation',
  desktopTopBarAriaLabel = 'Desktop Top Bar',
  profileSrc,
  profileAlt = 'Profile',
  profileName = 'Elvan',
  languageTriggerLabel = 'Language',
  languageTriggerAriaLabel = 'Language',
  appearanceTriggerAriaLabel = 'Appearance and settings',
  languagePreferences,
  appearancePreferences,
  popupLinks = [],
  themeMode = 'auto',
  renderLink = defaultRenderLink,
  footer,
  children,
}: ElvanShellProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [desktopActionsEl, setDesktopActionsEl] = useState<HTMLDivElement | null>(null);
  const [appShellEl, setAppShellEl] = useState<HTMLDivElement | null>(null);
  const assignShellRef = useCallback((el: HTMLDivElement | null) => {
    (shellRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    setAppShellEl(el);
  }, []);
  const sidebarRef = useRef<HTMLElement>(null);
  const navTrackRef = useRef<HTMLDivElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const settingsContainerRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileCloseTimerRef = useRef<number>(0);

  const prevPathRef = useRef<string>(normPath(pathname));
  const pendingMotionHintRef = useRef<NavMotionClass | null>(null);
  const [motionClass, setMotionClass] = useState<NavMotionClass>('nav-initial');
  const [activeDesktopPopup, setActiveDesktopPopup] = useState<'language' | 'settings' | null>(null);
  const [mobileMenuPanel, setMobileMenuPanel] = useState<'language' | 'appearance' | null>(null);
  const [mobileMenuPhase, setMobileMenuPhase] = useState<'closed' | 'entering' | 'open' | 'closing'>('closed');

  const cleanPath = normPath(pathname);

  // Route transition classifier matching shell-runtime.js
  useLayoutEffect(() => {
    const from = prevPathRef.current;
    const to = cleanPath;
    if (from === to) return;
    prevPathRef.current = to;

    const hint = pendingMotionHintRef.current;
    pendingMotionHintRef.current = null;
    if (hint) {
      setMotionClass(hint);
      return;
    }

    if (navigationType === 'POP') {
      setMotionClass('nav-pop');
      return;
    }

    const fromIdx = navItems.findIndex((item) => isNavItemActive(from, item));
    const toIdx = navItems.findIndex((item) => isNavItemActive(to, item));
    const fromIsRoot = rootPaths.includes(from);
    const toIsRoot = rootPaths.includes(to);

    if (fromIsRoot && toIsRoot) {
      setMotionClass('nav-tab');
      return;
    }

    const fromDepth = getPathDepth(from, rootPaths);
    const toDepth = getPathDepth(to, rootPaths);
    if (toDepth > fromDepth) {
      setMotionClass('nav-push');
    } else if (toDepth < fromDepth) {
      setMotionClass('nav-pop');
    } else if (fromIdx !== toIdx && fromIdx >= 0 && toIdx >= 0) {
      setMotionClass(toIdx > fromIdx ? 'nav-push' : 'nav-pop');
    } else {
      setMotionClass('nav-fade');
    }
  }, [cleanPath, navigationType, navItems, rootPaths]);

  // Capture explicit navigation motion hints (`rel="prev|next"`, `data-nav-motion="fade"`)
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const onCaptureClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a') : null;
      if (!anchor) return;
      const rel = (anchor.getAttribute('rel') || '').split(/\s+/);
      if (rel.includes('next')) pendingMotionHintRef.current = 'nav-push';
      else if (rel.includes('prev')) pendingMotionHintRef.current = 'nav-pop';
      else if (anchor.getAttribute('data-nav-motion') === 'fade') pendingMotionHintRef.current = 'nav-fade';
    };
    shell.addEventListener('click', onCaptureClick, true);
    return () => shell.removeEventListener('click', onCaptureClick, true);
  }, []);

  // Floating Pill Physics & Gesture Tracking (faithful port of shell-runtime.js `bindFloatingNav`)
  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    const track = navTrackRef.current;
    if (!sidebar || !track) return;

    const pill = track.querySelector<HTMLElement>('.mobile-nav-pill');
    if (!pill) return;

    const mobileQuery = window.matchMedia('(max-width: 768px)');
    let travelTimer = 0;

    const visibleLinks = () =>
      Array.from(track.querySelectorAll<HTMLAnchorElement>('.nav-item')).filter((el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && el.offsetWidth > 0 && el.offsetHeight > 0;
      });

    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

    const positionPill = (link: HTMLAnchorElement, fingerCoord?: number) => {
      if (mobileQuery.matches) {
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
        return;
      }

      const trackH = track.clientHeight;
      const w = link.offsetWidth;
      const h = link.offsetHeight;
      const x = link.offsetLeft;
      let y = link.offsetTop;
      if (typeof fingerCoord === 'number') {
        const rect = track.getBoundingClientRect();
        const scaleY = trackH > 0 ? rect.height / trackH : 1;
        const localY = (fingerCoord - rect.top) / (scaleY || 1);
        y = localY - h / 2;
      }
      y = clamp(y, 0, Math.max(0, trackH - h));
      pill.style.setProperty('--pill-x', `${x}px`);
      pill.style.setProperty('--pill-y', `${y}px`);
      pill.style.setProperty('--pill-width', `${w}px`);
      pill.style.setProperty('--pill-height', `${h}px`);
      pill.setAttribute('data-ready', 'true');
    };

    const syncPill = () => {
      const links = visibleLinks();
      const activeLink = links.find((l) => l.classList.contains('active')) || links[0];
      if (!activeLink) {
        pill.removeAttribute('data-ready');
        return;
      }
      positionPill(activeLink);
    };

    const pulseTravel = () => {
      window.clearTimeout(travelTimer);
      track.setAttribute('data-traveling', 'true');
      travelTimer = window.setTimeout(() => track.removeAttribute('data-traveling'), 150);
    };

    const nearestLink = (clientX: number, clientY: number) => {
      const links = visibleLinks();
      let best: HTMLAnchorElement | null = null;
      let bestDist = Infinity;
      for (const link of links) {
        const rect = link.getBoundingClientRect();
        const dist = mobileQuery.matches
          ? Math.abs(clientX - (rect.left + rect.width / 2))
          : Math.abs(clientY - (rect.top + rect.height / 2));
        if (dist < bestDist) {
          bestDist = dist;
          best = link;
        }
      }
      return best;
    };

    let gesture: {
      pointerId: number;
      pointerType: string;
      startX: number;
      startY: number;
      dragging: boolean;
      downLink: HTMLAnchorElement | null;
      currentTarget: HTMLAnchorElement | null;
    } | null = null;
    let suppressNativeClickUntil = 0;

    const clearPreview = () => {
      track.querySelectorAll('.nav-preview').forEach((el) => el.classList.remove('nav-preview'));
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      const direct = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('.nav-item') : null;
      if (direct) direct.setAttribute('data-tip-suppressed', 'true');
      track.setAttribute('data-pressing', 'true');
      if (direct && !direct.classList.contains('active')) {
        clearPreview();
        direct.classList.add('nav-preview');
        positionPill(direct);
        pulseTravel();
      }
      gesture = {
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
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const delta = mobileQuery.matches
        ? Math.abs(event.clientX - gesture.startX)
        : Math.abs(event.clientY - gesture.startY);
      if (!gesture.dragging && delta >= 8) {
        gesture.dragging = true;
        track.setAttribute('data-dragging', 'true');
        try {
          track.setPointerCapture(event.pointerId);
        } catch {
          // Ignore in headless tests.
        }
      }
      if (!gesture.dragging) return;
      const hit = nearestLink(event.clientX, event.clientY);
      if (hit) {
        if (hit !== gesture.currentTarget) {
          gesture.currentTarget = hit;
          clearPreview();
          if (!hit.classList.contains('active')) hit.classList.add('nav-preview');
        }
        positionPill(hit, mobileQuery.matches ? event.clientX : event.clientY);
      }
    };

    const finishGesture = (event: PointerEvent, cancelled = false) => {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const activeGesture = gesture;
      gesture = null;
      track.removeAttribute('data-pressing');
      track.removeAttribute('data-dragging');
      clearPreview();
      track.querySelectorAll('[data-tip-suppressed]').forEach((el) => el.removeAttribute('data-tip-suppressed'));

      const hit = cancelled ? null : nearestLink(event.clientX, event.clientY) || activeGesture.currentTarget;
      const isMouseAbort =
        !cancelled &&
        activeGesture.pointerType === 'mouse' &&
        !activeGesture.dragging &&
        activeGesture.downLink !== (event.target instanceof Element ? event.target.closest('.nav-item') : null);

      if (cancelled || isMouseAbort || !hit) {
        syncPill();
        return;
      }

      if (hit.classList.contains('active') && !activeGesture.dragging) {
        if (window.scrollY > 24) window.scrollTo({ top: 0, behavior: 'smooth' });
        syncPill();
        return;
      }

      if (activeGesture.dragging || activeGesture.pointerType !== 'mouse') {
        positionPill(hit);
        suppressNativeClickUntil = Date.now() + 260;
        hit.click();
      } else {
        syncPill();
      }
    };

    const onPointerCancel = (event: PointerEvent) => finishGesture(event, true);
    const onLostCapture = (event: PointerEvent) => finishGesture(event, true);
    const onClickCapture = (event: MouseEvent) => {
      if (event.isTrusted && Date.now() < suppressNativeClickUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncPill) : null;
    ro?.observe(track);
    const onChange = () => syncPill();
    mobileQuery.addEventListener('change', onChange);
    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', finishGesture);
    track.addEventListener('pointercancel', onPointerCancel);
    track.addEventListener('lostpointercapture', onLostCapture);
    track.addEventListener('click', onClickCapture, true);

    syncPill();

    return () => {
      window.clearTimeout(travelTimer);
      ro?.disconnect();
      mobileQuery.removeEventListener('change', onChange);
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', finishGesture);
      track.removeEventListener('pointercancel', onPointerCancel);
      track.removeEventListener('lostpointercapture', onLostCapture);
      track.removeEventListener('click', onClickCapture, true);
    };
  }, [cleanPath, navItems, mobileNavigation]);

  // Desktop scroll title fade & Mobile scroll-chrome auto-hide / edge-fade attributes
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const mobileChrome = window.matchMedia('(max-width: 768px)');
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let prevDownSpeed = 0;
    let fastDownTravel = 0;
    let chromeIdleTimer = 0;
    let raf = 0;

    const syncChromeState = () => {
      raf = 0;
      const sy = window.scrollY;
      // Desktop title fade
      const dtProgress = Math.max(0, Math.min(1, (sy - 8) / 44));
      shell.style.setProperty('--desktop-title-opacity', String(1 - dtProgress));
      shell.style.setProperty('--desktop-title-offset', `${(-8 * dtProgress).toFixed(2)}px`);
      shell.classList.toggle('is-title-faded', dtProgress >= 0.85);
      shell.toggleAttribute('data-desktop-scrolled', sy > 4);

      // Mobile title fade & top/bottom content collision detection
      const mProgress = Math.max(0, Math.min(1, (sy - 12) / 64));
      shell.style.setProperty('--mobile-title-opacity', String(1 - mProgress));
      shell.style.setProperty('--mobile-title-offset', `${(-8 * mProgress).toFixed(2)}px`);

      if (mobileChrome.matches) {
        const topbar = shell.querySelector<HTMLElement>('.mobile-topbar');
        const headerBottom = topbar ? topbar.getBoundingClientRect().bottom - 2 : 62;
        const mainBody = shell.querySelector('.main-content-body');
        let underTop = false;
        if (mainBody) {
          const candidates = mainBody.querySelectorAll('h1, h2, p, a, article, section, .category-card, .store-app-card, .home-work-card');
          for (const el of Array.from(candidates)) {
            const rect = el.getBoundingClientRect();
            if (rect.height <= 0) continue;
            if (rect.top < headerBottom && rect.bottom > 4) {
              underTop = true;
              break;
            }
          }
        }
        shell.toggleAttribute('data-mobile-scrolled', underTop);

        const hasDock = Boolean(shell.querySelector(':scope > .writing-list-dock, :scope > .tool-mobile-dock'));
        const threshold = hasDock ? 2 : 10;
        const underBottom = sy + window.innerHeight < document.documentElement.scrollHeight - threshold;
        shell.toggleAttribute('data-mobile-bottom-fade', underBottom);
      } else {
        shell.removeAttribute('data-mobile-scrolled');
        shell.removeAttribute('data-mobile-bottom-fade');
        shell.removeAttribute('data-scroll-chrome-hidden');
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncChromeState);

      if (!mobileChrome.matches) return;
      const now = performance.now();
      const sy = window.scrollY;
      const delta = sy - lastScrollY;
      const dt = Math.max(8, now - lastScrollTime);
      lastScrollY = sy;
      lastScrollTime = now;

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const searchOpen = Boolean(shell.querySelector(':scope > .writing-search-dock:not([hidden])'));
      const sheetOpen = Boolean(document.querySelector('.writing-controls-sheet[open]'));
      if (sy <= 36 || scrollable <= 48 || mobileMenuPhase !== 'closed' || searchOpen || sheetOpen) {
        fastDownTravel = 0;
        prevDownSpeed = 0;
        shell.removeAttribute('data-scroll-chrome-hidden');
        return;
      }

      if (delta < -2) {
        fastDownTravel = 0;
        prevDownSpeed = 0;
        shell.removeAttribute('data-scroll-chrome-hidden');
        return;
      }

      if (delta > 0) {
        const downSpeed = (delta / dt) * 1000;
        if (downSpeed >= 780 || (downSpeed >= 580 && prevDownSpeed >= 180 && downSpeed > prevDownSpeed * 1.12)) {
          fastDownTravel += delta;
        } else {
          fastDownTravel = 0;
        }
        prevDownSpeed = downSpeed;
        if (fastDownTravel >= 22 || (downSpeed >= 780 && delta >= 24)) {
          shell.setAttribute('data-scroll-chrome-hidden', '');
        }
        window.clearTimeout(chromeIdleTimer);
        chromeIdleTimer = window.setTimeout(() => {
          shell.removeAttribute('data-scroll-chrome-hidden');
        }, 210);
      }
    };

    const onScrollEnd = () => {
      fastDownTravel = 0;
      prevDownSpeed = 0;
      shell.removeAttribute('data-scroll-chrome-hidden');
    };

    syncChromeState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('resize', syncChromeState);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(chromeIdleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', syncChromeState);
    };
  }, [cleanPath, mobileMenuPhase]);

  // Desktop sidebar popups close on Escape / outside pointer / focusout
  useEffect(() => {
    if (!activeDesktopPopup) return;

    const close = () => setActiveDesktopPopup(null);
    const activeContainer =
      activeDesktopPopup === 'language' ? langContainerRef.current : settingsContainerRef.current;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        const trigger = activeContainer?.querySelector<HTMLButtonElement>('.settings-trigger');
        close();
        trigger?.focus({ preventScroll: true });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (activeContainer && e.target instanceof Node && !activeContainer.contains(e.target)) {
        close();
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      if (activeContainer && e.relatedTarget instanceof Node && !activeContainer.contains(e.relatedTarget)) {
        close();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    activeContainer?.addEventListener('focusout', onFocusOut);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
      activeContainer?.removeEventListener('focusout', onFocusOut);
    };
  }, [activeDesktopPopup]);

  // Mobile dropdown open/close transitions (`170ms`/`135ms` state machine matching shell-runtime.js)
  const openOrToggleMobileMenu = useCallback(
    (panel: 'language' | 'appearance') => {
      window.clearTimeout(mobileCloseTimerRef.current);
      if (mobileMenuPanel === panel && (mobileMenuPhase === 'open' || mobileMenuPhase === 'entering')) {
        setMobileMenuPhase('closing');
        mobileCloseTimerRef.current = window.setTimeout(() => {
          setMobileMenuPhase('closed');
          setMobileMenuPanel(null);
        }, 145);
        return;
      }

      setMobileMenuPanel(panel);
      if (mobileMenuPhase === 'closed' || mobileMenuPhase === 'closing') {
        setMobileMenuPhase('entering');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setMobileMenuPhase('open');
          });
        });
      } else {
        setMobileMenuPhase('open');
      }
    },
    [mobileMenuPanel, mobileMenuPhase],
  );

  const closeMobileMenu = useCallback(() => {
    window.clearTimeout(mobileCloseTimerRef.current);
    if (mobileMenuPhase === 'closed') return;
    setMobileMenuPhase('closing');
    mobileCloseTimerRef.current = window.setTimeout(() => {
      setMobileMenuPhase('closed');
      setMobileMenuPanel(null);
    }, 145);
  }, [mobileMenuPhase]);

  useEffect(() => {
    closeMobileMenu();
    setActiveDesktopPopup(null);
  }, [cleanPath]);

  useEffect(() => {
    if (mobileMenuPhase === 'closed') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMobileMenu();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuPhase, closeMobileMenu]);

  useEffect(() => () => window.clearTimeout(mobileCloseTimerRef.current), []);

  const mobileDropdownOpen = mobileMenuPhase !== 'closed';
  const dropdownPhaseClass =
    mobileMenuPhase === 'entering'
      ? 'is-entering'
      : mobileMenuPhase === 'open'
        ? 'is-open'
        : mobileMenuPhase === 'closing'
          ? 'is-closing'
          : '';

  const mobileHasControls = !hideMobileHeaderControls && Boolean(languagePreferences || appearancePreferences);

  return (
    <ElvanShellContext.Provider value={{ appShellEl, desktopActionsEl }}>
      <div
        ref={assignShellRef}
        id="app-shell"
      className={`app-shell navil-web-shell elvan-web-shell ${motionClass}`.trim()}
      data-root-paths={JSON.stringify(rootPaths)}
      data-no-mobile-actions={hideMobileHeaderControls ? '' : undefined}
      style={{ display: 'flex' }}
    >
      {/* Desktop Top Bar */}
      <header className="desktop-topbar" aria-label={desktopTopBarAriaLabel}>
        <div className="desktop-topbar-content-zone">
          <div className="desktop-topbar-left">
            {backHref &&
              renderLink({
                href: backHref,
                className: 'desktop-topbar-circle-back-btn',
                'aria-label': backAriaLabel,
                title: backTitle,
                'data-page-back': true,
                onClick: onBackClick ? (e) => onBackClick(backHref, e) : undefined,
                children: <ElvanIcon name="CaretLeft" weight="bold" size={20} />,
              })}
            {renderLink({
              href: desktopHref || cleanPath,
              className: 'desktop-topbar-brand',
              children: (
                <div className="desktop-topbar-title-row">
                  <div className="desktop-topbar-titles">
                    <span className="desktop-topbar-title" lang={desktopTitleLang}>
                      {desktopTitle}
                    </span>
                    {desktopSubtitle && (
                      <span className="desktop-topbar-subtitle" lang={desktopSubtitleLang}>
                        {desktopSubtitle}
                      </span>
                    )}
                  </div>
                  {desktopBadge && <span className="desktop-topbar-badge">{desktopBadge}</span>}
                </div>
              ),
            })}
          </div>
          <div className="desktop-topbar-right" id="desktop-topbar-actions">
            <div ref={setDesktopActionsEl} style={{ display: 'contents' }} />
            {desktopTopBarActions}
          </div>
        </div>
      </header>

      {/* Floating Vertical Desktop Rail & Mobile Floating Bottom Capsule Dock */}
      <nav
        ref={sidebarRef}
        id="app-sidebar"
        className={`sidebar ${!mobileNavigation ? 'mobile-hidden-nav' : ''}`.trim()}
        aria-label={navigationAriaLabel}
      >
        <div className="sidebar-backdrop" />
        <div className="sidebar-top">
          <div ref={navTrackRef} className="sidebar-nav">
            <span className="mobile-nav-pill" aria-hidden="true" />
            {navItems.map((item) => {
              const active = isNavItemActive(cleanPath, item);
              const visibilityClass =
                item.visibility === 'desktop'
                  ? 'desktop-only'
                  : item.visibility === 'mobile'
                    ? 'mobile-only-nav-item'
                    : '';
              const itemClasses = ['nav-item', active ? 'active' : '', visibilityClass].filter(Boolean).join(' ');
              const tipValue = item.badge && item.tooltip ? `${item.tooltip} (${item.badge})` : item.tooltip;

              return (
                <React.Fragment key={item.key}>
                  {renderLink({
                    href: item.href,
                    className: itemClasses,
                    'aria-current': active ? 'page' : undefined,
                    'data-nav-key': item.key,
                    'data-tip': tipValue,
                    children: (
                      <>
                        <span className="nav-icon" aria-hidden="true">
                          {item.avatarSrc ? (
                            <img src={item.avatarSrc} alt="" className="nav-profile-avatar" draggable={false} />
                          ) : item.icon ? (
                            <>
                              <ElvanIcon name={item.icon} weight={item.iconWeight ?? 'light'} size="100%" className="nav-svg-reg" />
                              <ElvanIcon name={item.icon} weight="fill" size="100%" className="nav-svg-fill" />
                            </>
                          ) : null}
                        </span>
                        <div className="nav-text-container">
                          <span className="label">
                            <span>{item.label}</span>
                            {item.badge && <span className="nav-badge desktop-only is-active-badge">{item.badge}</span>}
                          </span>
                          {item.subLabel && <span className="sub-label desktop-only">{item.subLabel}</span>}
                        </div>
                      </>
                    ),
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Desktop Rail Bottom Preference Controls */}
        {(languagePreferences || appearancePreferences || popupLinks.length > 0) && (
          <div className="sidebar-bottom">
            {languagePreferences && (
              <div ref={langContainerRef} className="settings-profile-container" data-sidebar-popup="">
                <button
                  type="button"
                  id="language-trigger-btn"
                  className="settings-trigger language-trigger"
                  aria-label={languageTriggerAriaLabel}
                  aria-controls="language-popup"
                  aria-expanded={activeDesktopPopup === 'language'}
                  onClick={() => setActiveDesktopPopup((prev) => (prev === 'language' ? null : 'language'))}
                >
                  <ElvanIcon name="Translate" size={18} />
                  <span>{languageTriggerLabel}</span>
                </button>
                <div id="language-popup" className="settings-popup side-popup" hidden={activeDesktopPopup !== 'language'}>
                  {languagePreferences}
                </div>
              </div>
            )}

            {(appearancePreferences || popupLinks.length > 0) && (
              <div ref={settingsContainerRef} className="settings-profile-container" data-sidebar-popup="">
                <button
                  type="button"
                  id="settings-trigger-btn"
                  className="settings-trigger"
                  aria-label={appearanceTriggerAriaLabel}
                  aria-controls="settings-popup"
                  aria-expanded={activeDesktopPopup === 'settings'}
                  onClick={() => setActiveDesktopPopup((prev) => (prev === 'settings' ? null : 'settings'))}
                >
                  <div className="settings-avatar">
                    {profileSrc ? (
                      <img src={profileSrc} alt={profileAlt} />
                    ) : (
                      <ElvanIcon name="User" size={20} />
                    )}
                  </div>
                  <div className="settings-text">
                    <span className="settings-name">{profileName}</span>
                  </div>
                  <span className="settings-theme-icon" aria-hidden="true">
                    <ElvanIcon name={themeMode === 'light' ? 'Sun' : themeMode === 'dark' ? 'Moon' : 'CircleHalf'} size={18} />
                  </span>
                </button>
                <div id="settings-popup" className="settings-popup side-popup" hidden={activeDesktopPopup !== 'settings'}>
                  <div className="popup-theme-section">
                    {appearancePreferences}
                    {popupLinks.length > 0 && (
                      <div className="settings-popup-links">
                        {popupLinks.map((link) => (
                          <React.Fragment key={link.href}>
                            {renderLink({
                              href: link.href,
                              className: 'settings-popup-link',
                              onClick: () => setActiveDesktopPopup(null),
                              children: (
                                <>
                                  <span>{link.label}</span>
                                  {link.secondaryLabel && (
                                    <span style={{ fontSize: '0.74rem', opacity: 0.65 }}>{link.secondaryLabel}</span>
                                  )}
                                </>
                              ),
                            })}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Edge Fades */}
      <div className="mobile-edge-fade mobile-edge-fade--top" aria-hidden="true" />
      <div className="mobile-edge-fade mobile-edge-fade--bottom" aria-hidden="true" />

      {/* Mobile Top Bar */}
      {backHref && <div className="mobile-back-glass mobile-glass-fill" aria-hidden="true" />}
      <header className={`mobile-topbar ${backHref ? 'has-back' : ''} ${mobileTitleCentered ? 'is-centered' : ''}`.trim()}>
        <div className="mobile-topbar-left">
          {backHref &&
            renderLink({
              href: backHref,
              className: 'mobile-back-btn',
              'aria-label': backAriaLabel,
              'data-page-back': true,
              onClick: onBackClick ? (e) => onBackClick(backHref, e) : undefined,
              children: <ElvanIcon name="CaretLeft" weight="bold" size={20} />,
            })}
        </div>
        <div className="brand">
          <div className="mobile-brand-labels" data-about-copy-pair={mobileCustomPair ? '' : undefined}>
            <span lang={mobileTitleLang}>{mobileTitle}</span>
            {mobileSubtitle && (
              <span lang={mobileSubtitleLang} data-about-tamil={mobileCustomPair ? '' : undefined}>
                {mobileSubtitle}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Top-Right Language & Appearance Controls */}
      {mobileHasControls && (
        <>
          <div className="mobile-controls-glass mobile-glass-fill" aria-hidden="true" />
          <div className="mobile-header-controls">
            {languagePreferences && (
              <button
                type="button"
                id="mobile-language-btn"
                className={`top-dot-btn ${mobileMenuPanel === 'language' && mobileMenuPhase !== 'closed' ? 'active' : ''}`.trim()}
                aria-label={languageTriggerAriaLabel}
                aria-controls="mobile-language-panel"
                aria-expanded={mobileMenuPanel === 'language' && mobileMenuPhase !== 'closed'}
                onClick={() => openOrToggleMobileMenu('language')}
              >
                <ElvanIcon name="Translate" size={16} />
              </button>
            )}
            {appearancePreferences && (
              <button
                type="button"
                id="mobile-appearance-btn"
                className={`top-dot-btn ${mobileMenuPanel === 'appearance' && mobileMenuPhase !== 'closed' ? 'active' : ''}`.trim()}
                aria-label={appearanceTriggerAriaLabel}
                aria-controls="mobile-appearance-panel"
                aria-expanded={mobileMenuPanel === 'appearance' && mobileMenuPhase !== 'closed'}
                onClick={() => openOrToggleMobileMenu('appearance')}
              >
                <ElvanIcon name="Sun" size={18} className="theme-ind theme-ind-light" />
                <ElvanIcon name="Moon" size={18} className="theme-ind theme-ind-dark" />
                <ElvanIcon name="CircleHalf" size={18} className="theme-ind theme-ind-auto" />
              </button>
            )}
          </div>

          <div
            id="mobile-menu-backdrop"
            className={`menu-backdrop ${dropdownPhaseClass}`.trim()}
            style={{ display: mobileDropdownOpen ? 'block' : 'none' }}
            onClick={closeMobileMenu}
          />
          <div
            ref={mobileDropdownRef}
            id="mobile-menu-dropdown"
            className={`top-menu-dropdown ${mobileMenuPanel === 'language' ? 'is-language-panel' : ''} ${dropdownPhaseClass}`.trim()}
            tabIndex={-1}
            style={{ display: mobileDropdownOpen ? 'block' : 'none' }}
          >
            <div id="mobile-language-panel" hidden={mobileMenuPanel !== 'language'}>
              {languagePreferences}
            </div>
            <div id="mobile-appearance-panel" hidden={mobileMenuPanel !== 'appearance'}>
              {appearancePreferences}
              {popupLinks.length > 0 && (
                <div className="settings-popup-links">
                  {popupLinks.map((link) => (
                    <React.Fragment key={link.href}>
                      {renderLink({
                        href: link.href,
                        className: 'settings-popup-link',
                        onClick: closeMobileMenu,
                        children: (
                          <>
                            <span>{link.label}</span>
                            {link.secondaryLabel && (
                              <span style={{ fontSize: '0.74rem', opacity: 0.65 }}>{link.secondaryLabel}</span>
                            )}
                          </>
                        ),
                      })}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Main Content Container */}
      <main
        id="app-main-content"
        className={`main-content ${!mobileNavigation ? 'no-bottom-nav mobile-full-width' : ''}`.trim()}
        style={{ flexGrow: 1, minHeight: '100vh' }}
      >
        <div className="main-content-body">
          {children}
          {footer}
        </div>
      </main>
    </div>
    </ElvanShellContext.Provider>
  );
}
