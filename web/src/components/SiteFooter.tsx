import React from 'react';

export interface FooterLinkItem {
  label: React.ReactNode;
  href: string;
  external?: boolean;
}

export interface FooterColumnGroup {
  heading: React.ReactNode;
  links: ReadonlyArray<FooterLinkItem>;
}

export interface SiteFooterProps {
  brand: React.ReactNode;
  description?: React.ReactNode;
  groups: ReadonlyArray<FooterColumnGroup>;
  copyright: React.ReactNode;
  renderLink?: (link: FooterLinkItem, className: string) => React.ReactNode;
  className?: string;
}

/**
 * Generic multi-column site footer accepting injected brand, groups, and link renderer.
 */
export function SiteFooter({
  brand,
  description,
  groups,
  copyright,
  renderLink,
  className = '',
}: SiteFooterProps) {
  return (
    <footer className={`elvan-footer ${className}`.trim()}>
      <div className="elvan-footer-inner">
        <div className="elvan-footer-top">
          <div className="elvan-footer-brand-block">
            <div className="elvan-footer-brand">{brand}</div>
            {description && <div className="elvan-footer-desc">{description}</div>}
          </div>
          <nav className="elvan-footer-groups" aria-label="Footer navigation">
            {groups.map((group, idx) => (
              <div key={idx} className="elvan-footer-group">
                <div className="elvan-footer-group-heading">{group.heading}</div>
                <ul className="elvan-footer-links">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      {renderLink ? (
                        renderLink(link, 'elvan-footer-link')
                      ) : (
                        <a
                          href={link.href}
                          className="elvan-footer-link"
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="elvan-footer-bottom">{copyright}</div>
      </div>
    </footer>
  );
}
