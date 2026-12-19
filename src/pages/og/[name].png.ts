import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { box, draw, png } from '../../lib/cards';
import { TAGLINE, getStories } from '../../lib/stories';
import { cover } from '../../lib/shorts';

// Keep the full illustration beside the headline, even for portrait subjects.
export const getStaticPaths = (async () => [
  { params: { name: 'home' }, props: { id: cover.id, headline: TAGLINE } },
  ...(await getStories()).map(s => ({
    params: { name: s.id },
    props: { id: s.id, headline: s.data.claim },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { id, headline } = props;
  const size = headline.length > 43 ? 56 : headline.length > 30 ? 64 : 78;
  const svg = await draw(
    box({
      width: 1200, height: 630, padding: '46px 0 46px 48px', flexDirection: 'column',
      justifyContent: 'space-between', background: '#f6f0e3', color: '#151411',
      fontFamily: 'Grotesk', fontSize: 40, fontWeight: 900,
    }, [
      box({ height: 72, flexShrink: 0 }, ''),
      box({ width: 494, fontSize: size, lineHeight: 1.03, letterSpacing: -size * 0.045 }, headline),
      box({ width: 128, height: 11, background: '#f53d13' }, ''),
    ]),
    1200, 630,
  );
  const art = await sharp(`assets/covers/${id}.png`).resize(630, 630, { fit: 'contain' }).png().toBuffer();
  const brand = await sharp('public/brand/musk-myths.webp').resize(337).png().toBuffer();
  const card = await sharp(png(svg)).composite([{ input: brand, left: 45, top: 46 }, { input: art, left: 570, top: 0 }]).png().toBuffer();
  return new Response(new Uint8Array(card), { headers: { 'Content-Type': 'image/png' } });
};
