export interface NavLink {
  href: string;
  key: string;
  label: string;
  icon?: string | (() => Node);
  avatar?: string;
  prefixes?: readonly string[];
  tooltip?: string;
}

export interface TopBarOptions {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  desktopActions?: readonly Node[];
}

export interface MobileMenuItem {
  label: string;
  content: Node;
  icon?: Node;
}

export interface FooterOptions {
  brand: string;
  brandHref?: string;
  alternateBrand?: string;
  alternateLang?: string;
  description?: string;
  alternateDescription?: string;
  groups: readonly {
    heading?: string;
    alternateHeading?: string;
    links: readonly { href: string; label: string; alternateLabel?: string }[];
  }[];
  copyright: string;
  navigationLabel?: string;
}

export interface ShellOptions extends TopBarOptions {
  links: readonly NavLink[];
  rootPaths?: readonly string[];
  mobileMenu?: readonly MobileMenuItem[];
  footer?: Node;
  onNavigate?: (path: string) => unknown;
}

export interface NavilShell {
  element: HTMLElement;
  content: HTMLElement;
  ready: Promise<void>;
  refresh(): void;
  setTitle(title: string): void;
  destroy(): void;
}

export function createIcon(name: string, options?: {
  size?: number;
  filled?: boolean;
  className?: string;
}): SVGSVGElement;

export function createNavigation(links: readonly NavLink[], label?: string): HTMLElement;
export function createTopBars(options: TopBarOptions): {
  nodes: HTMLElement[];
  setTitle(title: string): void;
};
export function createEdgeFades(): HTMLElement[];
export function createMobileMenu(items: readonly MobileMenuItem[]): HTMLElement[];
export function createSearchPill(options?: {
  label?: string;
  placeholder?: string;
  closeLabel?: string;
  clearLabel?: string;
  onSearch?: (value: string) => void;
  hidden?: boolean;
}): {
  node: HTMLElement;
  input: HTMLInputElement;
  open(opener?: HTMLElement): void;
  close(): void;
};
export function createCard(options: { href?: string; content: Node | string }): HTMLElement;
export function createFooter(options: FooterOptions): HTMLElement;
export function mountNavilUI(host: HTMLElement, options: ShellOptions): NavilShell;
