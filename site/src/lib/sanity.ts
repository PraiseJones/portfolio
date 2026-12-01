import { toHTML } from '@portabletext/to-html';
import { pickPreviewFile } from './util';
import type { Discipline, ImageMedia, Media, Project, Settings, VideoMedia } from './types';

const ASSET = `"asset": asset->{ url, metadata{ dimensions{ width, height }, lqip }, playbackId, data{ aspect_ratio, duration, "renditions": static_renditions.files[status == "ready"].name, "hasAudio": count(tracks[type == "audio"]) > 0 } }`;
const MEDIA = `{ _type, alt, ${ASSET} }`;

export const PROJECTS_QUERY = `*[_type == "project" && defined(slug.current)] | order(orderRank asc){
  "slug": slug.current, title, disciplines, client, role, tools, year, summary, story, featured,
  "cover": cover[0]${MEDIA}, "poster": poster${MEDIA}, "gallery": gallery[]${MEDIA}
}`;

export const SETTINGS_QUERY = `*[_type == "settings"][0]{
  name, intro, disciplinesLine, location, city, region, country, serviceAreas, availability, email, bookingUrl, socials[]{ label, url }, about, markSvg,
  "portrait": portrait${MEDIA}, "aboutPhoto": aboutPhoto${MEDIA}, "showreel": showreel${MEDIA}, "showreelPreview": showreelPreview${MEDIA}
}`;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>;

function mapImage(m: Doc | null | undefined, fallbackAlt = ''): ImageMedia | undefined {
  if (!m?.asset?.url) return undefined;
  const d = m.asset.metadata?.dimensions ?? {};
  const img: ImageMedia = { kind: 'image', src: m.asset.url, alt: m.alt ?? fallbackAlt, width: d.width ?? 1600, height: d.height ?? 1000 };
  if (m.asset.metadata?.lqip) img.lqip = m.asset.metadata.lqip;
  return img;
}

function mapVideo(m: Doc | null | undefined, fallbackAlt = ''): VideoMedia | undefined {
  if (!m?.asset?.playbackId) return undefined;
  const v: VideoMedia = { kind: 'video', playbackId: m.asset.playbackId, alt: m.alt ?? fallbackAlt, aspect: m.asset.data?.aspect_ratio ?? '16:9' };
  if (typeof m.asset.data?.duration === 'number') v.duration = m.asset.data.duration;
  const previewFile = pickPreviewFile(m.asset.data?.renditions);
  if (previewFile) v.previewFile = previewFile;
  if (m.asset.data?.hasAudio) v.hasAudio = true;
  return v;
}

export function mapMedia(m: Doc | null | undefined, fallbackAlt = ''): Media | undefined {
  return m?._type === 'mux.video' ? mapVideo(m, fallbackAlt) : mapImage(m, fallbackAlt);
}

export function mapProject(doc: Doc, index: number): Project {
  const cover = mapMedia(doc.cover, doc.title) ?? { kind: 'image', src: '/sample/northbound.webp', alt: doc.title, width: 1600, height: 1000 };
  return {
    slug: doc.slug,
    title: doc.title ?? 'Untitled',
    disciplines: (doc.disciplines ?? []) as Discipline[],
    client: doc.client || undefined,
    role: doc.role ?? [],
    tools: doc.tools ?? [],
    year: typeof doc.year === 'number' ? doc.year : undefined,
    summary: doc.summary ?? '',
    story: Array.isArray(doc.story) ? toHTML(doc.story) : '',
    cover,
    poster: mapImage(doc.poster, doc.title),
    gallery: (doc.gallery ?? []).map((m: Doc) => mapMedia(m, doc.title)).filter(Boolean) as Media[],
    featured: !!doc.featured,
    order: index,
  };
}

export function mapSettings(doc: Doc): Settings {
  return {
    name: doc.name ?? 'Your Name',
    intro: doc.intro ?? '',
    disciplinesLine: doc.disciplinesLine ?? '',
    location: doc.location ?? '',
    city: doc.city || undefined,
    region: doc.region || undefined,
    country: doc.country || undefined,
    serviceAreas: doc.serviceAreas ?? [],
    availability: doc.availability ?? '',
    email: doc.email ?? '',
    bookingUrl: doc.bookingUrl || undefined,
    socials: doc.socials ?? [],
    portrait: mapImage(doc.portrait, doc.name) ?? { kind: 'image', src: '/sample/portrait.webp', alt: '', width: 1200, height: 1500 },
    aboutPhoto: mapImage(doc.aboutPhoto, doc.name),
    about: doc.about ?? '',
    showreel: mapVideo(doc.showreel, 'Showreel'),
    showreelPreview: mapVideo(doc.showreelPreview, 'Showreel preview'),
    markSvg: doc.markSvg || undefined,
  };
}

async function client() {
  const { createClient } = await import('@sanity/client');
  return createClient({
    projectId: import.meta.env.SANITY_PROJECT_ID,
    dataset: import.meta.env.SANITY_DATASET ?? 'production',
    apiVersion: '2026-11-01',
    useCdn: false,
  });
}

export async function fetchProjects(): Promise<Project[]> {
  const docs = await (await client()).fetch<Doc[]>(PROJECTS_QUERY);
  return docs.map(mapProject);
}

export async function fetchSettings(): Promise<Settings> {
  const doc = await (await client()).fetch<Doc | null>(SETTINGS_QUERY);
  if (!doc) throw new Error('Sanity: create the "Site settings" document in the dashboard first.');
  return mapSettings(doc);
}
