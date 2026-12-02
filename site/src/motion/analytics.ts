import { inject, pageview } from '@vercel/analytics';

/**
 * Vercel Web Analytics, started from the site's own bundle (the Astro component inlines a script,
 * which the Content-Security-Policy blocks). Counts one page view per page, including client-side navigations.
 */
export function registerAnalytics(): void {
  inject({ framework: 'astro', disableAutoTrack: true });
  document.addEventListener('astro:page-load', () => pageview({ path: location.pathname, route: location.pathname }));
}
