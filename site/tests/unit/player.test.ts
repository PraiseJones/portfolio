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
  it("prefers hls.js over a browser's built-in HLS when hls.js is supported (e.g. new Chrome)", async () => {
    const v = fakeVideo('maybe');
    const n = created.length;
    await attachHls(v, 'https://stream.mux.com/x.m3u8');
    expect(created.length).toBe(n + 1);
    expect(v.src).toBe('');
  });
  it('plays direct video files without hls.js', async () => {
    hlsLoaded.mockClear();
    const v = fakeVideo('');
    await attachHls(v, '/sample/reel.webm');
    expect(v.src).toBe('/sample/reel.webm');
    expect(hlsLoaded).not.toHaveBeenCalled();
  });
  it('uses hls.js for .m3u8 without native support', async () => {
    const v = fakeVideo('');
    const n = created.length;
    const off = await attachHls(v, 'https://stream.mux.com/x.m3u8');
    expect(created.length).toBe(n + 1);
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
