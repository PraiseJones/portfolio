import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
export { expect };

type HeaderRule = { source: string; headers: { key: string; value: string }[] };
const rules: HeaderRule[] = JSON.parse(readFileSync(new URL('../../../vercel.json', import.meta.url), 'utf8')).headers ?? [];
/** Headers Vercel would add for this path (vercel.json sources are regex-compatible). */
export function vercelHeaders(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of rules) if (new RegExp(`^${r.source}$`).test(path)) for (const h of r.headers) out[h.key.toLowerCase()] = h.value;
  return out;
}

/** Every test: apply production headers (incl. CSP) to local pages, and fail on console errors or CSP violations. */
/** `intro`: show the first-visit loader (off by default so other tests start on a settled page). */
export const test = base.extend<{ noConsoleErrors: void; intro: boolean }>({
  intro: [false, { option: true }],
  noConsoleErrors: [async ({ page, intro }, use) => {
    if (!intro) await page.addInitScript(() => { try { sessionStorage.setItem('pj-intro', '1'); } catch {} });
    await page.route(/^http:\/\/localhost:4321\//, async route => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, headers: { ...res.headers(), ...vercelHeaders(new URL(route.request().url()).pathname) } });
    });
    const errors: string[] = [];
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource.*404/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await use();
    expect(errors, 'console errors').toEqual([]);
  }, { auto: true }],
});
