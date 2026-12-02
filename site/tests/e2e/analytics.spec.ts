import { test, expect } from './fixtures';

test('Vercel Web Analytics loads once from the site itself, without inline scripts', async ({ page }) => {
  const hits: string[] = [];
  page.on('request', r => { if (r.url().includes('/_vercel/insights/')) hits.push(new URL(r.url()).pathname); });
  await page.goto('/');
  await expect.poll(() => hits).toContain('/_vercel/insights/script.js');
  await page.locator('nav').getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(/\/work$/);
  await page.waitForTimeout(500);
  expect(hits.filter(h => h.endsWith('script.js'))).toHaveLength(1);
  // the fixture fails the test on any CSP violation, so this also proves no inline script was needed
});
