import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const hasIntro = (p: Page) => p.evaluate(() => document.documentElement.classList.contains('ld-on'));

test.describe('first-visit bloom loader', () => {
  test.use({ intro: true });

  test('plays once on laptop/iPad sizes, lands on the logo, then gets out of the way', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'laptop and iPad only');
    await page.goto('/');
    await expect(page.locator('#intro')).toBeVisible();
    await expect(page.locator('#intro .bloom path')).toHaveCount(12);
    // mid-flight the mark heads for the menu logo
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('ld-fly')), { timeout: 3000 }).toBe(true);
    const target = await page.locator('nav .logo').boundingBox();
    const vars = await page.locator('#intro').evaluate(el => ({ x: parseFloat(getComputedStyle(el).getPropertyValue('--lx')), y: parseFloat(getComputedStyle(el).getPropertyValue('--ly')) }));
    expect(Math.abs(vars.x - (target!.x + target!.width / 2))).toBeLessThan(2);
    expect(Math.abs(vars.y - (target!.y + target!.height / 2))).toBeLessThan(2);
    // then it is gone and the page works
    await expect(page.locator('#intro')).toBeHidden({ timeout: 4000 });
    expect(await hasIntro(page)).toBe(false);
    await expect.poll(() => page.evaluate(() => window.__motion?.loads ?? 0)).toBe(1);
    await expect(page.locator('nav .logo')).toBeVisible();
  });

  test('does not play again in the same visit', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'laptop and iPad only');
    await page.goto('/');
    await expect(page.locator('#intro')).toBeHidden({ timeout: 5000 });
    await page.reload();
    expect(await hasIntro(page)).toBe(false);
    await expect(page.locator('#intro')).toBeHidden();
  });

  test('plays on an iPad-sized screen', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'sized below');
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.goto('/');
    await expect(page.locator('#intro')).toBeVisible();
  });

  test('never shows on phones', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'phone only');
    await page.goto('/');
    expect(await hasIntro(page)).toBe(false);
    await expect(page.locator('#intro')).toBeHidden();
  });
});

test.describe('bloom loader is skipped', () => {
  test.use({ intro: true, reducedMotion: 'reduce' });
  test('with Reduce Motion', async ({ page }) => {
    await page.goto('/');
    expect(await hasIntro(page)).toBe(false);
    await expect(page.locator('#intro')).toBeHidden();
  });
});

test.describe('bloom loader without JavaScript', () => {
  test.use({ intro: true, javaScriptEnabled: false });
  test('never blocks the page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#intro')).toBeHidden();
    await expect(page.locator('#grid')).toBeVisible();
  });
});
