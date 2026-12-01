import { test, expect } from './fixtures';

test('project cover video has a sound toggle', async ({ page }) => {
  await page.goto('/work/pulse');
  const btn = page.locator('#snd');
  await expect(btn).toBeVisible();
  await expect(btn).toHaveText(/Sound on/);
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await btn.click();
  await expect(page.locator('#pa video')).toHaveJSProperty('muted', false);
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(btn).toHaveText(/Sound off/);
  // scrolling away and back must not silently re-mute what the visitor turned on
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await expect(page.locator('#pa video')).toHaveJSProperty('muted', false);
  await btn.click();
  await expect(page.locator('#pa video')).toHaveJSProperty('muted', true);
});

test('image covers have no sound button', async ({ page }) => {
  await page.goto('/work/northbound');
  await expect(page.locator('#snd')).toHaveCount(0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('sound button still plays the video when tapped', async ({ page }) => {
    await page.goto('/work/pulse');
    await page.locator('#snd').click();
    await expect.poll(() => page.locator('#pa video').evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
  });
});
