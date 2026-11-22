# Elvan Navil UI

Elvan Navil UI is the reusable Compose Multiplatform design system used by Elvan apps. It provides the shared visual language once, so applications can plug in their own data and wording without copying UI code.

## Included

- Elvan Sans and light/dark colour tokens
- large folding headers, application shells and responsive insets
- floating pill navigation, side rail, search and action buttons
- frosted-glass menus, snackbars and floating action bars
- settings sections, rows, switches and edit containers
- bottom-up sheets, action sheets and destructive confirmations
- reusable selection sheets and sheet building blocks
- calendar and date picker
- colour picker and segmented pill control
- common cards, check marks, loading indicators and haptics

The library contains no application database, Firebase configuration, business model or translated string table. Apps supply their own labels, icons, state and callbacks.

## Use from Maven Local

```bash
./gradlew :elvanNavil:publishToMavenLocal
```

```kotlin
repositories { mavenLocal() }

dependencies {
    implementation("com.elvan:elvanNavil:0.2.0")
}
```

Android and Compose Desktop are supported. Android requires API 24 or newer.

## Use as a composite build during development

In the consuming app's `settings.gradle.kts`:

```kotlin
includeBuild("../ElvanNavilUI")
```

Then use the same Maven coordinate. Gradle substitutes the local project automatically.

## Design rules

- Use `ShellColors` instead of raw colours.
- Use Elvan Sans through `LocalAppFontFamily`.
- Keep app-specific text outside the library and pass it as parameters.
- Destructive actions must use an explicit confirmation.
- Use the shared calendar, sheets, menus and settings rows instead of app-local copies.

Designed and built by Elvan Parthasarathy with Elvan Navil UI.
