import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

declare global { interface Window { __motion?: { triggers(): number; loads: number } } }
const loads = (p: Page) => p.evaluate(() => window.__motion?.loads ?? 0);
const triggers = (p: Page) => p.evaluate(() => window.__motion!.triggers());

test.describe('motion', () => {
  test('re-inits once after navigating away and back', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => loads(page)).toBe(1);
    const n = await triggers(page);
    expect(n).toBeGreaterThan(0);
    await page.locator('nav').getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect.poll(() => loads(page)).toBe(2);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => loads(page)).toBe(3);
    expect(await triggers(page)).toBe(n);
  });

  test('page wipe shows during navigation and clears after', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => loads(page)).toBe(1);
    await page.locator('nav').getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page.locator('#wipe')).toBeVisible({ timeout: 300 });
    await expect(page.locator('#wipe')).toHaveText('WORK');
    await expect(page.locator('#wipe')).toBeHidden({ timeout: 2500 });
  });

  test('cursor pill appears over project rows', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover devices only');
    await page.goto('/work');
    await expect.poll(() => loads(page)).toBe(1);
    await page.locator('.prow').first().hover();
    await expect.poll(() => page.evaluate(() => +getComputedStyle(document.getElementById('cur')!).opacity)).toBeGreaterThan(0.5);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('marquee is static and text is in its final colour', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('htr')!).transform)).toBe('none');
    const [w, body] = await page.evaluate(() => [
      getComputedStyle([...document.querySelectorAll('#rv .w')].at(-1)!).color,
      getComputedStyle(document.body).color,
    ]);
    expect(w).toBe(body);
  });
});
