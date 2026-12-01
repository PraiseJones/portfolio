import { describe, it, expect, vi } from 'vitest';

const hlsLoaded = vi.fn();
const created: { config: Record<string, unknown>; startLoad: ReturnType<typeof vi.fn> }[] = [];
vi.mock('hls.js', () => { hlsLoaded(); return { default: class {
  static isSupported() { return true; }
  config: Record<string, unknown>; startLoad = vi.fn();
  constructor(c: Record<string, unknown>) { this.config = c; created.push(this); }
  loadSource() {} attachMedia() {} destroy() {} } }; });

import { attachHls } from '../../src/lib/player';

const fakeVideo = (canPlay: string) => {
  const ls: Record<string, () => void> = {};
  return { src: '', canPlayType: () => canPlay, addEventListener: (t: string, f: () => void) => { ls[t] = f; }, removeEventListener() {}, fire: (t: string) => ls[t]?.() } as unknown as HTMLVideoElement & { fire(t: string): void };
};

describe('attachHls', () => {
  it('uses native HLS when the browser supports it and never loads hls.js', async () => {
    const v = fakeVideo('maybe');
    await attachHls(v, 'https://stream.mux.com/x.m3u8');
    expect(v.src).toBe('https://stream.mux.com/x.m3u8');
    expect(hlsLoaded).not.toHaveBeenCalled();
  });
  it('plays direct video files without hls.js', async () => {
    const v = fakeVideo('');
    await attachHls(v, '/sample/reel.webm');
    expect(v.src).toBe('/sample/reel.webm');
    expect(hlsLoaded).not.toHaveBeenCalled();
  });
  it('falls back to hls.js for .m3u8 without native support', async () => {
    const v = fakeVideo('');
    const off = await attachHls(v, 'https://stream.mux.com/x.m3u8');
    expect(hlsLoaded).toHaveBeenCalled();
    expect(typeof off).toBe('function');
  });
  it('hls.js waits for play before loading segments', async () => {
    const v = fakeVideo('');
    await attachHls(v, 'https://stream.mux.com/y.m3u8');
    const h = created.at(-1)!;
    expect(h.config.autoStartLoad).toBe(false);
    expect(h.startLoad).not.toHaveBeenCalled();
    v.fire('play');
    expect(h.startLoad).toHaveBeenCalled();
  });
});
