import Lenis from 'lenis';
import { gsap, ScrollTrigger, type Teardown } from './shared';

/** Smooth scrolling synced to ScrollTrigger. */
export function init(): Teardown {
  const lenis = new Lenis({ lerp: 0.12, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis.destroy(); };
}
