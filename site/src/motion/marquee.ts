import { gsap, ScrollTrigger, $, $$, type Teardown } from './shared';

/** Hero: name marquee whose speed and direction follow scroll velocity; spinning marks; intro rise. */
export function init(): Teardown {
  const tr = $('#htr');
  if (!tr) return () => {};
  const loop = gsap.to(tr, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  // A repeating tween played in reverse stops at time 0; start far from it so scrolling up never freezes the loop.
  loop.totalTime(loop.duration() * 1000);
  gsap.from(tr, { yPercent: 100, opacity: 0, duration: 1.4, ease: 'expo.out' });
  gsap.from($$('.hero .intro p, .hero .meta > span'), { y: 20, opacity: 0, duration: 0.9, stagger: 0.06, delay: 0.5, ease: 'power3.out' });
  gsap.to($$('#htr .spin'), { rotation: 360, duration: 8, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });

  let dir = 1;
  ScrollTrigger.create({
    trigger: document.body,
    start: 0,
    end: 'max',
    onUpdate: self => {
      const v = self.getVelocity();
      if (Math.abs(v) > 20) dir = v > 0 ? 1 : -1;
      gsap.to(loop, {
        timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 6)),
        duration: 0.25,
        overwrite: true,
        onComplete: () => { gsap.to(loop, { timeScale: dir, duration: 1 }); },
      });
    },
  });
  return () => {};
}
