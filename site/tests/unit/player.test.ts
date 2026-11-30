import { describe, it, expect, vi } from 'vitest';

const hlsLoaded = vi.fn();
vi.mock('hls.js', () => { hlsLoaded(); return { default: class { static isSupported() { return true; } loadSource() {} attachMedia() {} destroy() {} } }; });

import { attachHls } from '../../src/lib/player';

const fakeVideo = (canPlay: string) => ({ src: '', canPlayType: () => canPlay }) as unknown as HTMLVideoElement;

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
});
