import React from 'react';
import { ElvanIcon, type IconName } from '../icons';

export interface CategoryCardProps {
  href: string;
  icon: IconName;
  title: React.ReactNode;
  subTitle?: React.ReactNode;
  description: React.ReactNode;
  subDescription?: React.ReactNode;
  footerLabel: React.ReactNode;
  count?: number;
  badge?: React.ReactNode;
  primaryLang?: string;
  secondaryLang?: string;
  className?: string;
  renderLink?: (props: { href: string; className: string; children: React.ReactNode }) => React.ReactNode;
}

/**
 * Exact category showcase card recovering `.category-grid > a.category-card`,
 * `.cat-icon-box` fill-on-press icon transition, inline count badge,
 * bilingual subtitles/descriptions, and bottom-right geometric circle watermark.
 */
export function CategoryCard({
  href,
  icon,
  title,
  subTitle,
  description,
  subDescription,
  footerLabel,
  count,
  badge,
  primaryLang,
  secondaryLang,
  className = '',
  renderLink,
}: CategoryCardProps) {
  const inner = (
    <>
      <div className="cat-icon-box">
        <ElvanIcon name={icon} weight="regular" size={24} fillOnPress />
      </div>
      <div className="cat-content">
        <div className="cat-title" lang={primaryLang}>
          <span>{title}</span>
          {typeof count === 'number' && count > 0 && <span className="cat-count-badge">{count}</span>}
          {badge && <span className="cat-beta-badge">{badge}</span>}
        </div>
        {subTitle && (
          <div className="cat-title-sub" lang={secondaryLang}>
            {subTitle}
          </div>
        )}
        <p className="cat-desc" lang={primaryLang}>
          {description}
        </p>
        {subDescription && (
          <p className="cat-desc-sub" lang={secondaryLang}>
            {subDescription}
          </p>
        )}
      </div>
      <div className="cat-footer" lang={primaryLang}>
        <span>{footerLabel}</span>
        <ElvanIcon name="ArrowRight" weight="regular" size={16} />
      </div>
    </>
  );

  const classes = `category-card ${className}`.trim();
  if (renderLink) {
    return <>{renderLink({ href, className: classes, children: inner })}</>;
  }
  return (
    <a href={href} className={classes}>
      {inner}
    </a>
  );
}
