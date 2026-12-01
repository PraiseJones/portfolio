import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const playing = (p: Page, sel: string) => p.locator(sel).evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2);

test('video cards play on their own when on screen, without hovering', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#grid a.tile[href="/work/pulse"]');
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2); // pointer away from the card
  await expect.poll(() => playing(page, '#grid a.tile[href="/work/pulse"] video'), { timeout: 8000 }).toBe(true);
});

test('project page cover video plays silently on its own', async ({ page }) => {
  await page.goto('/work/pulse');
  await expect.poll(() => playing(page, '#pa video'), { timeout: 8000 }).toBe(true);
  await expect(page.locator('#pa video')).toHaveJSProperty('muted', true);
});
