import type { APIRoute, GetStaticPaths } from 'astro';
import { factPng } from '../../../lib/cards';
import { getStories } from '../../../lib/stories';

// One picture per fact, numbered from 1.
export const getStaticPaths = (async () =>
  (await getStories()).flatMap((story) =>
    story.data.steps.map((_, index) => ({ params: { story: story.id, step: String(index + 1) }, props: { story, index } })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) =>
  new Response(await factPng(props.story, props.index, site), { headers: { 'Content-Type': 'image/png' } });
