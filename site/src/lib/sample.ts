import type { Discipline, ImageMedia, Project, Settings } from './types';

// Sample content used until Sanity is connected. Images live in /public/sample.
const img = (name: string, alt: string): ImageMedia => ({ kind: 'image', src: `/sample/${name}.webp`, alt, width: 1600, height: 1000 });

type Seed = { slug: string; title: string; d: Discipline[]; client?: string; role: string[]; tools: string[]; year?: number; summary: string; story: string };
const seeds: Seed[] = [
  { slug: 'northbound', title: 'Northbound', d: ['Brand', 'Motion'], client: 'Northbound Coffee', role: ['Identity', 'Packaging', 'Launch film'], tools: ['Illustrator', 'After Effects'], year: 2026, summary: 'A coffee brand built around the first hour of the day.', story: 'Warm type, a sunrise mark, and a 20-second launch film cut to the sound of a kettle.' },
  { slug: 'pulse', title: 'Pulse', d: ['Motion'], client: 'Pulse Fitness', role: ['Motion system'], tools: ['After Effects', 'Cinema 4D'], year: 2026, summary: 'A kinetic type system that beats in time with workout music.', story: 'Used across app, social and gym screens, every word lands on the beat.' },
  { slug: 'salt-and-signal', title: 'Salt & Signal', d: ['Video'], client: 'Independent', role: ['Director', 'DP', 'Editor'], tools: ['FX3', 'Premiere', 'Resolve'], year: 2025, summary: 'A short documentary about a fisherman who sends weather reports by radio.', story: 'Shot over five dawns on the coast, edited around the crackle of the radio.' },
  { slug: 'dreamstate', title: 'Dreamstate', d: ['AI', 'Video'], role: ['Concept', 'Generation', 'Edit'], tools: [], year: 2026, summary: 'Rooms that could only exist in a dream, edited into one walk-through.', story: 'Each room was generated, then stitched into a single continuous camera move.' },
  { slug: 'loud-weekend', title: 'Loud Weekend', d: ['Stills', 'Visual'], client: 'Loud Festival', role: ['Posters', 'Flyers'], tools: ['Photoshop', 'InDesign'], year: 2025, summary: 'Twelve posters for a three-day festival.', story: 'One system, a new colour for every stage.' },
  { slug: 'field-notes', title: 'Field Notes', d: ['Brand'], client: 'Field Studio', role: ['Identity', 'Guidelines'], tools: ['Figma', 'Illustrator'], year: 2025, summary: 'An architecture studio identity drawn from survey marks.', story: 'Site plans and survey marks became a flexible mark and grid.' },
  { slug: 'afterglow', title: 'Afterglow', d: ['Motion'], client: 'Afterglow Records', role: ['Lyric video'], tools: ['After Effects'], year: 2026, summary: 'A lyric video where every word fades like light.', story: 'Words glow and fade like light on the back of your eyes.' },
  { slug: 'second-skin', title: 'Second Skin: A Fabric That Became A Place', d: ['AI', 'Motion'], client: 'Fashion lab', role: ['AI campaign film'], tools: ['Midjourney', 'Runway', 'Premiere'], year: 2025, summary: 'A 30-second fashion film where fabric becomes landscape.', story: 'Folds of fabric dissolve into dunes, valleys and weather.' },
  { slug: 'commute', title: 'Commute', d: ['Video'], client: 'City Transit', role: ['Edit', 'Colour'], tools: ['Premiere', 'Resolve'], year: 2026, summary: 'A campaign edit cut from 40 hours of real commutes.', story: 'Forty hours of footage became sixty seconds of rhythm.' },
  { slug: 'halftone', title: 'Halftone', d: ['Stills', 'Visual'], client: 'Halftone Mag', role: ['Editorial design'], tools: ['InDesign', 'Photoshop'], year: 2024, summary: 'Covers and spreads for a print magazine about sound.', story: 'Halftone dots stand in for sound waves across every issue.' },
];

export const projects: Project[] = seeds.map((s, i) => ({
  slug: s.slug,
  title: s.title,
  disciplines: s.d,
  client: s.client,
  role: s.role,
  tools: s.tools,
  year: s.year,
  summary: s.summary,
  story: `<p>${s.story}</p>`,
  cover: s.slug === 'pulse'
    ? { kind: 'video' as const, playbackId: '', src: '/sample/reel-preview.webm', posterSrc: '/sample/pulse.webp', alt: 'Pulse cover', aspect: '16:9', hasAudio: true }
    : img(s.slug, `${s.title} cover`),
  gallery: [
    ...(s.slug === 'salt-and-signal' ? [{ kind: 'video' as const, playbackId: '', src: '/sample/reel.webm', posterSrc: '/sample/salt-and-signal-1.webp', alt: 'Salt & Signal film', aspect: '16:9' }] : []),
    ...[1, 2, 3].map(n => img(`${s.slug}-${n}`, `${s.title} still ${n}`)),
  ],
  featured: i < 8,
  order: i,
}));

export const settings: Settings = {
  name: 'Praise Jones',
  intro: "I'm Praise Jones, a multidisciplinary creative shaping ideas into visuals.",
  disciplinesLine: 'Brand Design, Visual Design, Motion Design, Videography, Video Editing, AI Video',
  location: 'Delta, Nigeria ── Remote Worldwide',
  city: 'Warri',
  region: 'Delta',
  country: 'NG',
  serviceAreas: ['Warri', 'Lagos', 'Worldwide'],
  availability: 'Available for work',
  email: 'praisejones18@gmail.com',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/praise.theegod/' },
    { label: 'X', url: 'https://x.com/theGoatedJones' },
  ],
  portrait: { kind: 'image', src: '/me/portrait.webp', alt: 'Praise Jones', width: 880, height: 1006 },
  aboutPhoto: { kind: 'image', src: '/me/about.webp', alt: 'Praise Jones smiling, arms crossed, under a stormy sky', width: 1200, height: 1500 },
  showreel: { kind: 'video', playbackId: '', src: '/sample/reel.webm', posterSrc: '/sample/northbound.webp', alt: 'Showreel', aspect: '16:9', duration: 8 },
  showreelPreview: { kind: 'video', playbackId: '', src: '/sample/reel-preview.webm', posterSrc: '/sample/northbound.webp', alt: 'Showreel preview', aspect: '16:9' },
  about: "I'm a multidisciplinary creative with a passion for storytelling, visual communication, and bringing ideas to life. My work spans brand design, visual design, motion design, videography, video editing, and AI-powered creative production. I enjoy exploring the intersection of creativity and technology, turning ideas into thoughtful, visually engaging experiences. I'm always experimenting, learning, and pushing creative boundaries to make work that feels meaningful, distinctive, and memorable.",
};
