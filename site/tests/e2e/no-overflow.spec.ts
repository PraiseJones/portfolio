import { test, expect } from '@playwright/test';
import { projects } from '../../src/lib/sample';

const urls = ['/', '/work', ...projects.map(p => `/work/${p.slug}`)];
test('no horizontal page scroll at 360px', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only');
  for (const u of urls) {
    await page.goto(u);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w, u).toBeLessThanOrEqual(360);
  }
});
