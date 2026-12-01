import { it, expect } from 'vitest';
import { SMOOTH_SCROLL } from '../../src/motion/scroll-config';

it('smooths both wheel and touch with a weighted, inertial feel', () => {
  expect(SMOOTH_SCROLL.smoothWheel).toBe(true);
  expect(SMOOTH_SCROLL.syncTouch).toBe(true);
  expect(SMOOTH_SCROLL.lerp).toBeGreaterThanOrEqual(0.06);
  expect(SMOOTH_SCROLL.lerp).toBeLessThanOrEqual(0.09);
  expect(SMOOTH_SCROLL.syncTouchLerp).toBeLessThanOrEqual(0.09);
});
