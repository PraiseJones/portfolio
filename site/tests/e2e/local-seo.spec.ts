import { test, expect } from './fixtures';

const ld = (p: import('@playwright/test').Page) => p.locator('script[type="application/ld+json"]').evaluateAll(els => els.map(e => JSON.parse(e.textContent!)));

test('home page tells search engines and visitors where Praise works', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Warri/);
  const desc = await page.locator('meta[name="description"]').getAttribute('content');
  expect(desc).toMatch(/Warri/);
  expect(desc).toMatch(/Lagos/);
  expect(desc!.length).toBeLessThanOrEqual(160);
  await expect(page.locator('#serves')).toContainText('Warri');
  await expect(page.locator('#serves')).toContainText('Lagos');
  const data = await ld(page);
  const person = data.find(d => d['@type'] === 'Person');
  expect(person.address).toMatchObject({ '@type': 'PostalAddress', addressLocality: 'Warri', addressRegion: 'Delta', addressCountry: 'NG' });
  const biz = data.find(d => d['@type'] === 'ProfessionalService');
  expect(biz.areaServed.map((a: { name: string }) => a.name)).toEqual(['Warri', 'Lagos', 'Worldwide']);
  expect(biz.address.addressLocality).toBe('Warri');
  expect(biz.url).toMatch(/^https?:\/\//);
});

test('work page title mentions the services and location', async ({ page }) => {
  await page.goto('/work');
  await expect(page).toHaveTitle(/Warri/);
});
