import React, { useId, useState } from 'react';
import { NavilIcon } from '../icons';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  children: React.ReactNode;
}

/**
 * Surface container card following Elvan surface, radius, and shadow tokens.
 */
export function Card({
  variant = 'default',
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`elvan-card elvan-card-${variant} elvan-card-pad-${padding} ${interactive ? 'elvan-card-interactive' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

/**
 * Compact status or classification pill.
 */
export function Badge({ tone = 'neutral', size = 'sm', className = '', children, ...props }: BadgeProps) {
  return (
    <span className={`elvan-badge elvan-badge-${tone} elvan-badge-${size} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export interface AvatarProps {
  src?: string;
  alt: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Circular avatar image with initials fallback.
 */
export function Avatar({ src, alt, fallback, size = 'md', className = '' }: AvatarProps) {
  const [errored, setErrored] = useState(false);
  const initials =
    fallback ??
    alt
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

  return (
    <span className={`elvan-avatar elvan-avatar-${size} ${className}`.trim()}>
      {src && !errored ? (
        <img src={src} alt={alt} onError={() => setErrored(true)} draggable={false} />
      ) : (
        <span aria-hidden="true">{initials || '?'}</span>
      )}
    </span>
  );
}

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps {
  items: ReadonlyArray<AccordionItem>;
  allowMultiple?: boolean;
  className?: string;
}

/**
 * Accessible disclosure accordion using native button triggers and `aria-expanded`.
 */
export function Accordion({ items, allowMultiple = false, className = '' }: AccordionProps) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<string[]>(() =>
    items.filter((item) => item.defaultOpen).map((item) => item.id),
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className={`elvan-accordion ${className}`.trim()}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${baseId}-panel-${item.id}`;
        const triggerId = `${baseId}-trigger-${item.id}`;

        return (
          <div key={item.id} className={`elvan-accordion-item ${isOpen ? 'is-open' : ''}`}>
            <button
              id={triggerId}
              type="button"
              className="elvan-accordion-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
            >
              <span className="elvan-accordion-title">{item.title}</span>
              <NavilIcon name="CaretDown" size={18} className="elvan-accordion-caret" />
            </button>
            <div id={panelId} role="region" aria-labelledby={triggerId} hidden={!isOpen} className="elvan-accordion-panel">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
