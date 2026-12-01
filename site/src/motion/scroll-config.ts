import type { LenisOptions } from 'lenis';

/**
 * Scroll feel. Lower lerp = more glide and weight. syncTouch gives phones the same
 * smoothed, inertial scroll as the mouse wheel instead of the plain native one.
 */
export const SMOOTH_SCROLL = {
  lerp: 0.075,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  syncTouch: true,
  syncTouchLerp: 0.075,
  touchInertiaExponent: 1.7,
  touchMultiplier: 1.1,
} satisfies LenisOptions;
