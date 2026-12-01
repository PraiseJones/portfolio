import { gsap, ScrollTrigger, $, $$, canHover, on, type Teardown } from './shared';

/** Hero: name marquee that speeds up with scrolling and pauses under the mouse; spinning marks; intro rise. */
export function init(): Teardown {
  const tr = $('#htr');
  if (!tr) return () => {};
  const loop = gsap.to(tr, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  // A repeating tween played in reverse stops at time 0; start far from it so scrolling up never freezes the loop.
  loop.totalTime(loop.duration() * 1000);
  gsap.from(tr, { yPercent: 100, opacity: 0, duration: 1.4, ease: 'expo.out' });
  gsap.from($$('.hero .intro p, .hero .meta > span'), { y: 20, opacity: 0, duration: 0.9, stagger: 0.06, delay: 0.5, ease: 'power3.out' });
  gsap.to($$('#htr .spin'), { rotation: 360, duration: 8, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });

  // Scrolling (either way) briefly speeds the banner up; it always moves forward.
  let hovered = false;
  ScrollTrigger.create({
    trigger: document.body,
    start: 0,
    end: 'max',
    onUpdate: self => {
      if (hovered) return;
      const v = Math.abs(self.getVelocity());
      gsap.to(loop, {
        timeScale: 1 + Math.min(v / 250, 6),
        duration: 0.25,
        overwrite: true,
        onComplete: () => { if (!hovered) gsap.to(loop, { timeScale: 1, duration: 1 }); },
      });
    },
  });

  // Mouse over the banner eases it to a stop (pointer devices only); leaving glides it back.
  const offs: Teardown[] = [];
  const mq = tr.closest('.mq');
  if (mq && canHover()) {
    offs.push(on(mq, 'mouseenter', () => { hovered = true; gsap.to(loop, { timeScale: 0, duration: 0.6, ease: 'power2.out', overwrite: true }); }));
    offs.push(on(mq, 'mouseleave', () => { hovered = false; gsap.to(loop, { timeScale: 1, duration: 0.8, ease: 'power2.in', overwrite: true }); }));
  }
  return () => offs.forEach(f => f());
}
