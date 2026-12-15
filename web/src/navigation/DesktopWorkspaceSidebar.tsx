import React, { useEffect, useRef, useState } from 'react';
import { ElvanIcon, type IconName } from '../icons';
import { triggerPressWave } from '../motion/ripple';
import type { ElvanShellLinkRenderProps, ElvanShellNavItem } from './ElvanShell';

export interface DesktopSecondaryNavItem {
  href: string;
  label: React.ReactNode;
  shortLabel?: React.ReactNode;
  icon?: IconName;
  prefixes?: ReadonlyArray<string>;
}

export interface DesktopWorkspaceSidebarProps {
  cleanPath: string;
  navigationAriaLabel: string;
  brandName: React.ReactNode;
  brandAvatarSrc?: string;
  brandAvatarAlt?: string;
  navItems: ReadonlyArray<ElvanShellNavItem>;
  secondaryLinks?: ReadonlyArray<DesktopSecondaryNavItem>;
  languageTriggerLabel: React.ReactNode;
  languageTriggerShortLabel?: React.ReactNode;
  languageTriggerAriaLabel: string;
  languagePreferences?: React.ReactNode;
  appearancePreferences?: React.ReactNode;
  renderLink: (props: ElvanShellLinkRenderProps) => React.ReactNode;
  isItemActive: (pathname: string, item: { href: string; prefixes?: ReadonlyArray<string> }) => boolean;
}

/**
 * Floating frosted-glass desktop workspace sidebar (`>= 769px`) inspired by Jekel BMS.
 * Displays the unclipped creator identity, collapsible full/compact rail modes, single active indicator,
 * bottom secondary tools, popup language switcher, inline Appearance pill, and press-wave ripples.
 */
export function DesktopWorkspaceSidebar({
  cleanPath,
  navigationAriaLabel,
  brandName,
  brandAvatarSrc,
  brandAvatarAlt = 'Elvan Parthasarathy',
  navItems,
  secondaryLinks = [],
  languageTriggerLabel,
  languageTriggerShortLabel,
  languageTriggerAriaLabel,
  languagePreferences,
  appearancePreferences,
  renderLink,
  isItemActive,
}: DesktopWorkspaceSidebarProps) {
  const [languagePopupOpen, setLanguagePopupOpen] = useState(false);
  const langContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLanguagePopupOpen(false);
  }, [cleanPath]);

  useEffect(() => {
    if (!languagePopupOpen) return;

    const close = () => setLanguagePopupOpen(false);
    const container = langContainerRef.current;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        const trigger = container?.querySelector<HTMLButtonElement>('#language-trigger-btn');
        close();
        trigger?.focus({ preventScroll: true });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (container && e.target instanceof Node && !container.contains(e.target)) {
        close();
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      if (container && e.relatedTarget instanceof Node && !container.contains(e.relatedTarget)) {
        close();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    container?.addEventListener('focusout', onFocusOut);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
      container?.removeEventListener('focusout', onFocusOut);
    };
  }, [languagePopupOpen]);

  const desktopPrimaryItems = navItems.filter((item) => item.visibility !== 'mobile');

  return (
    <aside
      id="app-desktop-sidebar"
      className="workspace-nav"
      aria-label={navigationAriaLabel}
    >
      <div className="workspace-brand-row">
        {renderLink({
          href: '/',
          className: 'workspace-brand-link',
          'aria-label': typeof brandName === 'string' ? brandName : brandAvatarAlt,
          onClick: () => setLanguagePopupOpen(false),
          children: (
            <>
              <span className="workspace-brand-mark" aria-hidden="true">
                {brandAvatarSrc ? (
                  <img src={brandAvatarSrc} alt="" draggable={false} referrerPolicy="no-referrer" />
                ) : (
                  <ElvanIcon name="User" size={20} weight="regular" />
                )}
              </span>
              <span className="full-name workspace-brand-title">{brandName}</span>
            </>
          ),
        })}
      </div>

      <div className="workspace-nav-scroll">
        <div className="workspace-links" role="navigation" aria-label={navigationAriaLabel}>
          {desktopPrimaryItems.map((item) => {
            const active = isItemActive(cleanPath, item);
            const shortLabel = item.shortLabel ?? item.label;
            const titleStr = typeof item.label === 'string' ? item.label : item.tooltip;

            return (
              <React.Fragment key={item.key}>
                {renderLink({
                  href: item.href,
                  className: active ? 'active' : undefined,
                  'aria-current': active ? 'page' : undefined,
                  'data-nav-key': item.key,
                  title: titleStr,
                  onPointerDown: triggerPressWave,
                  children: (
                    <>
                      {item.avatarSrc ? (
                        <span className="workspace-nav-avatar" aria-hidden="true">
                          <img src={item.avatarSrc} alt="" draggable={false} referrerPolicy="no-referrer" />
                        </span>
                      ) : item.icon ? (
                        <ElvanIcon
                          name={item.icon}
                          weight={active ? 'fill' : (item.iconWeight ?? 'light')}
                          size={20}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="full-name">{item.label}</span>
                      <span className="short-name">{shortLabel}</span>
                    </>
                  ),
                })}
              </React.Fragment>
            );
          })}
        </div>

        {(secondaryLinks.length > 0 || languagePreferences || appearancePreferences) && (
          <div className="workspace-tools">
            {secondaryLinks.map((link) => {
              const active = isItemActive(cleanPath, link);
              const shortLabel = link.shortLabel ?? link.label;
              const titleStr = typeof link.label === 'string' ? link.label : undefined;

              return (
                <React.Fragment key={link.href}>
                  {renderLink({
                    href: link.href,
                    className: active ? 'active' : undefined,
                    'aria-current': active ? 'page' : undefined,
                    title: titleStr,
                    onPointerDown: triggerPressWave,
                    children: (
                      <>
                        {link.icon && (
                          <ElvanIcon
                            name={link.icon}
                            weight={active ? 'fill' : 'light'}
                            size={20}
                            aria-hidden="true"
                          />
                        )}
                        <span className="full-name">{link.label}</span>
                        <span className="short-name">{shortLabel}</span>
                      </>
                    ),
                  })}
                </React.Fragment>
              );
            })}

            {languagePreferences && (
              <div ref={langContainerRef} className="workspace-tool-popup-wrap">
                <button
                  type="button"
                  id="language-trigger-btn"
                  className={`sidebar-tool-btn ${languagePopupOpen ? 'active-trigger' : ''}`.trim()}
                  aria-label={languageTriggerAriaLabel}
                  aria-controls="language-popup"
                  aria-expanded={languagePopupOpen}
                  title={typeof languageTriggerLabel === 'string' ? languageTriggerLabel : languageTriggerAriaLabel}
                  onPointerDown={triggerPressWave}
                  onClick={() => setLanguagePopupOpen((prev) => !prev)}
                >
                  <ElvanIcon name="Translate" size={20} weight="light" aria-hidden="true" />
                  <span className="full-name">{languageTriggerLabel}</span>
                  <span className="short-name">{languageTriggerShortLabel ?? languageTriggerLabel}</span>
                </button>
                <div
                  id="language-popup"
                  className="settings-popup workspace-lang-popup"
                  hidden={!languagePopupOpen}
                >
                  {languagePreferences}
                </div>
              </div>
            )}

            {appearancePreferences && (
              <div className="workspace-appearance-slot">{appearancePreferences}</div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
