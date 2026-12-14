import { getCollection } from 'astro:content';

export const SITE = 'MuskMyths';
export const TAGLINE = 'Where they come to die.';
export const REPO = 'https://github.com/Elenion88/muskmyths';

export const getStories = async () =>
  (await getCollection('stories')).sort((a, b) => a.data.order - b.data.order);

/** Background for each step. The last step of a story always gets the hottest colour. */
const RAMP = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
export const stepColor = (i: number, total: number) =>
  i === total - 1 ? 'c-last' : RAMP[Math.min(i, RAMP.length - 1)];

/** Colours on the home page list and the link preview pictures. */
export const PANELS = [
  { name: 'c1', bg: '#cddcff', fg: '#111a3d' },
  { name: 'c3', bg: '#2343d6', fg: '#ffffff' },
  { name: 'c-last', bg: '#c4330e', fg: '#ffffff' },
];
export const panel = (index: number) => PANELS[index % PANELS.length];
