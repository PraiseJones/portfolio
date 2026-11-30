import type { Project, Settings } from './types';
import * as sample from './sample';

const sanityConfigured = () => !!import.meta.env?.SANITY_PROJECT_ID;

export async function getSettings(): Promise<Settings> {
  if (sanityConfigured()) return (await import('./sanity')).fetchSettings();
  return sample.settings;
}

export async function getProjects(): Promise<Project[]> {
  const list = sanityConfigured() ? await (await import('./sanity')).fetchProjects() : sample.projects;
  return [...list].sort((a, b) => a.order - b.order);
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find(p => p.slug === slug);
}
