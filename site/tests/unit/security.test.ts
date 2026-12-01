import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { sanitizeSvg } from '../../src/lib/util';

const cfg = JSON.parse(readFileSync(new URL('../../../vercel.json', import.meta.url), 'utf8'));
const headersFor = (path: string) => {
  const out: Record<string, string> = {};
  for (const r of cfg.headers) if (new RegExp(`^${r.source}$`).test(path)) for (const h of r.headers) out[h.key.toLowerCase()] = h.value;
  return out;
};

describe('security headers', () => {
  it('site pages get a strict content security policy and hardening headers', () => {
    const h = headersFor('/work/northbound/');
    const csp = h['content-security-policy'];
    for (const d of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'"]) expect(csp).toContain(d);
    expect(csp).toContain('https://cdn.sanity.io');
    expect(csp).toContain('https://stream.mux.com');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy']).toContain('camera=()');
    expect(h['x-frame-options']).toBe('DENY');
  });
  it('the dashboard is not given the site CSP and is never indexed', () => {
    const h = headersFor('/studio/structure');
    expect(h['content-security-policy']).toBeUndefined();
    expect(h['x-robots-tag']).toBe('noindex');
    expect(h['x-content-type-options']).toBe('nosniff');
  });
});

describe('sanitizeSvg (owner logo from the dashboard)', () => {
  it('keeps shapes', () => expect(sanitizeSvg('<svg viewBox="0 0 10 10"><path d="M0 0h10"/></svg>')).toBe('<svg viewBox="0 0 10 10"><path d="M0 0h10"/></svg>'));
  it('removes scripts, event handlers, javascript: links and foreign objects', () => {
    const out = sanitizeSvg('<svg onload="x()"><script>alert(1)</script><a href="javascript:alert(1)"><path onclick="y()" d="M0"/></a><foreignObject><div>x</div></foreignObject></svg>');
    expect(out).not.toMatch(/script|onload|onclick|javascript:|foreignObject/i);
    expect(out).toContain('<path');
  });
  it('rejects anything that is not an SVG', () => expect(sanitizeSvg('<img src=x onerror=alert(1)>')).toBe(''));
});
