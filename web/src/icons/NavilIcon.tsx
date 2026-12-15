import React, { forwardRef } from 'react';
import paths from './material-symbols-paths.json';
import { symbolNames } from './material-symbols-names';

export { symbolNames };

export type MaterialIconName = keyof typeof symbolNames;
export type BrandIconName = 'GithubLogo' | 'InstagramLogo' | 'LinkedinLogo';
export type IconName = MaterialIconName | BrandIconName;

export interface IconProps extends Omit<React.ComponentPropsWithoutRef<'svg'>, 'name'> {
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  size?: number | string;
  mirrored?: boolean;
  fillOnPress?: boolean;
}

type GlyphEntry = {
  thin?: string;
  light?: string;
  regular: string;
  bold?: string;
  fill: string;
};

const glyphMap = paths as Record<string, GlyphEntry>;

export const GithubLogo = forwardRef<SVGSVGElement, IconProps>(function GithubLogo(
  { size = '1em', color = 'currentColor', ...props },
  ref,
) {
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true" focusable="false" {...props}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.77.12 3.06.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.13v3.16c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
});

export const InstagramLogo = forwardRef<SVGSVGElement, IconProps>(function InstagramLogo(
  { size = '1em', color = 'currentColor', ...props },
  ref,
) {
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true" focusable="false" {...props}>
      <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
    </svg>
  );
});

export const LinkedinLogo = forwardRef<SVGSVGElement, IconProps>(function LinkedinLogo(
  { size = '1em', color = 'currentColor', ...props },
  ref,
) {
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true" focusable="false" {...props}>
      <path d="M4.98 3.5a2.49 2.49 0 1 1 0 4.98 2.49 2.49 0 0 1 0-4.98ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.07V21h-4v-5.6c0-1.34-.02-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z" />
    </svg>
  );
});

const brandIcons: Record<BrandIconName, typeof GithubLogo> = {
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
};

export const MaterialSymbol = forwardRef<SVGSVGElement, IconProps & { name: MaterialIconName }>(
  function MaterialSymbol(
    { name, size = '1em', weight = 'regular', mirrored = false, fillOnPress = false, color = 'currentColor', ...props },
    ref,
  ) {
    const glyph = glyphMap[symbolNames[name]];
    const resolvedPath =
      weight === 'duotone'
        ? glyph.regular
        : glyph[weight] ?? glyph.regular;

    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="0 -960 960 960"
        fill={color}
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        <g transform={mirrored ? 'translate(960 0) scale(-1 -1)' : 'scale(1 -1)'}>
          {weight === 'duotone' && <path d={glyph.fill} opacity="0.2" />}
          <path className={fillOnPress ? 'symbol-rest' : undefined} d={resolvedPath} />
          {fillOnPress && <path className="symbol-pressed" d={glyph.fill} opacity="0" />}
        </g>
      </svg>
    );
  },
);

export const NavilIcon = forwardRef<SVGSVGElement, IconProps & { name: IconName }>(
  function NavilIcon({ name, ...props }, ref) {
    if (name in brandIcons) {
      const Brand = brandIcons[name as BrandIconName];
      return <Brand ref={ref} {...props} />;
    }
    return <MaterialSymbol ref={ref} name={name as MaterialIconName} {...props} />;
  },
);

export const ElvanIcon = NavilIcon;
