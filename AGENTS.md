# AGENTS.md — Elvan Navil UI Design System (`ElvanNavilUI`)

This repository is the single authoritative source of truth for Elvan Parthasarathy's cross-platform design system (`elvanNavil/` Compose Multiplatform and `web/` `@elvan/navil-ui-web`).

## 1. Strict Separation of Concerns
- Keep `@elvan/navil-ui-web` completely free of website business logic, routing (`react-router-dom`), Firebase/Supabase SDKs, CMS data models, or website-specific copy.
- Components accept generic props (`label`, `items`, `href`, `renderLink`, `onClick`) and remain portable across `ElvanNavilStudio`, Electron apps, and future web apps.

## 2. First-Party Ownership & Zero Visual Wrapper Rule
- Implement all web components directly using React, TypeScript, semantic HTML, native CSS, and CSS custom properties (`--elvan-*`).
- Never wrap Material UI, Radix UI, shadcn/ui, Chakra UI, Ant Design, Mantine, or Bootstrap inside this library.
- Use inline SVG brand icons and our first-party Material Symbols Rounded icon map (`@elvan/navil-ui-web/icons`).

## 3. Tokens, Accessibility & Cross-Platform Parity
- Define colors, typography, layout spacing, radii, shadows, z-index layers, and motion durations in `web/styles/tokens.css`, staying semantically aligned with Compose tokens in `elvanNavil/`.
- Maintain full support for light/dark themes, Tamil line-height/wrapping ergonomics (`1.65`), `prefers-reduced-motion`, keyboard navigation, focus traps in `<dialog>`/`Dialog`, and WCAG 2.2 AA contrast.

## 4. Packaging, Explorer & Consumer Integration
- Preserve `web/astro/` and browser runtime scripts where backward compatibility is needed, and do NOT modify unrelated Android/Compose sample apps without reason.
- Keep `web/explorer/` stories and `web/tests/` synchronized with every component change.
- Never reference local Windows filesystem paths in exported builds; distribute versioned packages (e.g., `npm pack` tarballs or registry releases).
- Always run `npm run typecheck`, `npm test`, `npm run build`, and `npm run explorer:build` inside `web/` before publishing or cutting a new tarball.
