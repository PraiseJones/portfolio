import { describe, it, expect } from 'vitest';
import doc from './fixtures/project.json';
import { mapProject, mapSettings } from '../../src/lib/sanity';

describe('mapProject', () => {
  const p = mapProject(doc, 3);
  it('leaves missing optional fields empty', () => {
    expect(p.client).toBeUndefined();
    expect(p.tools).toEqual([]);
    expect(p.poster).toBeUndefined();
  });
  it('maps an image cover with dimensions and lqip', () => {
    expect(p.cover).toEqual({ kind: 'image', src: 'https://cdn.sanity.io/images/p/production/abc-3000x2000.jpg', alt: 'Cover', width: 3000, height: 2000, lqip: 'data:image/jpeg;base64,xx' });
  });
  it('maps Mux gallery videos', () => {
    expect(p.gallery[0]).toEqual({ kind: 'video', playbackId: 'XYZ', alt: 'Clip', aspect: '16:9', duration: 12.5, previewFile: '480p.mp4', hasAudio: true });
  });
  it('renders story blocks to HTML and keeps list position as order', () => {
    expect(p.story).toContain('<p>Warm type.</p>');
    expect(p.order).toBe(3);
  });
});

describe('mapSettings', () => {
  it('missing booking link stays undefined and showreel maps to video', () => {
    const s = mapSettings({
      name: 'Ada', email: 'a@b.c', socials: null, about: 'Hi there', intro: 'Hi', disciplinesLine: 'x', location: 'L', availability: 'A',
      portrait: { _type: 'image', alt: 'Me', asset: { url: 'https://cdn.sanity.io/x.jpg', metadata: { dimensions: { width: 10, height: 20 } } } },
      showreel: { _type: 'mux.video', asset: { playbackId: 'R', data: { aspect_ratio: '16:9', duration: 90 } } },
    });
    expect(s.bookingUrl).toBeUndefined();
    expect(s.socials).toEqual([]);
    expect(s.showreel).toEqual({ kind: 'video', playbackId: 'R', alt: 'Showreel', aspect: '16:9', duration: 90 });
    expect(s.showreelPreview).toBeUndefined();
  });
  it('maps location fields for local search', () => {
    const s = mapSettings({ name: 'A', city: 'Warri', region: 'Delta', country: 'NG', serviceAreas: ['Warri', 'Lagos', 'Worldwide'] });
    expect(s).toMatchObject({ city: 'Warri', region: 'Delta', country: 'NG', serviceAreas: ['Warri', 'Lagos', 'Worldwide'] });
    expect(mapSettings({ name: 'A' }).serviceAreas).toEqual([]);
  });
  it('maps an optional About photo', () => {
    const img = { _type: 'image', alt: 'Outdoors', asset: { url: 'https://cdn.sanity.io/a.jpg', metadata: { dimensions: { width: 1200, height: 1500 } } } };
    expect(mapSettings({ name: 'A', aboutPhoto: img }).aboutPhoto).toEqual({ kind: 'image', src: 'https://cdn.sanity.io/a.jpg', alt: 'Outdoors', width: 1200, height: 1500 });
    expect(mapSettings({ name: 'A' }).aboutPhoto).toBeUndefined();
  });
});
