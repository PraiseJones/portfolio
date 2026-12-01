/**
 * Attach a stream to a <video>. Direct files are set as src. For HLS, prefer hls.js wherever
 * it is supported (some browsers, e.g. new Chrome, report partial built-in HLS that is less reliable);
 * fall back to the browser's own HLS (iPhone Safari). hls.js waits for "play" before buffering.
 */
export async function attachHls(video: HTMLVideoElement, src: string): Promise<() => void> {
  const isHls = /\.m3u8(\?|$)/.test(src);
  if (!isHls) { video.src = src; return () => {}; }
  const { default: Hls } = await import('hls.js');
  if (!Hls.isSupported()) { video.src = src; return () => {}; }
  const hls = new Hls({ capLevelToPlayerSize: true, autoStartLoad: false });
  hls.loadSource(src);
  hls.attachMedia(video);
  video.addEventListener('play', () => hls.startLoad(), { once: true });
  return () => hls.destroy();
}
