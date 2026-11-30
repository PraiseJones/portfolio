import { gsap, ScrollTrigger, $$, canHover, on, type Teardown } from './shared';

/** Home tiles and Work rows: wipe-in, parallax, and preview video that loads near view and plays on hover (or in view on touch). */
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

  // Preview videos: attach the source when near the viewport, then play on hover / while visible.
  const videos = $$<HTMLVideoElement>('video[data-src]');
  const hover = canHover();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && !v.src) v.src = v.dataset.src!;
      if (!hover || v.closest('#bart')) e.intersectionRatio >= 0.5 && !v.closest('.board.playing') ? v.play().catch(() => {}) : v.pause();
    }
  }, { rootMargin: '200px', threshold: [0, 0.5] });
  for (const v of videos) {
    io.observe(v);
    if (hover && !v.closest('#bart')) {
      const host = v.closest('.tile, .prow, figure') ?? v;
      offs.push(on(host, 'mouseenter', () => { if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}); }));
      offs.push(on(host, 'mouseleave', () => v.pause()));
    }
  }
  offs.push(() => io.disconnect());
  return () => offs.forEach(f => f());
}
