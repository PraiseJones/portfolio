import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, type Teardown } from './shared';
import { SMOOTH_SCROLL } from './scroll-config';

/** Smooth, inertial scrolling (wheel and touch) synced to ScrollTrigger. */
export function init(): Teardown {
  const lenis = new Lenis(SMOOTH_SCROLL);
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis.destroy(); };
}
