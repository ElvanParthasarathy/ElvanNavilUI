import React from 'react';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: 'reading' | 'default' | 'wide' | 'full';
  children: React.ReactNode;
}

/**
 * Constrains content width and provides consistent responsive horizontal gutters.
 */
export function Container({ width = 'default', className = '', children, ...props }: ContainerProps) {
  return (
    <div className={`elvan-container elvan-container-${width} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'column' | 'row';
  gap?: 1 | 2 | 3 | 4 | 5 | 6 | 8;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
  children: React.ReactNode;
}

/**
 * Flex layout primitive following the Elvan spacing scale.
 */
export function Stack({
  direction = 'column',
  gap = 3,
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className = '',
  style,
  children,
  ...props
}: StackProps) {
  return (
    <div
      className={`elvan-stack elvan-stack-${direction} ${wrap ? 'elvan-stack-wrap' : ''} ${className}`.trim()}
      style={{
        gap: `var(--elvan-space-${gap})`,
        alignItems: align === 'start' ? 'flex-start' : align === 'end' ? 'flex-end' : align,
        justifyContent:
          justify === 'start'
            ? 'flex-start'
            : justify === 'end'
              ? 'flex-end'
              : justify === 'between'
                ? 'space-between'
                : justify,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4;
  minItemWidth?: string;
  gap?: 3 | 4 | 5 | 6;
  children: React.ReactNode;
}

/**
 * Responsive CSS grid primitive.
 */
export function Grid({
  columns,
  minItemWidth = '260px',
  gap = 4,
  className = '',
  style,
  children,
  ...props
}: GridProps) {
  return (
    <div
      className={`elvan-grid ${columns ? `elvan-grid-cols-${columns}` : 'elvan-grid-auto'} ${className}`.trim()}
      style={{
        gap: `var(--elvan-space-${gap})`,
        ['--elvan-grid-min' as string]: minItemWidth,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

/**
 * Semantic page section with vertical rhythm.
 */
export function Section({ spacing = 'md', className = '', children, ...props }: SectionProps) {
  return (
    <section className={`elvan-section elvan-section-${spacing} ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
}

/**
 * Consistent editorial and application page header.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  breadcrumbs,
  className = '',
  ...props
}: PageHeaderProps) {
  return (
    <header className={`elvan-page-header ${className}`.trim()} {...props}>
      {breadcrumbs && <div className="elvan-page-header-breadcrumbs">{breadcrumbs}</div>}
      <div className="elvan-page-header-row">
        <div className="elvan-page-header-copy">
          {eyebrow && <div className="elvan-page-header-eyebrow">{eyebrow}</div>}
          <h1 className="elvan-heading elvan-heading-h1 elvan-page-header-title">{title}</h1>
          {subtitle && <div className="elvan-page-header-subtitle">{subtitle}</div>}
        </div>
        {actions && <div className="elvan-page-header-actions">{actions}</div>}
      </div>
    </header>
  );
}

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Subtle hairline divider.
 */
export function Divider({ orientation = 'horizontal', className = '', ...props }: DividerProps) {
  if (orientation === 'vertical') {
    return <span role="separator" aria-orientation="vertical" className={`elvan-divider-vertical ${className}`.trim()} {...props} />;
  }
  return <hr className={`elvan-divider ${className}`.trim()} {...props} />;
}
