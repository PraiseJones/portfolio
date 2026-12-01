import { it, expect } from 'vitest';
import { SMOOTH_SCROLL } from '../../src/motion/scroll-config';

it('smooths both wheel and touch with a light, responsive glide', () => {
  expect(SMOOTH_SCROLL.smoothWheel).toBe(true);
  expect(SMOOTH_SCROLL.syncTouch).toBe(true);
  // 0.075 felt heavy: follow input faster while still easing out.
  expect(SMOOTH_SCROLL.lerp).toBeGreaterThanOrEqual(0.1);
  expect(SMOOTH_SCROLL.lerp).toBeLessThanOrEqual(0.13);
  expect(SMOOTH_SCROLL.syncTouchLerp).toBeGreaterThanOrEqual(0.1);
  expect(SMOOTH_SCROLL.wheelMultiplier).toBe(1);
});
