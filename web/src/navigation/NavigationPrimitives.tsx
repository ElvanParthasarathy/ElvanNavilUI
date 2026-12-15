import React, { useId, useRef } from 'react';
import { NavilIcon } from '../icons';

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
}

export interface BreadcrumbsProps {
  items: ReadonlyArray<BreadcrumbItem>;
  ariaLabel?: string;
  renderLink?: (item: BreadcrumbItem, className: string) => React.ReactNode;
  className?: string;
}

/**
 * Accessible breadcrumb navigation trail.
 */
export function Breadcrumbs({ items, ariaLabel = 'Breadcrumb', renderLink, className = '' }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} className={`elvan-breadcrumbs ${className}`.trim()}>
      <ol>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="elvan-breadcrumb-item">
              {idx > 0 && <NavilIcon name="CaretRight" size={14} className="elvan-breadcrumb-sep" />}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'is-current' : undefined}>
                  {item.label}
                </span>
              ) : renderLink ? (
                renderLink(item, 'elvan-breadcrumb-link')
              ) : (
                <a href={item.href} className="elvan-breadcrumb-link">
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  content: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible tabs with roving focus and Left/Right/Home/End keyboard navigation.
 */
export function Tabs<T extends string = string>({ items, value, onChange, ariaLabel, className = '' }: TabsProps<T>) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = items.map((item, idx) => (item.disabled ? -1 : idx)).filter((idx) => idx !== -1);
    if (enabled.length === 0) return;
    const pos = enabled.indexOf(index);
    let target: number | null = null;

    if (event.key === 'ArrowRight') target = enabled[(pos + 1) % enabled.length];
    else if (event.key === 'ArrowLeft') target = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (event.key === 'Home') target = enabled[0];
    else if (event.key === 'End') target = enabled[enabled.length - 1];

    if (target !== null) {
      event.preventDefault();
      onChange(items[target].id);
      tabRefs.current[target]?.focus();
    }
  };

  const activeItem = items.find((item) => item.id === value) ?? items[0];

  return (
    <div className={`elvan-tabs ${className}`.trim()}>
      <div role="tablist" aria-label={ariaLabel} className="elvan-tablist">
        {items.map((item, idx) => {
          const selected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              className={`elvan-tab ${selected ? 'is-selected' : ''}`}
              onClick={() => onChange(item.id)}
              onKeyDown={(event) => handleKeyDown(event, idx)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      {activeItem && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="elvan-tabpanel"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  prevLabel?: React.ReactNode;
  nextLabel?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible numbered pagination with previous/next controls.
 */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  ariaLabel = 'Pagination',
  className = '',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: Array<number | 'ellipsis'> = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('ellipsis');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return (
    <nav aria-label={ariaLabel} className={`elvan-pagination ${className}`.trim()}>
      <button
        type="button"
        className="elvan-pagination-btn"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        <NavilIcon name="CaretLeft" size={16} />
        <span>{prevLabel}</span>
      </button>

      <div className="elvan-pagination-pages">
        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`e-${idx}`} className="elvan-pagination-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === page ? 'page' : undefined}
              className={`elvan-pagination-page ${entry === page ? 'is-active' : ''}`}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        className="elvan-pagination-btn"
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
      >
        <span>{nextLabel}</span>
        <NavilIcon name="CaretRight" size={16} />
      </button>
    </nav>
  );
}
