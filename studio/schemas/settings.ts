import { defineField, defineType } from 'sanity';

const alt = defineField({ name: 'alt', title: 'Description (for accessibility)', type: 'string' });

export const settings = defineType({
  name: 'settings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Your name', type: 'string', validation: r => r.required() }),
    defineField({ name: 'intro', title: 'Intro line', type: 'text', rows: 2 }),
    defineField({ name: 'disciplinesLine', title: 'Disciplines line', type: 'string' }),
    defineField({ name: 'location', title: 'Location line (shown on the home page)', type: 'string' }),
    defineField({ name: 'city', title: 'City (for local Google search)', type: 'string', description: 'e.g. Warri' }),
    defineField({ name: 'region', title: 'State / region', type: 'string', description: 'e.g. Delta' }),
    defineField({ name: 'country', title: 'Country code', type: 'string', description: 'Two letters, e.g. NG', validation: r => r.length(2).uppercase() }),
    defineField({ name: 'serviceAreas', title: 'Areas you serve', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' }, description: 'e.g. Warri, Lagos, Worldwide' }),
    defineField({ name: 'availability', type: 'string' }),
    defineField({ name: 'email', type: 'string', validation: r => r.required().email() }),
    defineField({ name: 'bookingUrl', title: 'Booking link (e.g. Calendly)', type: 'url' }),
    defineField({ name: 'socials', type: 'array', of: [{ type: 'object', fields: [{ name: 'label', type: 'string' }, { name: 'url', type: 'url' }] }] }),
    defineField({ name: 'portrait', title: 'Portrait (small card in the name banner)', type: 'image', options: { hotspot: true }, fields: [alt] }),
    defineField({ name: 'aboutPhoto', title: 'About photo (large, next to the About text)', type: 'image', options: { hotspot: true }, fields: [alt] }),
    defineField({ name: 'about', title: 'About text', type: 'text', rows: 5 }),
    defineField({ name: 'showreel', title: 'Showreel (full video with sound)', type: 'mux.video' }),
    defineField({ name: 'showreelPreview', title: 'Showreel preview loop (short, silent)', type: 'mux.video' }),
    defineField({ name: 'markSvg', title: 'Logo / mark (SVG code)', type: 'text', rows: 4, description: 'Optional. Paste SVG markup; otherwise the flower mark is used.' }),
  ],
});
