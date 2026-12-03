/**
 * First-visit bloom loader: petals bloom (CSS), then the mark flies into the menu logo's
 * measured spot, the page's own entrance starts, and the loader fades away.
 */
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, Math.max(0, ms)));
const PETALS_MS = 900;   // bloom duration (12 petals) before flying
const FLY_MS = 750;
const FADE_MS = 450;

export function introActive(): boolean {
  return document.documentElement.classList.contains('ld-on');
}

/** Runs the loader; `onLand` fires as the mark lands (start page motion there). Resolves when fully gone. */
export async function playIntro(onLand: () => void): Promise<void> {
  const html = document.documentElement;
  const el = document.getElementById('intro');
  const logo = document.querySelector<HTMLElement>('.nav .logo .mark, .nav .logo');
  if (!introActive() || !el) { onLand(); return; }
  const started = Number(html.dataset.introStart) || Date.now();
  await wait(PETALS_MS - (Date.now() - started));
  const fly = el.querySelector<HTMLElement>('.fly')!;
  if (logo) {
    const r = logo.getBoundingClientRect(), f = fly.getBoundingClientRect();
    el.style.setProperty('--lx', `${r.left + r.width / 2}px`);
    el.style.setProperty('--ly', `${r.top + r.height / 2}px`);
    el.style.setProperty('--ls', String(Math.max(r.width, r.height) / f.width));
  }
  html.classList.add('ld-fly');
  await wait(FLY_MS);
  onLand();
  html.classList.add('ld-out');
  await wait(FADE_MS);
  html.classList.remove('ld-on', 'ld-fly', 'ld-out');
  html.removeAttribute('data-intro-start');
}
