import { gsap, $, $$, resolveColor, type Teardown } from './shared';

/** Scroll-driven type: WORKS scale, about words fill, portrait open, discipline rows, LET'S TALK rise, page titles. */
export function init(): Teardown {
  const mute = resolveColor('--mute');
  const ink = resolveColor('--ink');

  const wh = $('#wh');
  if (wh) gsap.fromTo(wh, { scale: 0.55 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: wh.parentElement, start: 'top bottom', end: 'bottom 60%', scrub: true } });

  const words = $$('#rv .w');
  if (words.length) gsap.fromTo(words, { color: mute }, { color: ink, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '#rv', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  const ap = $('#ap');
  if (ap) gsap.fromTo(ap, { clipPath: 'inset(15% 15% 15% 15%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: ap, start: 'top bottom', end: 'center center', scrub: true } });

  for (const li of $$('.rl')) gsap.fromTo(li, { color: mute, x: -30 }, { color: ink, x: 0, ease: 'none', scrollTrigger: { trigger: li, start: 'top 85%', end: 'top 55%', scrub: true } });

  const chars = $$('#lt .c');
  if (chars.length) gsap.from(chars, { yPercent: 110, rotate: 8, opacity: 0, stagger: 0.04, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#talk', start: 'top 60%' } });

  // Page titles on Work and project pages.
  const wt = $('#wt');
  if (wt) { gsap.from(wt, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.2 }); gsap.from('.wph p', { y: 20, opacity: 0, duration: 0.9, delay: 0.45 }); }
  const ptl = $('#ptl');
  if (ptl) {
    gsap.from(ptl, { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', delay: 0.25 });
    gsap.fromTo('#pa .media', { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'expo.out' });
    gsap.from('.pinfo > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.4, ease: 'power3.out' });
    for (const f of $$('.gallery figure')) gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 90%' } });
  }
  return () => {};
}
