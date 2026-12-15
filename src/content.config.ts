import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const step = z.strictObject({
  title: z.string(),
  text: z.string(),
  quote: z.string().optional(),
  bars: z.array(z.strictObject({ label: z.string(), value: z.string(), width: z.number().min(0).max(100) })).optional(),
  dots: z.strictObject({ count: z.number().int().positive(), label: z.string() }).optional(),
  rockets: z.number().int().positive().optional(),
  picture: z.enum(['tower-catch']).optional(),
  list: z.array(z.string()).optional(),
  note: z.string().optional(),
  doubt: z.string().optional(),
  sources: z.array(z.string()).min(1, 'Every step needs at least one source'),
});

const stories = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/stories' }),
  schema: z
    .strictObject({
      order: z.number(),
      claim: z.string().regex(/^“.+”$/, 'Every title is something people say, in curly quotes'),
      checked: z.coerce.date(),
      /** YouTube id of the story's short video, if it has one. */
      video: z.string().regex(/^[\w-]{11}$/).optional(),
      steps: z.array(step).min(3),
      sources: z.record(z.string(), z.strictObject({ name: z.string(), url: z.url({ protocol: /^https$/ }) })),
    })
    .superRefine((story, ctx) => {
      const used = new Set(story.steps.flatMap((s) => s.sources));
      const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
      for (const id of used) if (!(id in story.sources)) fail(`A step cites "${id}", which isn't listed under sources`);
      for (const id of Object.keys(story.sources)) if (!used.has(id)) fail(`Source "${id}" isn't used by any step`);
      story.steps.forEach((s, i) => {
        const last = i === story.steps.length - 1;
        if (last && s.doubt) fail('The last step ends the story, so it can’t have a doubt');
        if (!last && !s.doubt) fail(`Step ${i + 1} needs a doubt to lead into the next one`);
      });
    }),
});

export const collections = { stories };
