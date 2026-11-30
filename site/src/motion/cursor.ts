import { gsap, $, canHover, on, type Teardown } from './shared';

const TARGETS = '#grid .tile:not(.all), #plist .prow';

/** "View" pill that follows the pointer over project tiles and rows (hover devices only). */
export function init(): Teardown {
  const cur = $('#cur');
  if (!cur || !canHover()) return () => {};
  const qx = gsap.quickTo(cur, 'x', { duration: 0.35 });
  const qy = gsap.quickTo(cur, 'y', { duration: 0.35 });
  const offs = [
    on(window, 'pointermove', (e: PointerEvent) => { qx(e.clientX); qy(e.clientY); }),
    on(document, 'pointerover', (e: Event) => {
      const hit = !!(e.target as Element).closest?.(TARGETS);
      gsap.to(cur, { opacity: hit ? 1 : 0, scale: hit ? 1 : 0.5, duration: 0.25, overwrite: 'auto' });
    }),
  ];
  return () => { offs.forEach(f => f()); gsap.set(cur, { opacity: 0, scale: 0.5 }); };
}
