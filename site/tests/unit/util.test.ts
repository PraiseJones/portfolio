import { describe, it, expect } from 'vitest';
import { projects as sample } from '../../src/lib/sample';
import { filterProjects, adjacent, packHomeGrid, formatTimecode, muxUrls, coverKind, factRows } from '../../src/lib/util';
import type { Project } from '../../src/lib/types';

const feat = (n: number): Project[] => sample.slice(0, n).map((p, i) => ({ ...p, featured: true, order: i }));

describe('filterProjects', () => {
  it('keeps only projects with the discipline, in order', () => {
    const r = filterProjects(sample, 'Motion');
    expect(r.length).toBeGreaterThan(0);
    expect(r.every(p => p.disciplines.includes('Motion'))).toBe(true);
    expect(r.map(p => p.slug)).toEqual(sample.filter(p => p.disciplines.includes('Motion')).map(p => p.slug));
  });
  it('All returns everything', () => expect(filterProjects(sample, 'All')).toHaveLength(10));
});

describe('adjacent', () => {
  it('wraps around at the ends', () => {
    const { prev, next } = adjacent(sample, sample[0].slug);
    expect(prev.slug).toBe(sample[sample.length - 1].slug);
    expect(next.slug).toBe(sample[1].slug);
  });
});

describe('packHomeGrid', () => {
  it('takes 8 featured and marks index 0 and 5 tall', () => {
    const g = packHomeGrid(feat(10));
    expect(g.items).toHaveLength(8);
    expect([...g.tall]).toEqual([g.items[0].slug, g.items[5].slug]);
  });
  it('ignores non-featured projects and sorts by order', () => {
    const ps = feat(4).map((p, i) => ({ ...p, order: 10 - i }));
    ps[1] = { ...ps[1], featured: false };
    const g = packHomeGrid(ps);
    expect(g.items.map(p => p.slug)).toEqual([ps[3].slug, ps[2].slug, ps[0].slug]);
  });
  it('no tall tiles below 6 items', () => expect(packHomeGrid(feat(3)).tall.size).toBe(0));
  it('handles zero projects', () => expect(packHomeGrid([]).items).toHaveLength(0));
  it('View all tile spans the columns left in the last row (3-col grid, no holes)', () => {
    expect(packHomeGrid(feat(10)).allSpan).toBe(2); // 8 + 2 tall = 10 cells -> 2 left
    expect(packHomeGrid(feat(3)).allSpan).toBe(3);  // full row
    expect(packHomeGrid(feat(4)).allSpan).toBe(2);
    expect(packHomeGrid(feat(5)).allSpan).toBe(1);
    expect(packHomeGrid([]).allSpan).toBe(3);
  });
});

describe('formatTimecode', () => {
  it('formats MM:SS', () => {
    expect(formatTimecode(90)).toBe('01:30');
    expect(formatTimecode(0)).toBe('00:00');
    expect(formatTimecode(59.9)).toBe('00:59');
  });
});

describe('muxUrls', () => {
  it('builds stream, poster and preview URLs', () => {
    const u = muxUrls('abc');
    expect(u.hls).toBe('https://stream.mux.com/abc.m3u8');
    expect(u.poster).toBe('https://image.mux.com/abc/thumbnail.webp?width=1600');
    expect(u.preview).toBe('https://stream.mux.com/abc/low.mp4');
  });
});

describe('coverKind', () => {
  it('reports image covers', () => {
    const img = sample.find(p => p.cover.kind === 'image')!;
    expect(coverKind(img)).toBe('image');
  });
  it('reports video covers', () => {
    const p = { ...sample[0], cover: { kind: 'video' as const, playbackId: 'x', alt: '', aspect: '16:9' } };
    expect(coverKind(p)).toBe('video');
  });
});

describe('factRows', () => {
  it('omits empty facts and keeps order', () => {
    const p = { ...sample[0], client: undefined, tools: [], year: undefined };
    expect(factRows(p).map(r => r[0])).toEqual(['Discipline', 'Role']);
  });
  it('full project lists all five', () => {
    const p = { ...sample[0], client: 'A', tools: ['B'], year: 2026, role: ['C'] };
    expect(factRows(p)).toEqual([['Client', 'A'], ['Discipline', p.disciplines.join(', ')], ['Role', 'C'], ['Tools', 'B'], ['Year', '2026']]);
  });
});

import { srcset } from '../../src/lib/util';
describe('srcset', () => {
  it('local sample images use pre-sized variants', () => {
    expect(srcset({ kind: 'image', src: '/sample/a.webp', alt: '', width: 1600, height: 1000 }))
      .toBe('/sample/a-480.webp 480w, /sample/a-960.webp 960w, /sample/a.webp 1600w');
  });
  it('sanity CDN images get width params', () => {
    expect(srcset({ kind: 'image', src: 'https://cdn.sanity.io/images/p/d/x.jpg', alt: '', width: 3000, height: 2000 }))
      .toBe('https://cdn.sanity.io/images/p/d/x.jpg?w=480&auto=format 480w, https://cdn.sanity.io/images/p/d/x.jpg?w=960&auto=format 960w, https://cdn.sanity.io/images/p/d/x.jpg?w=1600&auto=format 1600w');
  });
});

import { videoUrls } from '../../src/lib/util';
describe('videoUrls', () => {
  it('uses Mux URLs for Mux videos', () => {
    expect(videoUrls({ kind: 'video', playbackId: 'abc', alt: '', aspect: '16:9' }).hls).toBe('https://stream.mux.com/abc.m3u8');
  });
  it('uses the direct file for file-backed videos', () => {
    const u = videoUrls({ kind: 'video', playbackId: '', src: '/sample/reel.webm', posterSrc: '/p.webp', alt: '', aspect: '16:9' });
    expect(u).toEqual({ hls: '/sample/reel.webm', preview: '/sample/reel.webm', poster: '/p.webp' });
  });
});
