import { describe, it, expect } from 'vitest';
import { pickPreviewFile, videoUrls } from '../../src/lib/util';

describe('pickPreviewFile', () => {
  it('prefers a small MP4 for hover previews', () => {
    expect(pickPreviewFile(['highest.mp4', '480p.mp4'])).toBe('480p.mp4');
    expect(pickPreviewFile(['highest.mp4', '360p.mp4', '720p.mp4'])).toBe('360p.mp4');
  });
  it('falls back to whatever MP4 exists', () => {
    expect(pickPreviewFile(['highest.mp4'])).toBe('highest.mp4');
    expect(pickPreviewFile(['low.mp4', 'high.mp4'])).toBe('low.mp4');
  });
  it('returns undefined when Mux made no MP4', () => {
    expect(pickPreviewFile([])).toBeUndefined();
    expect(pickPreviewFile(undefined)).toBeUndefined();
  });
});

describe('videoUrls preview', () => {
  it('uses the rendition Mux actually created', () => {
    expect(videoUrls({ kind: 'video', playbackId: 'abc', alt: '', aspect: '16:9', previewFile: 'highest.mp4' }).preview)
      .toBe('https://stream.mux.com/abc/highest.mp4');
  });
  it('has no preview when there is no MP4', () => {
    expect(videoUrls({ kind: 'video', playbackId: 'abc', alt: '', aspect: '16:9' }).preview).toBeUndefined();
  });
});
