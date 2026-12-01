import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projects as sample } from '../../src/lib/sample';
import { packHomeGrid, posterImage, srcset } from '../../src/lib/util';

/** CSS grid dense auto-placement model: returns the number of empty cells in the filled area. */
function holes(items: { w: number; h: number }[], cols: number): number {
  const grid: boolean[][] = [];
  const free = (r: number, c: number, w: number, h: number) => {
    if (c + w > cols) return false;
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (grid[y]?.[x]) return false;
    return true;
  };
  for (const it of items) {
    const w = Math.min(it.w, cols);
    outer: for (let r = 0; ; r++) for (let c = 0; c < cols; c++) if (free(r, c, w, it.h)) {
      for (let y = r; y < r + it.h; y++) { grid[y] ??= []; for (let x = c; x < c + w; x++) grid[y][x] = true; }
      break outer;
    }
  }
  return grid.reduce((n, row) => n + Array.from({ length: cols }, (_, x) => (row[x] ? 0 : 1)).reduce((a, b) => a + b, 0), 0);
}

describe('home grid has no holes for any number of featured projects', () => {
  for (let n = 0; n <= 10; n++) {
    it(`${n} featured`, () => {
      const g = packHomeGrid(sample.map((p, i) => ({ ...p, featured: i < n, order: i })));
      const tiles = g.items.map(p => ({ w: 1, h: g.tall.has(p.slug) ? 2 : 1 }));
      expect(holes([...tiles, { w: g.allSpan, h: 1 }], 3)).toBe(0);
      expect(holes([...tiles, { w: g.allSpan2, h: 1 }], 2)).toBe(0);
    });
  }
});

describe('posterImage', () => {
  it('uses a Mux thumbnail with responsive widths when no poster is set', () => {
    const p = posterImage({ kind: 'video', playbackId: 'abc', alt: 'Clip', aspect: '16:9' });
    expect(p.src).toBe('https://image.mux.com/abc/thumbnail.webp');
    expect(srcset(p)).toBe('https://image.mux.com/abc/thumbnail.webp?width=480 480w, https://image.mux.com/abc/thumbnail.webp?width=960 960w, https://image.mux.com/abc/thumbnail.webp?width=1600 1600w');
  });
  it('prefers the explicit poster image', () => {
    const poster = { kind: 'image' as const, src: 'https://cdn.sanity.io/x.jpg', alt: 'P', width: 3000, height: 2000 };
    expect(posterImage({ kind: 'video', playbackId: 'abc', alt: '', aspect: '16:9' }, poster)).toBe(poster);
  });
});

describe('content is fetched once per build', () => {
  beforeEach(() => { vi.resetModules(); });
  it('memoizes Sanity settings and projects', async () => {
    vi.stubEnv('SANITY_PROJECT_ID', 'p');
    const fetchSettings = vi.fn(async () => ({ name: 'A' }));
    const fetchProjects = vi.fn(async () => []);
    vi.doMock('../../src/lib/sanity', () => ({ fetchSettings, fetchProjects }));
    const c = await import('../../src/lib/content');
    await Promise.all([c.getSettings(), c.getSettings(), c.getProjects(), c.getProject('x'), c.getProjects()]);
    expect(fetchSettings).toHaveBeenCalledTimes(1);
    expect(fetchProjects).toHaveBeenCalledTimes(1);
    vi.unstubAllEnvs();
  });
});
