/** Attach a stream to a <video>: direct files and native-HLS browsers set src; others lazy-load hls.js. Returns a teardown. */
export async function attachHls(video: HTMLVideoElement, src: string): Promise<() => void> {
  const isHls = /\.m3u8(\?|$)/.test(src);
  if (!isHls || video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = src;
    return () => {};
  }
  const { default: Hls } = await import('hls.js');
  if (!Hls.isSupported()) { video.src = src; return () => {}; }
  const hls = new Hls({ capLevelToPlayerSize: true, autoStartLoad: false });
  hls.loadSource(src);
  hls.attachMedia(video);
  video.addEventListener('play', () => hls.startLoad(), { once: true });
  return () => hls.destroy();
}
