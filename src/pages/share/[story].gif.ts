import type { APIRoute, GetStaticPaths } from 'astro';
import { storyGif } from '../../lib/cards';
import { getStories } from '../../lib/stories';

export const getStaticPaths = (async () =>
  (await getStories()).map((story) => ({ params: { story: story.id }, props: { story } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) =>
  new Response(await storyGif(props.story, site), { headers: { 'Content-Type': 'image/gif' } });
