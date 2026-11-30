// Generates placeholder sample images (abstract shape art) into public/sample.
// Run: node scripts/make-samples.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const out = new URL('../public/sample/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const pal = {
  northbound: ['#ff6b2c', '#ffd9a8', '#2b1a12'], pulse: ['#1c1cff', '#99ccff', '#0b0b2a'],
  'salt-and-signal': ['#3e6e7a', '#cfe3e0', '#0d1d22'], dreamstate: ['#b36bff', '#ffb3e6', '#1a0b2a'],
  'loud-weekend': ['#ff2d55', '#ffe600', '#111111'], 'field-notes': ['#2f7d4a', '#e9f2e0', '#0f1f14'],
  afterglow: ['#ff9a3c', '#ff3c7a', '#1a0a12'], 'second-skin': ['#d9d2c4', '#7d6b58', '#1d1914'],
  commute: ['#ffcc00', '#2d2d2d', '#0a0a0a'], halftone: ['#3b5bff', '#ffffff', '#0a0f2a'],
  portrait: ['#e9a06b', '#3a2a22', '#c9b8a6'],
};
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
function svg([a, b, bg], W, H, n) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${bg}"/>`;
  for (let i = 0; i < n; i++) {
    const w = W * (0.3 + rnd() * 0.55), h = H * (0.3 + rnd() * 0.6), x = W * (rnd() * 0.8 - 0.15), y = H * (rnd() * 0.8 - 0.15);
    const c = i % 2 ? b : a, rot = (rnd() - 0.5) * 60;
    s += rnd() > 0.6
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"/>`
      : `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${c}"/>`;
  }
  return Buffer.from(s + '</svg>');
}
async function write(name, colors, W, H, n) {
  const buf = svg(colors, W, H, n);
  for (const w of [480, 960, W]) {
    await sharp(buf).resize(w).webp({ quality: 72 }).toFile(`${out}${name}${w === W ? '' : '-' + w}.webp`);
  }
}
for (const [slug, c] of Object.entries(pal)) {
  sd = slug.length * 977 + 13;
  if (slug === 'portrait') { await write('portrait', c, 1200, 1500, 5); continue; }
  await write(slug, c, 1600, 1000, 5);
  for (const k of [1, 2, 3]) await write(`${slug}-${k}`, c, 1600, 1000, 3);
}
console.log('sample images written to', out);
