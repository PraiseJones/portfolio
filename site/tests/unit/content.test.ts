import { it, expect } from 'vitest';
import { getProjects, getProject, getSettings } from '../../src/lib/content';

it('returns the 10 sample projects sorted by order when Sanity is not configured', async () => {
  const ps = await getProjects();
  expect(ps).toHaveLength(10);
  expect(ps.map(p => p.order)).toEqual([...ps.map(p => p.order)].sort((a, b) => a - b));
});
it('unknown slug is undefined', async () => expect(await getProject('nope')).toBeUndefined());
it('settings come from the built-in content', async () => expect((await getSettings()).name).toBe('Praise Jones'));
