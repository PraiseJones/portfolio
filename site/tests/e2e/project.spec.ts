import { test, expect } from '@playwright/test';
import { projects } from '../../src/lib/sample';
import { factRows } from '../../src/lib/util';

const first = projects[0], last = projects[projects.length - 1];

test('project page shows title, facts and prev/next', async ({ page }) => {
  await page.goto(`/work/${first.slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(first.title);
  await expect(page.locator('#pf dt')).toHaveText(factRows(first).map(r => r[0]));
  await expect(page.locator('#prev')).toHaveAttribute('href', `/work/${last.slug}`);
  await expect(page.locator('#next')).toHaveAttribute('href', `/work/${projects[1].slug}`);
  await expect(page).toHaveTitle(new RegExp(first.title));
  await expect(page.locator('.pc')).toHaveText(`01 / ${projects.length}`);
  await expect(page.locator('.gallery .media')).toHaveCount(first.gallery.length);
});

test('missing client and tools are omitted', async ({ page }) => {
  const p = projects.find(x => !x.client && x.tools.length === 0)!;
  await page.goto(`/work/${p.slug}`);
  const labels = await page.locator('#pf dt').allTextContents();
  expect(labels).not.toContain('Client');
  expect(labels).not.toContain('Tools');
});

test('unknown project is a 404', async ({ page }) => {
  const res = await page.goto('/work/nope');
  expect(res!.status()).toBe(404);
  await expect(page.getByRole('link', { name: /work/i }).first()).toBeVisible();
});
