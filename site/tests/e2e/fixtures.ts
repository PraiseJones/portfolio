import { test as base, expect } from '@playwright/test';
export { expect };
/** Every test fails if the page logs a console error or throws. */
export const test = base.extend<{ noConsoleErrors: void }>({
  noConsoleErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource.*404/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await use();
    expect(errors, 'console errors').toEqual([]);
  }, { auto: true }],
});
