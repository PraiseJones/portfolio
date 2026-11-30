import { defineArrayMember, defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';

const DISCIPLINES = ['Brand', 'Visual', 'Motion', 'Video', 'AI', 'Stills'];
const alt = defineField({ name: 'alt', title: 'Description (for accessibility)', type: 'string' });

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    defineField({ name: 'title', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Link name', type: 'slug', options: { source: 'title', maxLength: 80 }, validation: r => r.required() }),
    defineField({ name: 'disciplines', type: 'array', of: [{ type: 'string' }], options: { list: DISCIPLINES, layout: 'grid' }, description: 'The first one is the main discipline.', validation: r => r.required().min(1) }),
    defineField({ name: 'client', type: 'string' }),
    defineField({ name: 'role', title: 'Your role', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({ name: 'tools', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({ name: 'year', type: 'number', validation: r => r.min(2000).max(2100).integer() }),
    defineField({ name: 'summary', title: 'Short summary', type: 'text', rows: 2, description: 'One or two sentences shown on the Work page.', validation: r => r.max(200) }),
    defineField({ name: 'story', title: 'The story', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'cover', title: 'Cover (video or image)', type: 'array', validation: r => r.required().length(1),
      description: 'Upload one video (plays on hover) or one image.',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [alt] }), defineArrayMember({ type: 'mux.video', fields: [alt] })],
    }),
    defineField({ name: 'poster', title: 'Poster image (shown before a cover video plays)', type: 'image', options: { hotspot: true }, fields: [alt] }),
    defineField({
      name: 'gallery', type: 'array',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [alt] }), defineArrayMember({ type: 'mux.video', fields: [alt] })],
      options: { layout: 'grid' },
    }),
    defineField({ name: 'featured', title: 'Show on home page', type: 'boolean', initialValue: false, description: 'The first 8 featured projects appear on the home page.' }),
    orderRankField({ type: 'project' }),
  ],
  preview: { select: { title: 'title', subtitle: 'client', media: 'poster' } },
});
