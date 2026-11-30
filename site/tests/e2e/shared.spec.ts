import { test, expect } from '@playwright/test';
test('nav, booking fallback and talk footer render on home', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('nav');
  for (const n of ['Home', 'Work', 'About']) await expect(nav.getByRole('link', { name: n, exact: true })).toBeVisible();
  const book = nav.getByRole('link', { name: 'Book a call' });
  await expect(book).toHaveAttribute('href', /^mailto:hello@example\.com/);
  await expect(page.locator('#lt')).toHaveAttribute('aria-label', "Let's talk");
  await expect(page.locator('footer')).toContainText('© 2026 Your Name');
  await expect(page.locator('#wipe')).toBeAttached();
});
