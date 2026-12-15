import React, { useEffect, useId, useRef, useState } from 'react';
import { NavilIcon } from '../icons';
import { SkipLink } from '../foundations/Typography';

export interface NavLinkRenderProps {
  href: string;
  className: string;
  'aria-current'?: 'page';
  onClick?: () => void;
  title?: string;
  children: React.ReactNode;
}

export interface NavigationItemProps {
  href: string;
  label: React.ReactNode;
  subLabel?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  active?: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
  renderLink?: (props: NavLinkRenderProps) => React.ReactNode;
}

/**
 * Individual sidebar or drawer navigation link.
 */
export function NavigationItem({
  href,
  label,
  subLabel,
  icon,
  badge,
  active = false,
  collapsed = false,
  onNavigate,
  renderLink,
}: NavigationItemProps) {
  const className = `elvan-nav-link ${active ? 'is-active' : ''} ${collapsed ? 'is-collapsed' : ''}`.trim();
  const titleText = typeof label === 'string' ? label : undefined;

  const content = (
    <>
      {icon && (
        <span className="elvan-nav-link-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {!collapsed && (
        <span className="elvan-nav-link-copy">
          <span className="elvan-nav-link-label">{label}</span>
          {subLabel && <span className="elvan-nav-link-sub">{subLabel}</span>}
        </span>
      )}
      {!collapsed && badge && <span className="elvan-nav-link-badge">{badge}</span>}
    </>
  );

  if (renderLink) {
    return (
      <>
        {renderLink({
          href,
          className,
          'aria-current': active ? 'page' : undefined,
          onClick: onNavigate,
          title: collapsed ? titleText : undefined,
          children: content,
        })}
      </>
    );
  }

  return (
    <a
      href={href}
      className={className}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      title={collapsed ? titleText : undefined}
    >
      {content}
    </a>
  );
}

export interface NavigationGroupProps {
  label: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  collapsedSidebar?: boolean;
  children: React.ReactNode;
}

/**
 * Logical sidebar section with optional progressive disclosure.
 */
export function NavigationGroup({
  label,
  collapsible = false,
  defaultOpen = true,
  collapsedSidebar = false,
  children,
}: NavigationGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const groupId = useId();

  if (collapsedSidebar) {
    return <div className="elvan-nav-group is-collapsed">{children}</div>;
  }

  return (
    <div className="elvan-nav-group">
      {collapsible ? (
        <button
          type="button"
          className="elvan-nav-group-trigger"
          aria-expanded={open}
          aria-controls={groupId}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{label}</span>
          <NavilIcon name={open ? 'CaretDown' : 'CaretRight'} size={15} />
        </button>
      ) : (
        <div className="elvan-nav-group-label">{label}</div>
      )}
      <div id={groupId} hidden={collapsible && !open} className="elvan-nav-group-items">
        {children}
      </div>
    </div>
  );
}

export interface SidebarShellProps {
  brand: React.ReactNode;
  navigation: (ctx: { collapsed: boolean; closeDrawer: () => void }) => React.ReactNode;
  sidebarFooter?: (ctx: { collapsed: boolean }) => React.ReactNode;
  topBarLeading?: React.ReactNode;
  topBarTitle?: React.ReactNode;
  topBarActions?: React.ReactNode;
  footer?: React.ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  hideSidebar?: boolean;
  skipLabel?: string;
  menuOpenLabel?: string;
  menuCloseLabel?: string;
  collapseLabel?: string;
  expandLabel?: string;
  sidebarLabel?: string;
  children: React.ReactNode;
}

/**
 * Responsive sidebar-first application shell.
 * - Desktop (`>=1024px`): Collapsible left sidebar + spacious main workspace.
 * - Tablet & Mobile (`<1024px`): Compact top header bar + accessible `<dialog>` slide-over drawer.
 */
export function SidebarShell({
  brand,
  navigation,
  sidebarFooter,
  topBarLeading,
  topBarTitle,
  topBarActions,
  footer,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  hideSidebar = false,
  skipLabel = 'Skip to main content',
  menuOpenLabel = 'Open navigation menu',
  menuCloseLabel = 'Close navigation menu',
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  sidebarLabel = 'Primary navigation',
  children,
}: SidebarShellProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  const toggleCollapsed = () => {
    const next = !isCollapsed;
    if (controlledCollapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const wasDrawerOpenRef = useRef(false);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (drawerOpen && dialog) {
      wasDrawerOpenRef.current = true;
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

    if (!drawerOpen && wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false;
      menuBtnRef.current?.focus({ preventScroll: true });
    }
  }, [drawerOpen]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      setDrawerOpen(false);
    };
    const onClose = () => {
      if (drawerOpen) setDrawerOpen(false);
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onClose);
    };
  }, [drawerOpen]);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className={`elvan-shell ${isCollapsed ? 'is-sidebar-collapsed' : ''} ${hideSidebar ? 'is-distraction-free' : ''}`}>
      <SkipLink href="#main-content">{skipLabel}</SkipLink>

      {!hideSidebar && (
        <aside className="elvan-sidebar" aria-label={sidebarLabel}>
          <div className="elvan-sidebar-header">
            {!isCollapsed && <div className="elvan-sidebar-brand">{brand}</div>}
            <button
              type="button"
              className="elvan-sidebar-collapse-btn"
              aria-label={isCollapsed ? expandLabel : collapseLabel}
              aria-expanded={!isCollapsed}
              onClick={toggleCollapsed}
            >
              <NavilIcon name="SidebarSimple" size={18} />
            </button>
          </div>
          <nav className="elvan-sidebar-nav" aria-label={sidebarLabel}>
            {navigation({ collapsed: isCollapsed, closeDrawer })}
          </nav>
          {sidebarFooter && <div className="elvan-sidebar-footer">{sidebarFooter({ collapsed: isCollapsed })}</div>}
        </aside>
      )}

      <div className="elvan-shell-main-column">
        <header className="elvan-shell-topbar">
          <div className="elvan-shell-topbar-left">
            {!hideSidebar && (
              <button
                ref={menuBtnRef}
                type="button"
                className="elvan-shell-menu-btn"
                aria-label={menuOpenLabel}
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
              >
                <NavilIcon name="List" size={20} />
              </button>
            )}
            {topBarLeading}
            {topBarTitle && <div className="elvan-shell-topbar-title">{topBarTitle}</div>}
          </div>
          {topBarActions && <div className="elvan-shell-topbar-actions">{topBarActions}</div>}
        </header>

        <main id="main-content" className="elvan-shell-content" tabIndex={-1}>
          {children}
        </main>

        {footer}
      </div>

      {!hideSidebar && drawerOpen && (
        <dialog
          ref={drawerRef}
          aria-label={sidebarLabel}
          className="elvan-mobile-drawer"
          onClick={(event) => {
            if (event.target === drawerRef.current) closeDrawer();
          }}
        >
          <div className="elvan-mobile-drawer-surface">
            <div className="elvan-mobile-drawer-header">
              <div className="elvan-sidebar-brand">{brand}</div>
              <button type="button" className="elvan-dialog-close" aria-label={menuCloseLabel} onClick={closeDrawer}>
                <NavilIcon name="X" size={20} />
              </button>
            </div>
            <nav className="elvan-sidebar-nav" aria-label={sidebarLabel}>
              {navigation({ collapsed: false, closeDrawer })}
            </nav>
            {sidebarFooter && <div className="elvan-sidebar-footer">{sidebarFooter({ collapsed: false })}</div>}
          </div>
        </dialog>
      )}
    </div>
  );
}
