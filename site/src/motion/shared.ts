import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export type Teardown = () => void;
export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
export const canHover = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resolve a CSS custom property (which may use light-dark()) to an rgb() string GSAP can tween. */
export function resolveColor(cssVar: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${cssVar})`;
  probe.style.display = 'none';
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

/** Add an event listener and get back its remover. */
export function on<K extends keyof WindowEventMap>(t: Window, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions): Teardown;
export function on(t: EventTarget, type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions): Teardown;
export function on(t: EventTarget, type: string, fn: (e: never) => void, opts?: AddEventListenerOptions): Teardown {
  t.addEventListener(type, fn as EventListener, opts);
  return () => t.removeEventListener(type, fn as EventListener, opts);
}
