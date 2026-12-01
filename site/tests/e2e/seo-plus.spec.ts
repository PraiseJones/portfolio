import { test, expect } from './fixtures';
import { settings } from '../../src/lib/sample';

const ld = (p: import('@playwright/test').Page) => p.locator('script[type="application/ld+json"]').evaluateAll(els => els.map(e => JSON.parse(e.textContent!)));

test('robots.txt allows the site, hides the dashboard and points to the sitemap', async ({ request }) => {
  const r = await request.get('/robots.txt');
  expect(r.status()).toBe(200);
  const t = await r.text();
  expect(t).toContain('Disallow: /studio');
  expect(t).toMatch(/Sitemap: https?:\/\/.+\/sitemap-index\.xml/);
});

test('home page describes the person for search engines', async ({ page }) => {
  await page.goto('/');
  const data = await ld(page);
  const person = data.find(d => d['@type'] === 'Person');
  expect(person.name).toBe(settings.name);
  expect(person.sameAs).toEqual(settings.socials.map(s => s.url));
  expect(person.jobTitle).toBeTruthy();
  expect(data.find(d => d['@type'] === 'WebSite')).toBeTruthy();
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', /.+/);
});

test('project pages describe the work, with a real preview image', async ({ page }) => {
  await page.goto('/work/pulse');
  const data = await ld(page);
  const work = data.find(d => d['@type'] === 'CreativeWork');
  expect(work.name).toBe('Pulse');
  expect(work.creator.name).toBe(settings.name);
  expect(data.find(d => d['@type'] === 'BreadcrumbList')).toBeTruthy();
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  // video cover: preview image is the video's still, not the portrait
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/sample\/pulse\.webp$/);
});
