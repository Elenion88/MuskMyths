import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { SITE, TAGLINE, getStories, panel } from '../../lib/stories';

// The picture that shows up when someone texts a link.
export const getStaticPaths = (async () => [
  { params: { name: 'home' }, props: { top: '', headline: SITE, color: panel(1) } },
  ...(await getStories()).map((s, i) => ({
    params: { name: s.id },
    props: { top: 'Things people say about Elon', headline: s.data.claim, color: panel(i) },
  })),
]) satisfies GetStaticPaths;

const font = (weight: 500 | 900) =>
  readFile(`node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${weight}-normal.woff`);
const fonts = [
  { name: 'Grotesk', weight: 500 as const, data: await font(500) },
  { name: 'Grotesk', weight: 900 as const, data: await font(900) },
];
const text = (children: string, style: object) => ({ type: 'div', props: { children, style } });

export const GET: APIRoute = async ({ props }) => {
  const { top, headline, color } = props;
  const size = headline.length > 48 ? 84 : headline.length > 30 ? 104 : 128;
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: 1200, height: 630, boxSizing: 'border-box', padding: '56px 72px', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', background: color.bg, color: color.fg, fontFamily: 'Grotesk',
        },
        children: [
          text(top, { fontSize: 38, fontWeight: 500 }),
          text(headline, { fontSize: size, fontWeight: 900, lineHeight: 1, letterSpacing: -size * 0.03, width: 1020 }),
          text(headline === SITE ? TAGLINE : SITE, { fontSize: 38, fontWeight: 500, flexShrink: 0 }),
        ],
      },
    } as never,
    { width: 1200, height: 630, fonts },
  );
  return new Response(new Uint8Array(new Resvg(svg).render().asPng()), { headers: { 'Content-Type': 'image/png' } });
};
