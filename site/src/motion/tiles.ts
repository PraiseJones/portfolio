import { gsap, ScrollTrigger, $$, on, type Teardown } from './shared';

/** Home tiles and Work rows: wipe-in, parallax, and silent preview videos that play while on screen. */
export function init(): Teardown {
  const offs: Teardown[] = [];

  $$('#grid .tile').forEach((t, i) => {
    gsap.fromTo(t, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: t, start: 'top 92%' } });
    const art = t.querySelector('.art');
    if (art) gsap.fromTo(art, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: t, scrub: true } });
  });

  for (const r of $$('#plist .prow')) {
    gsap.fromTo(r.querySelector('.pm'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%' } });
    gsap.from(r.querySelectorAll('.pi > *'), { y: 30, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 75%' } });
    const art = r.querySelector('.art');
    if (art) gsap.fromTo(art, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: r, scrub: true } });
  }
  // Re-measure after filtering hides/shows rows.
  offs.push(on(document, 'filter:change', () => ScrollTrigger.refresh()));

  // Preview videos (silent loops): attach the source when near the viewport, play while at least half on screen.
  const videos = $$<HTMLVideoElement>('video[data-src]');
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && !v.src) v.src = v.dataset.src!;
      const onScreen = e.intersectionRatio >= 0.5 && !v.closest('.board.playing');
      // Keep previews silent unless the visitor turned sound on for this video.
      if (onScreen) { if (v.dataset.sound !== 'on') v.muted = true; v.play().catch(() => {}); } else v.pause();
    }
  }, { rootMargin: '200px', threshold: [0, 0.5] });
  videos.forEach(v => io.observe(v));
  offs.push(() => io.disconnect());
  return () => offs.forEach(f => f());
}
