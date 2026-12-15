import icons from './icons.js';

function element(tag, className, attributes = {}, children = []) {
  const node = document.createElement(tag);
  node.className = className;
  for (const [name, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

export function createIcon(name, { size = 20, filled = false, className = '' } = {}) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 960 960');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);
  const path = document.createElementNS(namespace, 'path');
  const icon = icons[name] ?? icons.person;
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('d', (filled && icon.fill) || icon.regular);
  svg.append(path);
  return svg;
}

export function createNavigation(links, label = 'Main navigation') {
  const items = links.map(({ href, key, label, icon, avatar, prefixes, tooltip }) => {
    const visual = avatar
      ? [element('img', 'nav-profile-avatar', { src: avatar, alt: '', draggable: 'false' })]
      : typeof icon === 'function'
        ? [icon()]
        : [
            createIcon(icon, { className: 'nav-svg-reg' }),
            createIcon(icon, { filled: true, className: 'nav-svg-fill' }),
          ];
    return element('a', 'nav-item', {
      href, 'data-nav-key': key, 'data-nav-prefixes': prefixes?.join(' '), 'data-tip': tooltip,
    }, [
      element('span', 'nav-icon', { 'aria-hidden': 'true' }, visual),
      element('span', 'nav-text-container', {}, [element('span', 'label', {}, [label])]),
    ]);
  });
  const indicator = element('span', 'mobile-nav-pill', { 'aria-hidden': 'true' });
  const track = element('div', 'sidebar-nav', {}, [indicator, ...items]);
  return element('nav', 'sidebar', { id: 'app-sidebar', 'aria-label': label }, [
    element('div', 'sidebar-backdrop'),
    element('div', 'sidebar-top', {}, [track]),
  ]);
}

export function createTopBars({ title, subtitle, backHref, backLabel = 'Back', desktopActions = [] }) {
  const mobileTitle = element('span', '', {}, [title]);
  const mobileLabels = element('div', 'mobile-brand-labels', {}, [mobileTitle]);
  if (subtitle) mobileLabels.append(element('span', '', {}, [subtitle]));
  const desktopTitle = element('span', 'desktop-topbar-title', {}, [title]);
  const back = className => element('a', className, {
    href: backHref, 'data-page-back': '', 'aria-label': backLabel,
  }, [createIcon('chevron_left')]);

  const titles = element('div', 'desktop-topbar-titles', {}, [desktopTitle]);
  if (subtitle) titles.append(element('span', 'desktop-topbar-subtitle', {}, [subtitle]));
  const desktop = element('header', 'desktop-topbar', {}, [
    element('div', 'desktop-topbar-content-zone', {}, [
      element('div', 'desktop-topbar-left', {}, [
        ...(backHref ? [back('desktop-topbar-circle-back-btn')] : []),
        element('div', 'desktop-topbar-brand', {}, [titles]),
      ]),
      element('div', 'desktop-topbar-right', { id: 'desktop-topbar-actions' }, desktopActions),
    ]),
  ]);
  const mobile = element('header', backHref ? 'mobile-topbar has-back' : 'mobile-topbar', {}, [
    element('div', 'mobile-topbar-left', {}, backHref ? [back('mobile-back-btn')] : []),
    element('div', 'brand', {}, [mobileLabels]),
  ]);
  const nodes = backHref
    ? [desktop, element('div', 'mobile-back-glass mobile-glass-fill', { 'aria-hidden': 'true' }), mobile]
    : [desktop, mobile];
  return {
    nodes,
    setTitle(value) { mobileTitle.textContent = desktopTitle.textContent = value; },
  };
}

export function createEdgeFades() {
  return ['top', 'bottom'].map(edge =>
    element('div', `mobile-edge-fade mobile-edge-fade--${edge}`, { 'aria-hidden': 'true' }),
  );
}

export function createMobileMenu(items) {
  const triggers = [];
  const panels = [];
  items.forEach(({ label, content, icon }, index) => {
    const id = `navil-mobile-panel-${index}`;
    triggers.push(element('button', 'top-dot-btn', {
      type: 'button', 'aria-label': label, 'aria-controls': id, 'aria-expanded': 'false',
      'data-mobile-menu-trigger': '',
    }, [icon ?? element('span', '', { 'aria-hidden': 'true' }, ['⋮'])]));
    panels.push(element('section', '', { id, hidden: '', 'data-mobile-menu-panel': '' }, [content]));
  });
  return [
    element('div', 'mobile-controls-glass mobile-glass-fill', { 'aria-hidden': 'true' }),
    element('div', 'mobile-header-controls', {}, triggers),
    element('div', 'menu-backdrop', { id: 'mobile-menu-backdrop' }),
    element('div', 'top-menu-dropdown', { id: 'mobile-menu-dropdown', tabindex: '-1' }, panels),
  ];
}

export function createSearchPill({
  label = 'Search', placeholder = label, closeLabel = 'Close search', clearLabel = 'Clear search', onSearch, hidden = true,
} = {}) {
  const input = element('input', '', { type: 'text', role: 'searchbox', inputmode: 'search', enterkeyhint: 'search', autocomplete: 'off', 'aria-label': label, placeholder });
  const close = element('button', 'top-dot-btn', { type: 'button', 'aria-label': closeLabel }, [createIcon('close')]);
  const dock = element('div', 'writing-search-dock', { role: 'search' }, [
    element('label', 'writing-search-pill', {}, [createIcon('search'), input]), close,
  ]);
  let trigger;
  dock.hidden = hidden;
  function dismiss() {
    dock.hidden = true;
    trigger?.focus();
  }
  function clearOrDismiss() {
    if (!input.value) {
      dismiss();
      return;
    }
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
  close.addEventListener('click', clearOrDismiss);
  input.addEventListener('input', () => {
    close.setAttribute('aria-label', input.value ? clearLabel : closeLabel);
    onSearch?.(input.value);
  });
  dock.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      clearOrDismiss();
    }
  });
  return {
    node: dock,
    input,
    open(opener) { trigger = opener; close.setAttribute('aria-label', input.value ? clearLabel : closeLabel); dock.hidden = false; input.focus(); },
    close: dismiss,
  };
}

export function createCard({ href, content }) {
  return element(href ? 'a' : 'article', 'navil-ui-card', { href }, [content]);
}

export function createFooter({
  brand, brandHref = '/', alternateBrand, alternateLang, description, alternateDescription,
  groups, copyright, navigationLabel = 'Footer navigation',
}) {
  const labels = (primary, alternate) => [
    element('span', '', {}, [primary]),
    ...(alternate ? [element('span', 'navil-footer-secondary', { lang: alternateLang }, [alternate])] : []),
  ];
  const brandBlock = element('div', 'navil-footer-brand', {}, [
    element('a', '', { href: brandHref }, labels(brand, alternateBrand)),
  ]);
  if (description) {
    brandBlock.append(element('p', 'navil-footer-description', {}, labels(description, alternateDescription)));
  }
  const sections = groups.map(({ heading, alternateHeading, links }) => element('div', 'navil-footer-group', {}, [
    ...(heading ? [element('p', 'navil-footer-heading', {}, labels(heading, alternateHeading))] : []),
    element('ul', '', {}, links.map(({ href, label, alternateLabel }) =>
      element('li', '', {}, [element('a', '', { href }, labels(label, alternateLabel))]),
    )),
  ]));
  return element('footer', 'navil-site-footer', {}, [
    element('div', 'navil-footer-main', {}, [
      brandBlock, element('nav', 'navil-footer-nav', { 'aria-label': navigationLabel }, sections),
    ]),
    element('p', 'navil-footer-copyright', {}, [copyright]),
  ]);
}

export function mountNavilUI(host, {
  title, links, rootPaths = links.map(link => new URL(link.href, location.href).pathname),
  mobileMenu = [], footer, onNavigate, ...topBar
}) {
  if (document.getElementById('app-shell')) throw new Error('Mount one Elvan UI shell per document.');
  const content = element('div', 'navil-web-content', {}, [...host.childNodes]);
  const body = element('div', 'main-content-body', {}, footer ? [content, footer] : [content]);
  const main = element('main', 'main-content', { id: 'app-main-content' }, [body]);
  const header = createTopBars({ title, ...topBar });
  const sidebar = createNavigation(links);
  const shell = element('div', 'app-shell navil-web-shell nav-initial', {
    id: 'app-shell', 'data-root-paths': JSON.stringify(rootPaths),
  }, [sidebar, ...createEdgeFades(), ...header.nodes, main]);
  if (mobileMenu.length) shell.append(...createMobileMenu(mobileMenu));
  if (!mobileMenu.length) shell.dataset.noMobileActions = '';
  host.replaceChildren(shell);

  const events = new AbortController();
  const options = { signal: events.signal };
  const refresh = () => window.dispatchEvent(new Event('navil:refresh'));
  const ready = import('./shell-runtime.js').then(() => {
    if (!events.signal.aborted) refresh();
  });
  window.addEventListener('popstate', refresh, options);
  if (onNavigate) {
    shell.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin ||
          (url.hash && url.pathname === location.pathname && url.search === location.search)) return;
      if (onNavigate(url.pathname + url.search + url.hash) !== false) event.preventDefault();
    }, options);
  }
  return {
    element: shell, content, ready, refresh, setTitle: header.setTitle,
    destroy() {
      if (events.signal.aborted) return;
      events.abort();
      sidebar.dispatchEvent(new Event('navil:disconnect'));
      host.replaceChildren(...content.childNodes);
    },
  };
}
