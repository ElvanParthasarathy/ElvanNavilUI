import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ElvanIcon, type IconName } from '../icons';
import { DesktopWorkspaceSidebar, type DesktopSecondaryNavItem } from './DesktopWorkspaceSidebar';
import { useFloatingNavPill } from './useFloatingNavPill';
import { useScrollChrome } from './useScrollChrome';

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
  shortLabel?: React.ReactNode;
  /** @deprecated Monolingual interface uses single label + optional shortLabel */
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
  /** @deprecated Monolingual interface uses single label */
  secondaryLabel?: React.ReactNode;
  shortLabel?: React.ReactNode;
  icon?: IconName;
  prefixes?: ReadonlyArray<string>;
}

export interface ElvanShellLinkRenderProps {
  href: string;
  className?: string;
  'aria-current'?: 'page';
  'aria-label'?: string;
  title?: string;
  rel?: string;
  'data-nav-key'?: string;
  'data-nav-prefixes'?: string;
  'data-tip'?: string;
  'data-page-back'?: boolean;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onPointerDown?: (event: React.PointerEvent<HTMLAnchorElement>) => void;
  children: React.ReactNode;
}

export interface ElvanShellProps {
  pathname: string;
  navigationType?: 'PUSH' | 'POP' | 'REPLACE';
  rootPaths?: ReadonlyArray<string>;
  navItems: ReadonlyArray<ElvanShellNavItem>;
  desktopSecondaryLinks?: ReadonlyArray<DesktopSecondaryNavItem>;
  sidebarCollapseLabel?: string;
  sidebarExpandLabel?: string;
  mobileNavigation?: boolean;
  backHref?: string;
  backAriaLabel?: string;
  backTitle?: string;
  onBackClick?: (fallbackHref: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  desktopHref?: string;
  desktopTitle?: React.ReactNode;
  /** @deprecated Monolingual header uses title without duplicate subtitle translation */
  desktopSubtitle?: React.ReactNode;
  desktopTitleLang?: string;
  desktopSubtitleLang?: string;
  desktopBadge?: React.ReactNode;
  desktopTopBarActions?: React.ReactNode;
  mobileTitle?: React.ReactNode;
  /** @deprecated Monolingual header uses title without duplicate subtitle translation */
  mobileSubtitle?: React.ReactNode;
  mobileTitleLang?: string;
  mobileSubtitleLang?: string;
  mobileTitleCentered?: boolean;
  /** @deprecated */
  mobileCustomPair?: boolean;
  hideMobileHeaderControls?: boolean;
  navigationAriaLabel?: string;
  desktopTopBarAriaLabel?: string;
  profileSrc?: string;
  profileAlt?: string;
  profileName?: string;
  languageTriggerLabel?: React.ReactNode;
  languageTriggerShortLabel?: React.ReactNode;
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
  return (path || '/').toLowerCase().replace(/\/$/, '') || '/';
}

function getPathDepth(path: string, rootPaths: ReadonlyArray<string>): number {
  const p = normPath(path);
  if (p === '/') return 0;
  if (rootPaths.map(normPath).includes(p)) return 1;
  const hubs = ['/writings', '/arts', '/products', '/projects', '/downloads', '/portfolio', '/settings', '/resume'];
  if (hubs.includes(p)) return 2;
  if (p.startsWith('/writings/stories/series/')) return 4;
  const segments = p.split('/').filter(Boolean);
  if (segments[0] === 'products') {
    if (segments.length === 2) return 2;
    if (segments[2] === 'versions' && segments.length === 3) return 3;
    return 4;
  }
  if (segments.length === 2 && (segments[0] === 'writings' || segments[0] === 'arts')) return 3;
  if (segments.length >= 3 && (segments[0] === 'writings' || segments[0] === 'arts')) return 5;
  return segments.length + 1;
}

function isNavItemActive(
  pathname: string,
  item: { href: string; prefixes?: ReadonlyArray<string> },
): boolean {
  const clean = normPath(pathname);
  const href = normPath(item.href);
  if (clean === href) return true;
  if (!item.prefixes || item.prefixes.length === 0) return false;
  return item.prefixes.some((prefix) => {
    const cleanPrefix = normPath(prefix);
    return clean === cleanPrefix || clean.startsWith(`${cleanPrefix}/`);
  });
}

function defaultRenderLink({
  href,
  className,
  onClick,
  onPointerDown,
  children,
  ...rest
}: ElvanShellLinkRenderProps) {
  return (
    <a href={href} className={className} onClick={onClick} onPointerDown={onPointerDown} {...rest}>
      {children}
    </a>
  );
}

/**
 * Modular first-party shell integrating Jekel BMS desktop left navigation (`>= 769px`),
 * original floating mobile bottom navigation (`<= 768px`) with persistent sliding pill physics,
 * scroll-reactive chrome, responsive headers, and accessible popups.
 */
export function ElvanShell({
  pathname,
  navigationType = 'PUSH',
  rootPaths = ['/', '/products', '/writings', '/arts', '/tools', '/about'],
  navItems,
  desktopSecondaryLinks,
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
  mobileSubtitleLang = 'en',
  mobileTitleCentered = false,
  hideMobileHeaderControls = false,
  navigationAriaLabel = 'Main navigation',
  desktopTopBarAriaLabel = 'Desktop Top Bar',
  profileSrc,
  profileAlt = 'Profile',
  profileName = 'Elvan',
  languageTriggerLabel = 'Language',
  languageTriggerShortLabel,
  languageTriggerAriaLabel = 'Language',
  appearanceTriggerAriaLabel = 'Appearance and settings',
  languagePreferences,
  appearancePreferences,
  popupLinks = [],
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

  const navTrackRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileCloseTimerRef = useRef<number>(0);

  const prevPathRef = useRef<string>(normPath(pathname));
  const pendingMotionHintRef = useRef<NavMotionClass | null>(null);
  const routeStageSeqRef = useRef(0);
  const [motionClass, setMotionClass] = useState<NavMotionClass>('nav-initial');
  const [routeStageKey, setRouteStageKey] = useState(0);
  const [mobileMenuPanel, setMobileMenuPanel] = useState<'language' | 'appearance' | null>(null);
  const [mobileMenuPhase, setMobileMenuPhase] = useState<'closed' | 'entering' | 'open' | 'closing'>('closed');

  const cleanPath = normPath(pathname);

  useLayoutEffect(() => {
    const from = prevPathRef.current;
    const to = cleanPath;
    if (from === to) return;
    prevPathRef.current = to;
    routeStageSeqRef.current += 1;
    setRouteStageKey(routeStageSeqRef.current);

    const hint = pendingMotionHintRef.current;
    pendingMotionHintRef.current = null;
    if (hint) {
      setMotionClass(hint);
      return;
    }

    const fromIdx = navItems.findIndex((item) => isNavItemActive(from, item));
    const toIdx = navItems.findIndex((item) => isNavItemActive(to, item));
    const normRoots = rootPaths.map(normPath);
    const fromIsRoot = normRoots.includes(from);
    const toIsRoot = normRoots.includes(to);

    if (fromIsRoot && toIsRoot) {
      setMotionClass('nav-tab');
      return;
    }

    if (navigationType === 'POP') {
      setMotionClass('nav-pop');
      return;
    }

    const fromDepth = getPathDepth(from, normRoots);
    const toDepth = getPathDepth(to, normRoots);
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

  // Persistent mobile floating capsule pill physics (ref-backed, survives route changes cleanly)
  useFloatingNavPill(navTrackRef, cleanPath, mobileNavigation, navItems.length);

  // Synchronize inert attribute on mobile dock when hidden on deep sub-pages
  useEffect(() => {
    const el = mobileNavRef.current;
    if (!el) return;
    if (mobileNavigation) {
      el.removeAttribute('inert');
    } else {
      el.setAttribute('inert', '');
    }
  }, [mobileNavigation]);

  // Desktop title scroll fade & Mobile chrome/edge fade detection
  useScrollChrome(shellRef, cleanPath, mobileMenuPhase);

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

  const resolvedDesktopSecondary: readonly DesktopSecondaryNavItem[] =
    desktopSecondaryLinks ??
    popupLinks.map((link) => ({
      href: link.href,
      label: link.label,
      shortLabel: link.shortLabel,
      icon: link.icon,
      prefixes: link.prefixes,
    }));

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
                  children: <ElvanIcon name="CaretLeft" weight="bold" size={18} />,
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

        {/* Jekel BMS Inspired Floating Desktop Workspace Sidebar (`>= 769px`) */}
        <DesktopWorkspaceSidebar
          cleanPath={cleanPath}
          navigationAriaLabel={navigationAriaLabel}
          brandName={profileName}
          brandAvatarSrc={profileSrc}
          brandAvatarAlt={profileAlt}
          navItems={navItems}
          secondaryLinks={resolvedDesktopSecondary}
          languageTriggerLabel={languageTriggerLabel}
          languageTriggerShortLabel={languageTriggerShortLabel}
          languageTriggerAriaLabel={languageTriggerAriaLabel}
          languagePreferences={languagePreferences}
          appearancePreferences={appearancePreferences}
          renderLink={renderLink}
          isItemActive={isNavItemActive}
        />

        {/* Original Mobile Floating Capsule Dock (`<= 768px`) */}
        <nav
          ref={mobileNavRef}
          id="app-sidebar"
          className={`sidebar mobile-floating-nav ${!mobileNavigation ? 'mobile-hidden-nav' : ''}`.trim()}
          aria-label={navigationAriaLabel}
          aria-hidden={!mobileNavigation || undefined}
        >
          <div className="sidebar-backdrop" />
          <div className="sidebar-top">
            <div ref={navTrackRef} className="sidebar-nav">
              <span className="mobile-nav-pill" aria-hidden="true" />
              {navItems
                .filter((item) => item.visibility !== 'desktop')
                .map((item) => {
                  const active = isNavItemActive(cleanPath, item);
                  const visibilityClass =
                    item.visibility === 'mobile' ? 'mobile-only-nav-item' : '';
                  const itemClasses = ['nav-item', active ? 'active' : '', visibilityClass]
                    .filter(Boolean)
                    .join(' ');
                  const tipValue = item.badge && item.tooltip ? `${item.tooltip} (${item.badge})` : item.tooltip;

                  return (
                    <React.Fragment key={item.key}>
                      {renderLink({
                        href: item.href,
                        className: itemClasses,
                        'aria-current': active ? 'page' : undefined,
                        'data-nav-key': item.key,
                        'data-nav-prefixes': item.prefixes?.join(' ') || undefined,
                        'data-tip': tipValue,
                        children: (
                          <>
                            <span className="nav-icon" aria-hidden="true">
                              {item.avatarSrc ? (
                                <img src={item.avatarSrc} alt="" className="nav-profile-avatar" draggable={false} referrerPolicy="no-referrer" />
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
                                {item.badge && (
                                  <span className={`nav-badge desktop-only ${active ? 'is-active-badge' : ''}`.trim()}>
                                    {item.badge}
                                  </span>
                                )}
                              </span>
                            </div>
                          </>
                        ),
                      })}
                    </React.Fragment>
                  );
                })}
            </div>
          </div>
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
            <div className="mobile-brand-labels">
              <span lang={mobileTitleLang}>{mobileTitle}</span>
              {mobileSubtitle && (
                <span lang={mobileSubtitleLang}>{mobileSubtitle}</span>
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
          <div key={routeStageKey} className="main-content-body">
            {children}
          </div>
          {footer}
        </main>
      </div>
    </ElvanShellContext.Provider>
  );
}
