import { attachHls } from '../lib/player';
import { formatTimecode } from '../lib/util';
import { $, $$, on, type Teardown } from './shared';

/** Showreel board playback and lazy inline project videos. Runs regardless of reduced-motion (user-initiated). */
export function init(): Teardown {
  const offs: Teardown[] = [];
  const board = $('#board');
  const src = board?.dataset.hls;
  if (board && src) {
    const btn = $('#playB')!, rtc = $('#rtc')!, bar = $('#rbar')!;
    const total = rtc.textContent?.split('/')[1]?.trim() ?? '';
    let video: HTMLVideoElement | undefined;
    let detach: (() => void) | undefined;
    const setState = (playing: boolean) => {
      btn.textContent = playing ? 'Pause' : 'Play reel';
      board.setAttribute('aria-label', playing ? 'Pause showreel' : 'Play showreel');
      board.classList.toggle('playing', playing);
    };
    const toggle = async () => {
      if (!video) {
        video = document.createElement('video');
        video.playsInline = true;
        video.controls = true;
        video.setAttribute('data-playing', '');
        video.poster = board.dataset.poster ?? '';
        Object.assign(video.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
        $('#bart video')?.pause();
        $('#bart')!.append(video);
        video.addEventListener('timeupdate', () => {
          rtc.textContent = `${formatTimecode(video!.currentTime)} / ${total || formatTimecode(video!.duration || 0)}`;
          bar.style.width = `${(video!.currentTime / (video!.duration || 1)) * 100}%`;
        });
        video.addEventListener('ended', () => setState(false));
        video.addEventListener('pause', () => setState(false));
        video.addEventListener('play', () => setState(true));
        detach = await attachHls(video, src);
      }
      const playing = !video.paused && !video.ended;
      setState(!playing);
      if (playing) video.pause(); else video.play().catch(() => {});
    };
    const fromVideo = (e: Event) => (e.target as Element).closest?.('video[data-playing]');
    offs.push(on(board, 'click', (e: Event) => { if (!fromVideo(e)) void toggle(); }));
    offs.push(on(board, 'keydown', (e: Event) => {
      if (fromVideo(e)) return;
      const k = (e as KeyboardEvent).key;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); void toggle(); }
    }));
    offs.push(() => { video?.pause(); detach?.(); });
  }

  // Sound toggle on a project's cover video (user-initiated, so it also works under reduced motion).
  const snd = $('#snd');
  const cover = $<HTMLVideoElement>('#pa video');
  if (snd && cover) {
    offs.push(on(snd, 'click', () => {
      if (!cover.src && cover.dataset.src) cover.src = cover.dataset.src;
      const turnOn = cover.dataset.sound !== 'on';
      cover.dataset.sound = turnOn ? 'on' : 'off';
      cover.muted = !turnOn;
      if (turnOn) { if (!snd.dataset.used) cover.currentTime = 0; snd.dataset.used = '1'; cover.play().catch(() => {}); }
      snd.setAttribute('aria-pressed', String(turnOn));
      snd.textContent = turnOn ? 'Sound off' : 'Sound on';
    }));
  }

  // Project page / gallery videos with controls: attach the stream when they come near the viewport.
  const inline = $$<HTMLVideoElement>('video[data-hls]');
  const detaches: (() => void)[] = [];
  const io = new IntersectionObserver(async entries => {
    for (const e of entries) if (e.isIntersecting) {
      io.unobserve(e.target);
      const v = e.target as HTMLVideoElement;
      detaches.push(await attachHls(v, v.dataset.hls!));
    }
  }, { rootMargin: '300px' });
  inline.forEach(v => io.observe(v));
  offs.push(() => { io.disconnect(); detaches.forEach(d => d()); });

  return () => offs.forEach(f => f());
}
