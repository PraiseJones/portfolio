import { gsap, $, canHover, on, type Teardown } from './shared';

/** Showreel board: grows to full bleed on scroll; play button follows the cursor. Playback is added in board playback (Task 8). */
export function init(): Teardown {
  const board = $('#board');
  if (!board) return () => {};
  gsap.fromTo(board, { clipPath: 'inset(8% 10% 8% 10% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none', scrollTrigger: { trigger: '.reelB', start: 'top 85%', end: 'top 15%', scrub: true } });
  gsap.fromTo('#bart', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.reelB', start: 'top bottom', end: 'bottom top', scrub: true } });

  const offs: Teardown[] = [];
  const pb = $('#playB');
  if (pb && canHover()) {
    const bx = gsap.quickTo(pb, 'x', { duration: 0.5, ease: 'power3' });
    const by = gsap.quickTo(pb, 'y', { duration: 0.5, ease: 'power3' });
    offs.push(on(board, 'pointermove', (e: Event) => {
      const p = e as PointerEvent, r = board.getBoundingClientRect();
      bx(p.clientX - r.left - r.width / 2); by(p.clientY - r.top - r.height / 2);
    }));
    offs.push(on(board, 'pointerleave', () => { bx(0); by(0); }));
  }
  return () => offs.forEach(f => f());
}
