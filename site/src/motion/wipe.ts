import { gsap, $, reducedMotion } from './shared';

/** Full-screen ink wipe between pages, labelled with the destination. Registered once for the whole session. */
export function register(): void {
  document.addEventListener('astro:before-preparation', (ev: Event) => {
    const e = ev as Event & { to: URL; sourceElement?: Element; loader: () => Promise<void> };
    const wipe = $('#wipe');
    if (!wipe || reducedMotion()) return;
    const link = e.sourceElement?.closest?.('a') as HTMLAnchorElement | null;
    const path = e.to.pathname.replace(/\/$/, '') || '/';
    wipe.textContent = link?.dataset.title ?? (path === '/' ? 'HOME' : path === '/work' ? 'WORK' : '');
    const original = e.loader;
    e.loader = async () => {
      await Promise.all([
        original(),
        gsap.timeline()
          .set(wipe, { visibility: 'visible', clipPath: 'inset(100% 0 0 0)' })
          .to(wipe, { clipPath: 'inset(0% 0 0 0)', duration: 0.6, ease: 'expo.inOut' }),
      ]);
    };
  });
  document.addEventListener('astro:after-swap', () => {
    const wipe = $('#wipe');
    if (!wipe || getComputedStyle(wipe).visibility !== 'visible') return;
    gsap.timeline()
      .to(wipe, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut', delay: 0.1 })
      .set(wipe, { visibility: 'hidden' });
  });
}
