import type { CollectionEntry } from 'astro:content';
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';
import { ROCKET, TOWER_CATCH } from './drawings';
import { stepColor } from './stories';

type Story = CollectionEntry<'stories'>;
type Step = Story['data']['steps'][number];
type Node = { type: string; props: Record<string, unknown> } | false | 0 | '' | undefined;

const font = (weight: 500 | 900) =>
  readFile(`node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${weight}-normal.woff`);
const fonts = [
  { name: 'Grotesk', weight: 500 as const, data: await font(500) },
  { name: 'Grotesk', weight: 900 as const, data: await font(900) },
];

export const box = (style: object, children: string | Node[]) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children: Array.isArray(children) ? children.filter(Boolean) : children },
});
const image = (svg: string, width: number, height: number) => ({
  type: 'img',
  props: { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, width, height },
});

export const draw = (node: object, width: number, height?: number) =>
  satori(node as never, (height ? { width, height, fonts } : { width, fonts }) as never);
export const png = (svg: string, width?: number) =>
  new Uint8Array(new Resvg(svg, width ? { fitTo: { mode: 'width', value: width } } : {}).render().asPng());

/** The same colours as .c0 to .c-last in site.css: background, text, empty part of a chart, filled part. */
const COLORS: Record<string, [string, string, string, string]> = {
  c0: ['#ffffff', '#151515', '#d9d9d9', '#2343d6'],
  c1: ['#cddcff', '#111a3d', '#a7b5d8', '#2343d6'],
  c2: ['#93b1ff', '#111a3d', '#7993d8', '#111a3d'],
  c3: ['#2343d6', '#ffffff', '#5a72e0', '#ffffff'],
  c4: ['#15226f', '#ffffff', '#505993', '#ffffff'],
  c5: ['#4a1458', '#ffffff', '#774f82', '#ffffff'],
  c6: ['#7d1645', '#ffffff', '#9e5074', '#ffffff'],
  'c-last': ['#c4330e', '#ffffff', '#d3664a', '#ffffff'],
};

const W = 1080;
const H = 1350;
const PAD = 76;
const CARD = { width: W, height: H, boxSizing: 'border-box', padding: PAD };
const ROOM = H - PAD * 2 - 210; // what's left after the claim and the bottom line

function visual(step: Step, [, , empty, filled]: string[], k: number): Node[] {
  const tint = (svg: string) => svg.replaceAll('currentColor', filled);
  const size = step.dots && step.dots.count < 100 ? 62 : 22;
  return [
    ...(step.bars ?? []).map((b) =>
      box({ flexDirection: 'column', marginTop: 24 * k }, [
        box({ justifyContent: 'space-between', fontSize: 32 * k, fontWeight: 900, marginBottom: 8 * k }, [box({}, b.label), box({}, b.value)]),
        box({ height: 40 * k, borderRadius: 6, background: empty }, [
          box({ width: `${Math.max(b.width, 1)}%`, height: '100%', borderRadius: 6, background: filled }, []),
        ]),
      ]),
    ),
    step.dots &&
      box({ flexWrap: 'wrap', gap: size / 4, marginTop: 34 * k }, Array.from({ length: step.dots.count }, () =>
        box({ width: size * k, height: size * k, borderRadius: size, background: filled }, []))),
    step.rockets &&
      box({ flexWrap: 'wrap', gap: 24 * k, marginTop: 34 * k }, Array.from({ length: step.rockets }, () =>
        image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 70">${tint(ROCKET)}</svg>`, 52 * k, 140 * k))),
    step.picture === 'tower-catch' &&
      box({ marginTop: 30 * k }, [image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230">${tint(TOWER_CATCH)}</svg>`, 560 * k, 402 * k)]),
    step.list &&
      box({ flexDirection: 'column', marginTop: 20 * k, fontSize: 44 * k, fontWeight: 900, lineHeight: 1.45 }, step.list.map((item, i) => box({}, `${i + 1}. ${item}`))),
  ];
}

/** One fact as a picture. The words shrink until everything fits. `brief` leaves out the small text. */
async function card(story: Story, index: number, url: string, brief = false) {
  const { claim, steps, sources } = story.data;
  const step = steps[index];
  const last = index === steps.length - 1;
  const from = [...new Set(step.sources.map((id) => sources[id].name.split(':')[0]))];
  const color = COLORS[stepColor(index, steps.length)];
  // A headline that's a quote needs the text under it, or nobody knows who said it.
  const text = !brief || last || step.title.startsWith('“');

  const body = (k: number) =>
    box({ width: W - PAD * 2, flexDirection: 'column', color: color[1], fontFamily: 'Grotesk', fontWeight: 500 }, [
      box({ fontSize: 108 * k, fontWeight: 900, lineHeight: 1.01, letterSpacing: -3 * k }, step.title),
      text && box({ fontSize: 40 * k, lineHeight: 1.36, marginTop: 30 * k }, step.text),
      step.quote ? box({ fontSize: 50 * k, fontWeight: 900, lineHeight: 1.2, marginTop: 30 * k }, step.quote) : undefined,
      ...visual(step, color, k),
      step.note ? box({ fontSize: 28 * k, marginTop: 24 * k }, step.note) : undefined,
    ]);
  let k = 1;
  while (Number((await draw(body(k), W - PAD * 2)).match(/height="([\d.]+)"/)![1]) > ROOM) k -= 0.04;

  return draw(
    box({ ...CARD, flexDirection: 'column', justifyContent: 'space-between', background: color[0], color: color[1], fontFamily: 'Grotesk', fontWeight: 500 }, [
      box({ fontSize: 40, lineHeight: 1.25 }, `Myth: ${claim}`),
      body(k),
      box({ justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 30 }, [
        box({ fontWeight: 900, fontSize: 36, flexShrink: 0 }, url),
        box({ fontSize: 24, marginLeft: 40 }, `Source: ${from.join(', ')}`),
      ]),
    ]),
    W,
    H,
  );
}

const address = (story: Story, site: URL | undefined) => `${site?.host ?? 'localhost'}/${story.id}`;

export const factPng = async (story: Story, index: number, site?: URL) => png(await card(story, index, address(story, site)));

/** The whole story as a looping GIF: the claim, then every fact. */
export async function storyGif(story: Story, site?: URL) {
  const { claim, steps } = story.data;
  const url = address(story, site);
  const opening = await draw(
    box({ ...CARD, flexDirection: 'column', justifyContent: 'space-between', background: '#151515', color: '#ffffff', fontFamily: 'Grotesk', fontWeight: 500 }, [
      box({ fontSize: 40 }, 'Things people say about Elon'),
      box({ fontSize: claim.length > 34 ? 132 : 158, fontWeight: 900, lineHeight: 1, letterSpacing: -4 }, claim),
      box({ fontWeight: 900, fontSize: 36 }, url),
    ]), W, H);
  const frames = [opening, ...(await Promise.all(steps.map((_, i) => card(story, i, url, true))))];
  const words = [claim, ...steps.map((s, i) => [s.title, s.quote, (i === steps.length - 1 || s.title.startsWith('“')) && s.text, ...(s.bars ?? []).map((b) => b.label), ...(s.list ?? [])].filter(Boolean).join(' '))];
  const delay = words.map((w, i) => Math.round(1200 + w.split(/\s+/).length * 230 + (i === words.length - 1 ? 1500 : 0)));
  const gif = await sharp(frames.map((svg) => Buffer.from(png(svg, 720))), { join: { animated: true } }).gif({ delay, loop: 0, dither: 0, colours: 48, effort: 8 }).toBuffer();
  return new Uint8Array(gif);
}
