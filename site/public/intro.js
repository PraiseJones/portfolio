/* First-visit bloom loader gate. Runs before first paint; only flags the page, the animation lives in CSS + /motion/intro.ts. */
(function () {
  try {
    if (sessionStorage.getItem('pj-intro')) return;
    if (!matchMedia('(min-width: 768px)').matches) return; // laptop & iPad only
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sessionStorage.setItem('pj-intro', '1');
    var d = document.documentElement;
    d.classList.add('ld-on');
    d.setAttribute('data-intro-start', String(Date.now()));
  } catch (e) { /* storage blocked: skip the loader */ }
})();
