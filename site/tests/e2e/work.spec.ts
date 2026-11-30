import { test, expect } from '@playwright/test';
import { projects } from '../../src/lib/sample';

const count = (d: string) => projects.filter(p => p.disciplines.includes(d as never)).length;

test.describe('work page', () => {
  test('title shows total and showreel board is 16:9', async ({ page }) => {
    await page.goto('/work');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('WORK');
    await expect(h1).toContainText('(10)');
    const box = (await page.locator('#board').boundingBox())!;
    expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.05);
  });

  test('filter chip narrows rows, updates count and URL', async ({ page }) => {
    await page.goto('/work');
    await page.locator('#chips button[data-d="Motion"]').click();
    await expect(page.locator('#plist .prow:visible')).toHaveCount(count('Motion'));
    await expect(page.locator('#cnt')).toHaveText(`Showing ${count('Motion')} of 10`);
    await expect(page).toHaveURL(/\?d=Motion/);
    await expect(page.locator('#chips button[data-d="Motion"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('loading with ?d=AI shows only AI rows', async ({ page }) => {
    await page.goto('/work?d=AI');
    await expect(page.locator('#plist .prow:visible')).toHaveCount(count('AI'));
  });

  test('clicking a row opens the project', async ({ page }) => {
    await page.goto('/work');
    await page.locator('#plist .prow').first().click();
    await expect(page).toHaveURL(new RegExp(`/work/${projects[0].slug}$`));
  });

  test('image-only project row has no video', async ({ page }) => {
    await page.goto('/work');
    const row = page.locator('#plist .prow').first();
    await expect(row.locator('.media[data-kind=image]')).toBeAttached();
    await expect(row.locator('video')).toHaveCount(0);
  });
});

test.describe('work page without JS', () => {
  test.use({ javaScriptEnabled: false });
  test('all rows and chips are present', async ({ page }) => {
    await page.goto('/work');
    await expect(page.locator('#plist .prow:visible')).toHaveCount(10);
    await expect(page.locator('#chips button')).toHaveCount(7);
  });
});
