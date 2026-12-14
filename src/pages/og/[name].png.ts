import type { APIRoute, GetStaticPaths } from 'astro';
import { box, draw, png } from '../../lib/cards';
import { SITE, TAGLINE, getStories, panel } from '../../lib/stories';

// The picture that shows up when someone texts a link.
export const getStaticPaths = (async () => [
  { params: { name: 'home' }, props: { top: '', headline: SITE, color: panel(1) } },
  ...(await getStories()).map((s, i) => ({
    params: { name: s.id },
    props: { top: 'Things people say about Elon', headline: s.data.claim, color: panel(i) },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { top, headline, color } = props;
  const size = headline.length > 48 ? 84 : headline.length > 30 ? 104 : 128;
  const svg = await draw(
    box({
      width: 1200, height: 630, boxSizing: 'border-box', padding: '56px 72px', flexDirection: 'column',
      justifyContent: 'space-between', background: color.bg, color: color.fg, fontFamily: 'Grotesk', fontSize: 38, fontWeight: 500,
    }, [
      box({}, top),
      box({ fontSize: size, fontWeight: 900, lineHeight: 1, letterSpacing: -size * 0.03, width: 1020 }, headline),
      box({ flexShrink: 0 }, headline === SITE ? TAGLINE : SITE),
    ]),
    1200,
    630,
  );
  return new Response(png(svg), { headers: { 'Content-Type': 'image/png' } });
};
