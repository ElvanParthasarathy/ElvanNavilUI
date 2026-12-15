import React from 'react';

export interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

/**
 * Renders content accessible to screen readers while hiding it visually.
 */
export function VisuallyHidden({ children, className = '', ...props }: VisuallyHiddenProps) {
  return (
    <span className={`elvan-sr-only ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export interface SkipLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string;
  children?: React.ReactNode;
}

/**
 * Keyboard skip-to-content link revealed on focus.
 */
export function SkipLink({ href = '#main-content', children = 'Skip to main content', className = '', ...props }: SkipLinkProps) {
  return (
    <a href={href} className={`elvan-skip-link ${className}`.trim()} {...props}>
      {children}
    </a>
  );
}

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4;
  variant?: 'display' | 'h1' | 'h2' | 'h3';
  children: React.ReactNode;
}

/**
 * Semantic heading aligned with Elvan Navil typography tokens.
 */
export function Heading({ level = 2, variant, className = '', children, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  const resolvedVariant = variant ?? (level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3');
  return (
    <Tag className={`elvan-heading elvan-heading-${resolvedVariant} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'p' | 'span' | 'div' | 'small';
  tone?: 'primary' | 'secondary' | 'muted' | 'danger' | 'success';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  children: React.ReactNode;
}

/**
 * Semantic body and caption text component.
 */
export function Text({
  as: Tag = 'p',
  tone = 'primary',
  size = 'md',
  weight = 'regular',
  className = '',
  children,
  ...props
}: TextProps) {
  return (
    <Tag
      className={`elvan-text elvan-text-${tone} elvan-text-${size} elvan-fw-${weight} ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
