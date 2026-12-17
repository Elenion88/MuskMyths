import { getCollection } from 'astro:content';

export const SITE = 'MuskMyths';
export const TAGLINE = 'Turns out, there’s more.';
export const REPO = 'https://github.com/Elenion88/MuskMyths';

/** Donation page, such as https://ko-fi.com/name. The link stays hidden while this is empty. */
export const DONATE: string = 'https://ko-fi.com/muskmyths';
/** Where the email form posts, and what the service calls its email field. Hidden while undefined. */
export const NEWSLETTER: { action: string; field: string } | undefined = {
  action: 'https://app.kit.com/forms/10332079/subscriptions',
  field: 'email_address',
};

/** What the shop sells. Each item is made and shipped by Printify when someone orders it. Hidden while empty. */
export const MERCH: { name: string; price: string; detail: string; url: string; pictures: string[] }[] = [
  {
    name: '“Elon’s not a genius.” tee',
    price: '$24.99',
    detail: 'The myth, crossed out. Black cotton, sizes S to 3XL.',
    url: 'https://muskmyths.printify.me/product/36314677',
    pictures: ['/merch/tee-front.png', '/merch/tee-hanging.png'],
  },
];

/** Where to follow along. Shown under the email signup. */
export const SOCIAL = [
  { name: 'YouTube', url: 'https://www.youtube.com/@muskmyths' },
  { name: 'X', url: 'https://x.com/muskmyths' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@muskmyths' },
  { name: 'Instagram', url: 'https://www.instagram.com/muskmyths/' },
];
/** Where people send myths we haven't covered. */
export const SUGGEST = 'mailto:hello@muskmyths.org?subject=A%20myth%20you%20missed';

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
