# AGENTS.md — Elvan UI Design System (`ElvanNavilUI`)

This repository is the authoritative single source of truth for Elvan Parthasarathy's cross-platform **Elvan UI** design system (`elvanNavil/` Compose Multiplatform and `web/` `@elvan/navil-ui-web`).

## 1. Strict Separation of Concerns
- Keep `@elvan/navil-ui-web` free of website business logic, routing (`react-router-dom`), Firebase/Supabase SDKs, CMS data models, or website-specific translated copy.
- Components accept generic props (`label`, `title`, `items`, `href`, `renderLink`, `onClick`, `onClose`) and remain portable across `ElvanNavilStudio`, Electron apps, and future Elvan web apps.

## 2. Visual Fidelity & First-Party Ownership
- All web primitives (`ElvanShell`, `CategoryCard`, `PreferencePill`, `TranslSwitch`, `ExpandPill`, `ReaderDisclosure`, `ControlsBottomSheet`, `MobileSearchDock`, `SearchPill`, `SiteFooter`, buttons, dialogs, inputs) must preserve exact original Astro/Elvan styling, animations (e.g., 285ms `cubic-bezier(.22, 1.15, .36, 1)` sliding pill indicator), and CSS variables (`--bg-app`, `--bg-panel`, `--text-main`, `--text-muted`, `--elvan-*`).
- Implement components directly using React, TypeScript, semantic HTML, native CSS, and CSS custom properties.
- Never wrap Material UI, Radix UI, shadcn/ui, Chakra UI, Ant Design, Mantine, or Bootstrap.
- Keep public naming centered on **Elvan UI** while maintaining package export compatibility (`@elvan/navil-ui-web/*`) so consumers and Kotlin/Compose coordinates remain unbroken.

## 3. Accessibility & Cross-Platform Parity
- Support light/dark themes (`data-theme`), Tamil typography (`line-height: 1.65`), `prefers-reduced-motion`, keyboard navigation, focus restoration in dialogs/sheets, and WCAG 2.2 AA contrast.
- Never ship advertising code (`pushUnloadedAds` or AdSense hooks) in web runtimes.

## 4. Packaging, Explorer & Consumer Integration
- Preserve `web/astro/` and browser runtime scripts where needed, and do NOT modify unrelated Android/Compose sample apps without approval.
- Keep `web/explorer/` (`ExplorerApp.tsx`) and `web/tests/` synchronized with every component addition or refinement.
- Never reference local Windows filesystem paths in exported builds; package reproducible versioned tarballs via `npm pack` into downstream `vendor/`.
- Before cutting a tarball or committing, always run inside `web/`:
  - `npm run typecheck`
  - `npm test`
  - `npm run build`
  - `npm run explorer:build`
