export type Teardown = () => void;

/** Discipline filter on the Work page: toggles rows, updates count, aria-pressed and ?d= in the URL. */
export function initFilter(root: Document | HTMLElement = document): Teardown {
  const chips = root.querySelector<HTMLElement>('#chips');
  const rows = [...root.querySelectorAll<HTMLElement>('#plist .prow')];
  const cnt = root.querySelector<HTMLElement>('#cnt');
  if (!chips || !cnt) return () => {};
  const total = rows.length;

  const apply = (d: string, push: boolean) => {
    const valid = chips.querySelector(`button[data-d="${CSS.escape(d)}"]`) ? d : 'All';
    let shown = 0;
    for (const r of rows) {
      const on = valid === 'All' || (r.dataset.d ?? '').split(' ').includes(valid);
      r.hidden = !on;
      if (on) shown++;
    }
    chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === valid)));
    cnt.textContent = `Showing ${shown} of ${total}`;
    if (push) {
      const u = new URL(location.href);
      if (valid === 'All') u.searchParams.delete('d'); else u.searchParams.set('d', valid);
      history.replaceState(history.state, '', u);
    }
    root.dispatchEvent?.(new CustomEvent('filter:change', { detail: { d: valid } }));
  };

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-d]');
    if (b) apply(b.dataset.d!, true);
  };
  chips.addEventListener('click', onClick);
  const initial = new URL(location.href).searchParams.get('d');
  if (initial) apply(initial, false);
  return () => chips.removeEventListener('click', onClick);
}
