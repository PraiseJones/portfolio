import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const ready = (p: Page, n = 1) => expect.poll(() => p.evaluate(() => window.__motion?.loads ?? 0)).toBe(n);
const marqueeX = (p: Page) => p.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById('htr')!).transform).m41);

test('marquee keeps running after scrolling back up', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'wheel input');
  await page.goto('/');
  await ready(page);
  await page.mouse.move(700, 400);
  for (let i = 0; i < 11; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(40); }
  await page.waitForTimeout(300);
  for (let i = 0; i < 11; i++) { await page.mouse.wheel(0, -200); await page.waitForTimeout(40); }
  await page.waitForTimeout(4500);
  const a = await marqueeX(page);
  await page.waitForTimeout(600);
  expect(Math.abs((await marqueeX(page)) - a)).toBeGreaterThan(2);
});

test('About link scrolls to the about section on the home page', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.locator('nav').getByRole('link', { name: 'About', exact: true }).click();
  await expect.poll(async () => (await page.locator('#about').boundingBox())!.y, { timeout: 4000 }).toBeLessThan(200);
});

test('Back restores the scroll position', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  // Deeper than the project page can scroll, so the browser would clamp it on the way out.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - innerHeight - 200));
  await page.waitForTimeout(400);
  const before = await page.evaluate(() => scrollY);
  await page.evaluate(() => (document.querySelector('#grid a.tile') as HTMLElement).click());
  await expect(page).toHaveURL(/\/work\/.+/);
  await ready(page, 2);
  await page.goBack();
  await ready(page, 3);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 80);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(before + 80);
});

test('playing showreel has native controls', async ({ page }) => {
  await page.goto('/work');
  await page.locator('#board').click();
  await expect(page.locator('#bart video[data-playing]')).toHaveJSProperty('controls', true);
});

test('gallery videos are playable with controls and a lazy poster image', async ({ page }) => {
  await page.goto('/work/salt-and-signal');
  const fig = page.locator('.gallery .media[data-kind=video]').first();
  await expect(fig.locator('video')).toHaveAttribute('controls', '');
  await expect(fig.locator('video')).not.toHaveAttribute('poster', /.*/);
  await expect(fig.locator('img.poster')).toHaveAttribute('loading', 'lazy');
});
