# Elvan Navil UI

Reusable multi-platform design system for **Elvan Navil** applications across **Compose Multiplatform (Android & Desktop)** and **Web (Plain HTML, React, and Astro)**.

It provides the shared visual language, shell navigation, frosted-glass physics, typography tokens, and common components once so applications supply only their own data, routes, and wording.

---

## Packages

### 1. Compose Multiplatform (`elvanNavil/`)

Maven coordinate: `com.elvan:elvanNavil:0.2.0` (Android API 24+ & JVM Desktop).

#### Included
- **Tokens & Typography**: `ShellColors`, `Dimens`, `ElvanSansFont` (`LocalAppFontFamily` + bundled Elvan Sans weights), and `MaterialSymbols`
- **Shell & Navigation**: `ElvanShell`, `ElvanCollapsedBar`, `ElvanExpandedBar`, `ElvanNavBar`, `ElvanSideRail`, `ElvanFloatingActionBar`, `ElvanLandscapeChrome`, `LandscapeTopActionButton`, `ShellBanner`
- **Frosted Glass & Inputs**: `FrostedGlass`, `BackdropLuminance`, `ElvanPill`, `ElvanPillSelector`, `ElvanSearchBar`, `ElvanPopupMenu`, `MenuHost`
- **Pickers, Sheets & Controls**: `ElvanCards`, `ElvanSheets`, `ElvanCalendar`, `ElvanColorPicker`, `ElvanSettingsComponents`, `SettingsPaneHeader`, `ElvanEditorActions`, `ElvanCheckMark`, `ElvanSnackbar`
- **Feedback & Motion**: `ExpressiveLoadingIndicator`, `ExpressiveDotsLoader`, `Haptics`, `SmoothScrollToTop`, `VoiceInput`, `PlatformInsets`, `PlatformLayoutPolicy`

The library contains no application database, Firebase configuration, business logic, or translated string table.

#### Use from Maven Local

```bash
./gradlew :elvanNavil:publishToMavenLocal
```

```kotlin
repositories {
    mavenLocal()
}

dependencies {
    implementation("com.elvan:elvanNavil:0.2.0")
}
```

#### Use as a composite build during development

In the consuming app's `settings.gradle.kts`:

```kotlin
includeBuild("../ElvanNavilUI")
```

---

### 2. Web UI (`web/` — `@elvan/navil-ui-web` & `web/astro/`)

Browser-native UI package and Astro/React primitives used by [ElvanNavilStudio](https://github.com/ElvanParthasarathy/ElvanNavilStudio).

#### Included
- **Standalone Web Shell (`web/navil-ui.js`, `navil-ui.css`, `shell-runtime.js`, `icons.js`)**: `mountNavilUI()`, `createTopBars()`, `createNavigation()`, `createEdgeFades()`, `createMobileMenu()`, `createSearchPill()`, `createCard()`, `createFooter()`
- **Stylesheets (`web/foundation.css`, `shell.css`, `desktop-topbar.css`, `footer.css`, `writing-controls.css`)**: Sliding pill navigation indicator, press feedback, edge fades, light/dark theme tokens, and responsive desktop/mobile gutters
- **Astro & React Components (`web/astro/`)**: `WebShell.astro`, `DesktopTopBar.astro`, `MobileTopBar.astro`, `FloatingNavigation.astro`, `NavItem.astro`, `PillIndicator.astro`, `TopBarButton.astro`, `MobileMenu.astro`, `EdgeFade.astro`, `SearchPill.astro`, `Card.astro`, `Icon.astro`, and `SiteFooter.tsx`

See [`web/README.md`](web/README.md) and [`web/example.html`](web/example.html) for plain HTML, React, and Astro usage examples.

```json
{
  "dependencies": {
    "@elvan/navil-ui-web": "file:../ElvanNavilUI/web"
  }
}
```

---

## Design Rules

- Use `ShellColors` (Compose) or CSS theme tokens (`--bg-app`, `--bg-panel`, `--text-main`) instead of hardcoded colors.
- Use Elvan Sans through `LocalAppFontFamily` or `--navil-font`.
- Keep app-specific strings, routes, and data outside `ElvanNavilUI` and pass them as parameters/props.
- Destructive actions must use explicit confirmation sheets.

---

## License

Licensed under the [Apache License 2.0](LICENSE) — Copyright (c) 2026 Elvan Parthasarathy. See [`NOTICE`](NOTICE) for required attribution.

Web icon SVGs in `web/icons.js` are derived from Google Material Symbols Rounded under the [Apache License 2.0](web/material-symbols-license.txt).
