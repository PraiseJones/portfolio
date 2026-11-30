import { test, expect } from './fixtures';
import { projects } from '../../src/lib/sample';

for (const url of ['/', '/work', `/work/${projects[0].slug}`]) {
  test(`meta tags on ${url}`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https?:\/\//);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\/.+/);
  });
}

test('sitemap is published', async ({ request }) => {
  const r = await request.get('/sitemap-index.xml');
  expect(r.status()).toBe(200);
});
