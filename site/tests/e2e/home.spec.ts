import { test, expect } from './fixtures';
import { projects, settings } from '../../src/lib/sample';

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('selected work grid has 8 projects plus a View all tile', async ({ page }) => {
    const tiles = page.locator('#grid a.tile');
    await expect(tiles).toHaveCount(9);
    const last = tiles.last();
    await expect(last).toHaveAttribute('href', '/work');
    await expect(last).toContainText('View all');
    await expect(last).toContainText('10 projects');
    await expect(tiles.first()).toHaveAttribute('href', `/work/${projects[0].slug}`);
  });

  test('about text is split into words, disciplines listed', async ({ page }) => {
    expect(await page.locator('#rv .w').count()).toBeGreaterThan(20);
    await expect(page.locator('.rl')).toHaveCount(6);
    await expect(page.locator('.rl').first()).toContainText('Brand design');
  });

  test('marquee carries the name', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(new RegExp(settings.name));
    await expect(page.locator('#htr .spin').first()).toBeAttached();
    await expect(page.locator('#wh')).toContainText('WORKS');
  });

  test('marquee card and About section use their own photos', async ({ page }) => {
    await expect(page.locator('#htr .port img').first()).toHaveAttribute('src', settings.portrait.src);
    await expect(page.locator('#ap img')).toHaveAttribute('src', (settings.aboutPhoto ?? settings.portrait).src);
    await expect(page.locator('#ap img')).toHaveAttribute('src', '/me/about.webp');
  });

  test('image-only tile has no video', async ({ page }) => {
    const t = page.locator('#grid a.tile').first();
    await expect(t.locator('.media[data-kind=image] img')).toBeAttached();
    await expect(t.locator('video')).toHaveCount(0);
  });
});
