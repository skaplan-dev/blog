import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DEFAULT_THEME, THEME_NAMES } from './lib/themes';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      /** Post number: the highest is the newest. */
      no: z.number().int().positive(),
      title: z.string(),
      /** For search results and link previews. Keep it under ~125 characters so previews don't cut it off. */
      description: z.string(),
      /** Shorter title for its stop on other posts' pages, if the full one is long. */
      shortTitle: z.string().optional(),
      date: z.coerce.date(),
      /** Where the numbers come from, shown under the title. */
      source: z.string(),
      /** A hand-made share image under public/ (1200×630). Without one, the build draws one. */
      image: z.string().optional(),
      /** Link for the source, if there is one. */
      sourceHref: z.url().optional(),
      /** A picture of the post's graphic for the home page, 3:2 and at least 1056px wide. */
      still: image().optional(),
      draft: z.boolean().default(false),
      /** The whole site renders in this theme while the post is open (see src/lib/themes.ts). */
      theme: z.enum(THEME_NAMES).default(DEFAULT_THEME),
    }),
});

export const collections = { posts };
