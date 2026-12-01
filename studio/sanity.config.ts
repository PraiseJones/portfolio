import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { muxInput } from 'sanity-plugin-mux-input';
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import { schemaTypes } from './schemas';

export default defineConfig({
  name: 'portfolio',
  title: 'Portfolio',
  basePath: '/studio', // served by the main site at /studio
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({
      structure: (S, context) =>
        S.list().title('Content').items([
          S.listItem().title('Site settings').id('settings').child(S.document().schemaType('settings').documentId('settings')),
          orderableDocumentListDeskItem({ type: 'project', title: 'Projects (drag to reorder)', S, context }),
        ]),
    }),
    // 480p MP4 for quick, silent hover previews; 'highest' as a fallback. Full playback streams via HLS.
    muxInput({ static_renditions: ['480p', 'highest'], max_resolution_tier: '1080p' }),
  ],
  schema: {
    types: schemaTypes,
    templates: prev => prev.filter(t => t.schemaType !== 'settings'),
  },
});
