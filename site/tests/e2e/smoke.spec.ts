import { test, expect } from '@playwright/test';
test('home responds and uses tokens', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Your Name/);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(217, 215, 210)');
});
