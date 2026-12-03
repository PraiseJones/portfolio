import { gsap, ScrollTrigger, reducedMotion, type Teardown } from './shared';
import { initFilter } from './filter';
import * as lenis from './lenis';
import * as marquee from './marquee';
import * as reveal from './reveal';
import * as tiles from './tiles';
import * as board from './board';
import * as cursor from './cursor';
import * as playback from './playback';
import { register as registerWipe } from './wipe';
import { registerAnalytics } from './analytics';
import { introActive, playIntro } from './intro';

declare global { interface Window { __motion?: { triggers(): number; loads: number } } }

let teardowns: Teardown[] = [];
let ctx: gsap.Context | undefined;
window.__motion = { triggers: () => ScrollTrigger.getAll().length, loads: 0 };

function start() {
  teardowns.push(initFilter(), playback.init());
  // On a first visit the bloom loader plays first; page motion begins as the mark lands on the logo.
  if (introActive()) { void playIntro(startMotion); return; }
  startMotion();
}

function startMotion() {
  if (!reducedMotion()) {
    ctx = gsap.context(() => {
      for (const m of [lenis, marquee, reveal, tiles, board, cursor]) teardowns.push(m.init());
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }
  window.__motion!.loads++;
}

function stop() {
  teardowns.forEach(f => f());
  teardowns = [];
  ctx?.revert();
  ctx = undefined;
  ScrollTrigger.getAll().forEach(t => t.kill());
}

registerWipe();
registerAnalytics();
document.addEventListener('astro:page-load', start);
document.addEventListener('astro:before-swap', stop);
