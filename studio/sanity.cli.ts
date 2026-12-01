import { defineCliConfig } from 'sanity/cli';
export default defineCliConfig({
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me', dataset: process.env.SANITY_STUDIO_DATASET || 'production' },
  project: { basePath: '/studio' }, // the Studio is served by the main site at /studio
});
