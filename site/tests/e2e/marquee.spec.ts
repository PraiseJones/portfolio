import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const ready = (p: Page) => expect.poll(() => p.evaluate(() => window.__motion?.loads ?? 0)).toBe(1);
const x = (p: Page) => p.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById('htr')!).transform).m41);
/** Horizontal movement over `ms` (negative = moving left, the forward direction). Ignores the loop's wrap-around jump. */
async function drift(p: Page, ms = 400) {
  const a = await x(p); await p.waitForTimeout(ms); const b = await x(p);
  return Math.abs(b - a) > 300 ? -1 : b - a;
}

test.describe('name banner', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'mouse and wheel'));

  test('pauses while the mouse is over it and resumes after', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.locator('.mq').hover();
    await page.waitForTimeout(1200);
    expect(Math.abs(await drift(page))).toBeLessThan(0.5);
    await page.mouse.move(700, 880);
    await page.waitForTimeout(1200);
    expect(await drift(page)).toBeLessThan(-1);
  });

  test('keeps moving forward when scrolling back up', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.mouse.move(700, 880);
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 150); await page.waitForTimeout(40); }
    await page.waitForTimeout(300);
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, -150); await page.waitForTimeout(40); }
    await page.waitForTimeout(150);
    expect(await drift(page, 250)).toBeLessThan(0);
    await page.waitForTimeout(1500);
    expect(await drift(page, 250)).toBeLessThan(0);
  });
});
