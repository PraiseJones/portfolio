import type { Discipline, Project } from './types';

export function filterProjects(p: Project[], d: Discipline | 'All'): Project[] {
  return d === 'All' ? p : p.filter(x => x.disciplines.includes(d));
}

export function adjacent(p: Project[], slug: string): { prev: Project; next: Project } {
  const i = Math.max(0, p.findIndex(x => x.slug === slug));
  return { prev: p[(i - 1 + p.length) % p.length], next: p[(i + 1) % p.length] };
}

export function packHomeGrid(p: Project[]): { items: Project[]; tall: Set<string>; allSpan: 1 | 2 | 3; allSpan2: 1 | 2 } {
  const items = p.filter(x => x.featured).sort((a, b) => a.order - b.order).slice(0, 8);
  // Two tall tiles only with a full set of 8: 8 + 2 extra cells + a 2-wide View-all tile = 4 full rows of 3.
  const tall = new Set<string>(items.length === 8 ? [items[0].slug, items[5].slug] : []);
  const cells = items.length + tall.size; // a tall tile occupies two cells
  const allSpan = (3 - (cells % 3)) as 1 | 2 | 3; // fill the last row of the 3-column grid
  const allSpan2 = (2 - (cells % 2)) as 1 | 2; // same for the 2-column tablet grid
  return { items, tall, allSpan, allSpan2 };
}

export function formatTimecode(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function muxUrls(id: string, previewFile?: string): { hls: string; poster: string; preview?: string } {
  return {
    hls: `https://stream.mux.com/${id}.m3u8`,
    poster: `https://image.mux.com/${id}/thumbnail.webp?width=1600`,
    preview: previewFile ? `https://stream.mux.com/${id}/${previewFile}` : undefined,
  };
}

const PREVIEW_ORDER = ['480p.mp4', '360p.mp4', '540p.mp4', '270p.mp4', '720p.mp4', 'low.mp4', 'medium.mp4', '1080p.mp4', 'highest.mp4', 'high.mp4'];
/** Pick the MP4 to use for silent hover previews from the renditions Mux actually created (smallest sensible first). */
export function pickPreviewFile(names: string[] | null | undefined): string | undefined {
  const have = (names ?? []).filter(n => n.endsWith('.mp4'));
  return PREVIEW_ORDER.find(n => have.includes(n)) ?? have[0];
}

import type { VideoMedia } from './types';
/** Stream, preview and poster URLs for a video: a direct file when `src` is set, otherwise Mux. */
export function videoUrls(v: VideoMedia): { hls: string; poster: string; preview?: string } {
  if (v.src) return { hls: v.src, preview: v.src, poster: v.posterSrc ?? '' };
  return muxUrls(v.playbackId, v.previewFile);
}

export function coverKind(p: Project): 'video' | 'image' {
  return p.cover.kind;
}

export function factRows(p: Project): [string, string][] {
  const rows: [string, string | undefined][] = [
    ['Client', p.client],
    ['Discipline', p.disciplines.join(', ')],
    ['Role', p.role.join(', ')],
    ['Tools', p.tools.join(', ')],
    ['Year', p.year?.toString()],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

import type { ImageMedia } from './types';
/** Responsive srcset: local sample images have pre-built -480/-960 variants; remote (Sanity CDN) images get ?w= params. */
export function srcset(m: ImageMedia): string {
  if (m.src.startsWith('https://image.mux.com/')) {
    return [480, 960, 1600].map(w => `${m.src}?width=${w} ${w}w`).join(', ');
  }
  if (m.src.startsWith('/')) {
    const base = m.src.replace(/\.webp$/, '');
    return `${base}-480.webp 480w, ${base}-960.webp 960w, ${m.src} ${m.width}w`;
  }
  const sep = m.src.includes('?') ? '&' : '?';
  return [480, 960, 1600].map(w => `${m.src}${sep}w=${w}&auto=format ${w}w`).join(', ');
}

/** The still shown before a video plays: the explicit poster, else the direct-file poster, else a Mux thumbnail. */
export function posterImage(v: VideoMedia, poster?: ImageMedia): ImageMedia {
  if (poster) return poster;
  if (v.src) return { kind: 'image', src: v.posterSrc ?? '', alt: v.alt, width: 1600, height: 900 };
  return { kind: 'image', src: `https://image.mux.com/${v.playbackId}/thumbnail.webp`, alt: v.alt, width: 1600, height: 900 };
}

/**
 * Clean an owner-supplied SVG logo before inlining it: keep only an <svg> root, drop scripts,
 * foreign content, event handlers and javascript:/data: links. Returns '' for anything else.
 */
export function sanitizeSvg(svg: string): string {
  const s = svg.trim();
  if (!/^<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return '';
  return s
    .replace(/<\s*(script|foreignObject|iframe|object|embed|style)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(href|xlink:href)\s*=\s*("|')\s*(javascript|data):[^"']*\2/gi, '');
}

/** Human-readable place and service-area phrases for titles, descriptions and visible copy. */
export function placeText(s: { city?: string; country?: string; serviceAreas?: string[] }) {
  const country = s.country ? (new Intl.DisplayNames(['en'], { type: 'region' }).of(s.country) ?? s.country) : '';
  const place = [s.city, country].filter(Boolean).join(', ');
  const others = (s.serviceAreas ?? []).filter(a => a !== s.city);
  const named = others.filter(a => !/^worldwide$/i.test(a));
  const world = others.some(a => /^worldwide$/i.test(a));
  const reach = [named.join(', '), world ? 'worldwide' : ''].filter(Boolean).join(' and ');
  return { place, reach };
}

/** Meta description: the intro plus where you work, kept within ~160 characters. */
export function seoDescription(intro: string, place: string, reach: string, max = 160): string {
  const tail = place ? ` Based in ${place}${reach ? `, working with clients in ${reach}` : ''}.` : '';
  const room = max - tail.length;
  const lead = intro.length <= room ? intro : intro.slice(0, Math.max(0, room - 1)).replace(/\s+\S*$/, '') + '…';
  return (lead + tail).trim();
}
