import type { Project, Settings } from './types';
import * as sample from './sample';

const sanityConfigured = () => !!import.meta.env?.SANITY_PROJECT_ID;

// Fetched once per build and shared by every page and component, so all pages see the same snapshot.
let settingsP: Promise<Settings> | undefined;
let projectsP: Promise<Project[]> | undefined;

export function getSettings(): Promise<Settings> {
  return (settingsP ??= sanityConfigured() ? import('./sanity').then(m => m.fetchSettings()) : Promise.resolve(sample.settings));
}

export function getProjects(): Promise<Project[]> {
  return (projectsP ??= (sanityConfigured() ? import('./sanity').then(m => m.fetchProjects()) : Promise.resolve(sample.projects))
    .then(list => [...list].sort((a, b) => a.order - b.order)));
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find(p => p.slug === slug);
}
