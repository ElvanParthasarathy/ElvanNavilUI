import { useEffect, type RefObject } from 'react';

/**
 * Synchronizes desktop topbar scroll fade & data-desktop-scrolled and mobile
 * header/dock edge collision states using requestAnimationFrame batching.
 */
export function useScrollChrome(
  shellRef: RefObject<HTMLDivElement | null>,
  cleanPath: string,
  mobileMenuPhase: 'closed' | 'entering' | 'open' | 'closing',
) {
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const mobileChrome = window.matchMedia('(max-width: 768px)');
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let prevDownSpeed = 0;
    let fastDownTravel = 0;
    let chromeIdleTimer = 0;
    let raf = 0;

    const syncChromeState = () => {
      raf = 0;
      const sy = window.scrollY;

      const dtProgress = Math.max(0, Math.min(1, (sy - 8) / 44));
      shell.style.setProperty('--desktop-title-opacity', String(1 - dtProgress));
      shell.style.setProperty('--desktop-title-offset', `${(-8 * dtProgress).toFixed(2)}px`);
      shell.classList.toggle('is-title-faded', dtProgress >= 0.85);
      shell.toggleAttribute('data-desktop-scrolled', sy > 4);

      const mProgress = Math.max(0, Math.min(1, (sy - 12) / 64));
      shell.style.setProperty('--mobile-title-opacity', String(1 - mProgress));
      shell.style.setProperty('--mobile-title-offset', `${(-8 * mProgress).toFixed(2)}px`);

      if (mobileChrome.matches) {
        const topbar = shell.querySelector<HTMLElement>('.mobile-topbar');
        const headerBottom = topbar ? topbar.getBoundingClientRect().bottom - 2 : 62;
        const mainBody = shell.querySelector('.main-content-body');
        let underTop = false;
        if (mainBody) {
          const candidates = mainBody.querySelectorAll(
            'h1, h2, p, a, article, section, .category-card, .store-app-card, .home-work-card',
          );
          for (const el of Array.from(candidates)) {
            const rect = el.getBoundingClientRect();
            if (rect.height <= 0) continue;
            if (rect.top < headerBottom && rect.bottom > 4) {
              underTop = true;
              break;
            }
          }
        }
        shell.toggleAttribute('data-mobile-scrolled', underTop);

        const hasDock = Boolean(shell.querySelector(':scope > .writing-list-dock, :scope > .tool-mobile-dock'));
        const threshold = hasDock ? 2 : 10;
        const underBottom = sy + window.innerHeight < document.documentElement.scrollHeight - threshold;
        shell.toggleAttribute('data-mobile-bottom-fade', underBottom);
      } else {
        shell.removeAttribute('data-mobile-scrolled');
        shell.removeAttribute('data-mobile-bottom-fade');
        shell.removeAttribute('data-scroll-chrome-hidden');
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncChromeState);

      if (!mobileChrome.matches) return;
      const now = performance.now();
      const sy = window.scrollY;
      const delta = sy - lastScrollY;
      const dt = Math.max(8, now - lastScrollTime);
      lastScrollY = sy;
      lastScrollTime = now;

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const searchOpen = Boolean(shell.querySelector(':scope > .writing-search-dock:not([hidden])'));
      const sheetOpen = Boolean(document.querySelector('.writing-controls-sheet[open]'));
      if (sy <= 36 || scrollable <= 48 || mobileMenuPhase !== 'closed' || searchOpen || sheetOpen) {
        fastDownTravel = 0;
        prevDownSpeed = 0;
        shell.removeAttribute('data-scroll-chrome-hidden');
        return;
      }

      if (delta < -2) {
        fastDownTravel = 0;
        prevDownSpeed = 0;
        shell.removeAttribute('data-scroll-chrome-hidden');
        return;
      }

      if (delta > 0) {
        const downSpeed = (delta / dt) * 1000;
        if (downSpeed >= 780 || (downSpeed >= 580 && prevDownSpeed >= 180 && downSpeed > prevDownSpeed * 1.12)) {
          fastDownTravel += delta;
        } else {
          fastDownTravel = 0;
        }
        prevDownSpeed = downSpeed;
        if (fastDownTravel >= 22 || (downSpeed >= 780 && delta >= 24)) {
          shell.setAttribute('data-scroll-chrome-hidden', '');
        }
        window.clearTimeout(chromeIdleTimer);
        chromeIdleTimer = window.setTimeout(() => {
          shell.removeAttribute('data-scroll-chrome-hidden');
        }, 210);
      }
    };

    const onScrollEnd = () => {
      fastDownTravel = 0;
      prevDownSpeed = 0;
      shell.removeAttribute('data-scroll-chrome-hidden');
    };

    syncChromeState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('resize', syncChromeState);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(chromeIdleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', syncChromeState);
    };
  }, [shellRef, cleanPath, mobileMenuPhase]);
}
