# AGENTS.md — Elvan UI Design System (`ElvanUI`)

This repository is the authoritative single source of truth for Elvan Parthasarathy's cross-platform **Elvan UI** design system (`elvanNavil/` Compose Multiplatform and `web/` `@elvan/navil-ui-web`).

## 1. Strict Separation of Concerns
- Keep `@elvan/navil-ui-web` free of website business logic, routing (`react-router-dom`), Firebase/Supabase SDKs, CMS data models, or website-specific translated copy.
- Components accept generic props (`label`, `title`, `items`, `href`, `renderLink`, `onClick`, `onClose`) and remain portable across `ElvanPortfolio`, Electron apps, and future Elvan web apps.

## 2. Visual Fidelity & First-Party Ownership
- All web primitives (`ElvanShell`, `DesktopWorkspaceSidebar`, `CategoryCard`, `PreferencePill`, `TranslSwitch`, `ExpandPill`, `ReaderDisclosure`, `ControlsBottomSheet`, `MobileSearchDock`, `SearchPill`, `SiteFooter`, `triggerPressWave`, buttons, dialogs, inputs) must support single-language UI callers cleanly while preserving exact original Astro/Elvan styling, animations (e.g., 285ms `cubic-bezier(.22, 1.15, .36, 1)` sliding pill indicator, 480ms pointer/keyboard `triggerPressWave` ripples, `useFloatingNavPill` sliding dock physics), and CSS variables (`--bg-app`, `--bg-panel`, `--text-main`, `--text-muted`, `--elvan-*`).
- Keep desktop workspace sidebar navigation (`>= 769px`, non-floating flush `236px` left panel `inset: 0 auto 0 0` with `1px solid var(--border-light)` border displaying unclipped full creator identity / `92px` compact rail `769px–1219px`, short height compactness, fixed `.workspace-lang-popup` anchored near `--rail`) isolated from mobile floating bottom capsule dock rules (`<= 768px`), and keep desktop topbar translucent on scroll without blank `backdrop-filter: blur(...)` slabs.
- Preserve pre-Astro route-stage motion (`nav-push`, `nav-pop`, `nav-tab`, `nav-fade`, instant `nav-initial`/`nav-none`) with `prefers-reduced-motion` safety.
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

## Main-Only Development Workflow
- Use `main` as the sole active development branch for this repository. Before work, inspect local changes, fetch `origin/main`, and synchronize safely. Preserve uncommitted and unpushed user work, local environment files, and credentials.
- Commit and push approved, verified changes directly to `origin/main`. Do not create new feature, fix, or refinement branches unless explicitly requested. Never force-push or merge obsolete code over newer approved implementations.
- Historical commits remain valid reference points even when old branches are no longer used. Do not delete any branch containing unique work without preserving that work or obtaining explicit approval. Normal Vercel deployments triggered by approved main pushes are expected; do not separately trigger unauthorized deployments.

## Deferred Final Brand Migration
- The final umbrella brand is undecided. Do not rename the Compose module, Kotlin namespaces, Maven coordinates, npm package identifiers, exported symbols, CSS compatibility identifiers, or consumer imports solely for branding until the final name is approved.
- Once approved, coordinate the naming change across the UI library and dependent applications, rebuild and republish the Compose and web packages, update dependency references, and verify all consumer builds. Until then preserve working identifiers and use the current approved public branding.
