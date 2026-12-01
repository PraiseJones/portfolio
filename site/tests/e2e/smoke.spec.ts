import { test, expect } from './fixtures';
import { settings } from '../../src/lib/sample';
test('home responds and uses tokens', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(new RegExp(settings.name));
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(217, 215, 210)');
});
