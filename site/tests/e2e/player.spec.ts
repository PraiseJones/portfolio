import { test, expect } from './fixtures';

test('showreel loads only on play and toggles with click and keyboard', async ({ page }) => {
  const full: string[] = [];
  page.on('request', r => { if (/\/sample\/reel\.webm$/.test(r.url())) full.push(r.url()); });
  await page.goto('/work');
  const board = page.locator('#board');
  await expect(board).toHaveAttribute('role', 'button');
  await page.waitForTimeout(500);
  expect(full).toHaveLength(0);
  await board.click();
  await expect(page.locator('#playB')).toHaveText('Pause');
  await expect(board).toHaveAttribute('aria-label', 'Pause showreel');
  await expect.poll(() => full.length).toBeGreaterThan(0);
  await board.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#playB')).toHaveText('Play reel');
  await expect(board).toHaveAttribute('aria-label', 'Play showreel');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('showreel still plays', async ({ page }) => {
    await page.goto('/work');
    await page.locator('#board').click();
    await expect(page.locator('#playB')).toHaveText('Pause');
  });
});
