import { test, expect } from './fixtures';

for (const width of [360, 390, 430]) {
  test(`home tiles fill the full width on a ${width}px phone`, async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'phone layout');
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const grid = (await page.locator('#grid').boundingBox())!;
    const widths = await page.locator('#grid > a.tile').evaluateAll(els => els.map(e => e.getBoundingClientRect().width));
    for (const w of widths) expect(Math.abs(w - (grid.width - 12))).toBeLessThan(2);
  });
}
