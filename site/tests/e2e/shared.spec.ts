import { test, expect } from './fixtures';
import { settings } from '../../src/lib/sample';
test('nav, booking fallback and talk footer render on home', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('nav');
  for (const n of ['Home', 'Work', 'About']) await expect(nav.getByRole('link', { name: n, exact: true })).toBeVisible();
  const book = nav.getByRole('link', { name: 'Book a call' });
  await expect(book).toHaveAttribute('href', `mailto:${settings.email}`);
  await expect(page.locator('#lt')).toHaveAttribute('aria-label', "Let's talk");
  await expect(page.locator('footer')).toContainText(`© ${new Date().getFullYear()} ${settings.name}`);
  await expect(page.locator('#wipe')).toBeAttached();
});
