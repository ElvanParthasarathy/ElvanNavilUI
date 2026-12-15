# Elvan UI Web

A browser-native shell for React, Astro, and plain HTML. The website’s Astro layouts use the same styles and runtime for the sliding pill, press states, edge fades, and scroll behavior. This package includes desktop and mobile headers, the desktop rail, mobile dock and menu, search pill, cards, and footer.

## Plain HTML

Copy this directory to your website and serve it with the rest of your assets. Open `example.html` over HTTP for a standalone example.

```html
<link rel="stylesheet" href="/navil-ui/navil-ui.css">
<div id="site"><h1>My site</h1></div>
<script type="module">
  import { mountNavilUI } from '/navil-ui/navil-ui.js';

  mountNavilUI(document.querySelector('#site'), {
    title: 'Home',
    links: [
      { href: '/', key: 'home', label: 'Home', icon: 'home' },
      { href: '/tools', key: 'tools', label: 'Tools', icon: 'build' },
    ],
  });
</script>
```

## React

Install this folder as a local dependency with `npm install /path/to/navil-ui`. Use a portal to render inside the shell while retaining React context.

```jsx
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { mountNavilUI } from '@elvan/navil-ui-web';
import '@elvan/navil-ui-web/styles.css';

const links = [
  { href: '/', key: 'home', label: 'Home', icon: 'home' },
  { href: '/tools', key: 'tools', label: 'Tools', icon: 'build' },
];

export function AppShell({ children, title, pathname, navigate }) {
  const host = useRef(null);
  const navigation = useRef(navigate);
  const [shell, setShell] = useState(null);

  useEffect(() => { navigation.current = navigate; }, [navigate]);

  useEffect(() => {
    const mounted = mountNavilUI(host.current, {
      title: '',
      links,
      onNavigate: path => navigation.current ? navigation.current(path) : false,
    });
    setShell(mounted);
    return () => mounted.destroy();
  }, []);

  useEffect(() => {
    if (!shell) return;
    shell.setTitle(title);
    shell.refresh();
  }, [shell, pathname, title]);

  return <div ref={host}>{shell && createPortal(children, shell.content)}</div>;
}
```

For React Router, pass the path from `useLocation()` and the function from `useNavigate()`. Standard anchor navigation works when `navigate` is omitted. Browser Back and Forward refresh the selected tab. Your app’s router manages page rendering and route-level scroll restoration.

## Components

- `mountNavilUI(host, options)` wraps existing content and returns `content`, `element`, `ready`, `setTitle()`, `refresh()`, and `destroy()`. Mount one shell per document. Set `rootPaths` to choose which routes show the mobile dock. Add `prefixes` to a navigation item to keep its indicator selected on detail routes.
- `createTopBars()`, `createNavigation()`, and `createEdgeFades()` provide the shell pieces. Pass `backHref`, `desktopActions`, and optional bilingual `subtitle` when needed. Icons accept a built-in name or a function returning a DOM node. Navigation items also accept an `avatar` image URL.
- `createMobileMenu()` renders a one- or two-button menu capsule with expandable panels. Omit the icon for a three-dot trigger. Pass your own panel nodes and actions.
- `createSearchPill()` returns a search node, input, and open/close methods. Append the node directly to the shell for the mobile search dock. The `onSearch` event supplies the search text for your own data.
- `createCard()` accepts a content node and an optional link. `createFooter()` accepts a brand, link groups, and copyright, with optional alternate-language text for the brand, description, headings, and links. Pass the footer node to `mountNavilUI`.
- Set `--navil-font` on an ancestor to use your project’s typeface. Theme choice buttons use `data-theme-choice="light"`, `"auto"`, or `"dark"`. The runtime sets `data-theme` on the document and follows system appearance in auto mode.

The package exports JavaScript and CSS with no browser framework or build dependency. The website’s Astro route metadata, translations, and content loading stay in the site adapter.


## First-Party React Design System (`@elvan/navil-ui-web/react`)

Import the centralized tokens and React primitives without external visual UI dependencies:

```tsx
import '@elvan/navil-ui-web/react.css';
import {
  ThemeProvider,
  SidebarShell,
  NavigationGroup,
  NavigationItem,
  Button,
  Card,
  Dialog,
  NavilIcon,
} from '@elvan/navil-ui-web/react';
```

### Development & Component Explorer

```bash
npm run typecheck       # TypeScript strict check
npm test                # Vitest + React Testing Library suite
npm run build           # Build React library + TypeScript declarations
npm run explorer        # Launch standalone Component Explorer
```
