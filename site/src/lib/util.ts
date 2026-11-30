import type { Discipline, Project } from './types';

export function filterProjects(p: Project[], d: Discipline | 'All'): Project[] {
  return d === 'All' ? p : p.filter(x => x.disciplines.includes(d));
}

export function adjacent(p: Project[], slug: string): { prev: Project; next: Project } {
  const i = Math.max(0, p.findIndex(x => x.slug === slug));
  return { prev: p[(i - 1 + p.length) % p.length], next: p[(i + 1) % p.length] };
}

export function packHomeGrid(p: Project[]): { items: Project[]; tall: Set<string> } {
  const items = p.filter(x => x.featured).sort((a, b) => a.order - b.order).slice(0, 8);
  const tall = new Set<string>(items.length >= 6 ? [items[0].slug, items[5].slug] : []);
  return { items, tall };
}

export function formatTimecode(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function muxUrls(id: string): { hls: string; poster: string; preview: string } {
  return {
    hls: `https://stream.mux.com/${id}.m3u8`,
    poster: `https://image.mux.com/${id}/thumbnail.webp?width=1600`,
    preview: `https://stream.mux.com/${id}/low.mp4`,
  };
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
