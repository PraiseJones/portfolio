export const DISCIPLINES = ['Brand', 'Visual', 'Motion', 'Video', 'AI', 'Stills'] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export type ImageMedia = { kind: 'image'; src: string; alt: string; width: number; height: number; lqip?: string };
/** Mux video by playbackId; `src`/`posterSrc` override with a direct file (used for built-in sample media). */
export type VideoMedia = { kind: 'video'; playbackId: string; alt: string; aspect: string; duration?: number; src?: string; posterSrc?: string; previewFile?: string; hasAudio?: boolean };
export type Media = ImageMedia | VideoMedia;

export type Project = {
  slug: string;
  title: string;
  disciplines: Discipline[]; // [0] is primary
  client?: string;
  role: string[];
  tools: string[];
  year?: number;
  summary: string;
  story: string; // HTML
  cover: Media;
  poster?: ImageMedia;
  gallery: Media[];
  featured: boolean;
  order: number;
};

export type Settings = {
  name: string;
  intro: string;
  disciplinesLine: string;
  location: string;
  city?: string; // for local search, e.g. Warri
  region?: string; // e.g. Delta
  country?: string; // ISO code, e.g. NG
  serviceAreas: string[]; // e.g. Warri, Lagos, Worldwide
  availability: string;
  email: string;
  bookingUrl?: string;
  socials: { label: string; url: string }[];
  portrait: ImageMedia;
  aboutPhoto?: ImageMedia; // About section; falls back to portrait
  about: string;
  showreel?: VideoMedia;
  showreelPreview?: VideoMedia;
  markSvg?: string;
};
