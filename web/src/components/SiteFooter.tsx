import React from 'react';

export interface FooterLinkItem {
  label: React.ReactNode;
  alternateLabel?: React.ReactNode;
  href: string;
  external?: boolean;
  uiKey?: string;
}

export interface FooterColumnGroup {
  heading?: React.ReactNode;
  alternateHeading?: React.ReactNode;
  uiKey?: string;
  links: ReadonlyArray<FooterLinkItem>;
}

export interface SiteFooterProps {
  brand: React.ReactNode;
  brandHref?: string;
  alternateBrand?: React.ReactNode;
  alternateLang?: string;
  brandKey?: string;
  description?: React.ReactNode;
  alternateDescription?: React.ReactNode;
  descriptionKey?: string;
  groups: ReadonlyArray<FooterColumnGroup>;
  copyright: React.ReactNode;
  navigationLabel?: string;
  renderLink?: (link: FooterLinkItem, className: string) => React.ReactNode;
  className?: string;
}

/**
 * First-party Elvan UI footer matching the original `footer.css` and `SiteFooter.tsx` DOM structure,
 * supporting bilingual brand/link subtitles and single-group 2x2 desktop alignment.
 */
export function SiteFooter({
  brand,
  brandHref = '/',
  alternateBrand,
  alternateLang = 'ta',
  brandKey,
  description,
  alternateDescription,
  descriptionKey,
  groups,
  copyright,
  navigationLabel = 'Footer navigation',
  renderLink,
  className = '',
}: SiteFooterProps) {
  return (
    <footer className={`global-site-footer navil-site-footer ${className}`.trim()}>
      <div className="navil-footer-main">
        <div className="navil-footer-brand">
          {renderLink ? (
            renderLink({ href: brandHref, label: (
              <>
                <span data-ui-ta={brandKey}>{brand}</span>
                {alternateBrand && (
                  <span className="navil-footer-secondary" data-ui-en={brandKey} lang={alternateLang}>
                    {alternateBrand}
                  </span>
                )}
              </>
            ) }, '')
          ) : (
            <a href={brandHref}>
              <span data-ui-ta={brandKey}>{brand}</span>
              {alternateBrand && (
                <span className="navil-footer-secondary" data-ui-en={brandKey} lang={alternateLang}>
                  {alternateBrand}
                </span>
              )}
            </a>
          )}
          {description && (
            <p className="navil-footer-description">
              <span data-ui-ta={descriptionKey}>{description}</span>
              {alternateDescription && (
                <span className="navil-footer-secondary" data-ui-en={descriptionKey} lang={alternateLang}>
                  {alternateDescription}
                </span>
              )}
            </p>
          )}
        </div>
        <nav className="navil-footer-nav" aria-label={navigationLabel}>
          {groups.map((group, idx) => (
            <div key={group.uiKey || (typeof group.heading === 'string' ? group.heading : String(idx))} className="navil-footer-group">
              {group.heading && (
                <p className="navil-footer-heading">
                  <span data-ui-ta={group.uiKey}>{group.heading}</span>
                  {group.alternateHeading && (
                    <span className="navil-footer-secondary" data-ui-en={group.uiKey} lang={alternateLang}>
                      {group.alternateHeading}
                    </span>
                  )}
                </p>
              )}
              <ul>
                {group.links.map((link) => {
                  const content = (
                    <>
                      <span data-ui-ta={link.uiKey}>{link.label}</span>
                      {link.alternateLabel && (
                        <span className="navil-footer-secondary" data-ui-en={link.uiKey} lang={alternateLang}>
                          {link.alternateLabel}
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={link.href}>
                      {renderLink ? (
                        renderLink({ ...link, label: content }, '')
                      ) : (
                        <a
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                        >
                          {content}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="navil-footer-copyright">{copyright}</p>
    </footer>
  );
}
