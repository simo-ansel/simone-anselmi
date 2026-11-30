import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DOMAIN_IDS } from './data/domains';

// Two collections, one Markdown file per entry. See docs/adding-content.md for the templates.
// Files starting with `_` are ignored. `draft: true` entries are rendered by `npm run dev`
// only: the production build, the CV and the coverage matrix never see them.

const domainList = z.array(z.enum(DOMAIN_IDS)).min(1);

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One or two sentences: what it is and why it matters. Also used in the CV. */
        summary: z.string(),
        /** Display order, 1 = first. The home page features the first three. */
        order: z.number().int().positive(),
        category: z.string(),
        domains: domainList,
        stack: z.array(z.string()).min(1),
        /** Two to four short points shown on the project card. */
        highlights: z.array(z.string()).max(4).default([]),
        repo: z.url().optional(),
        specs: z.array(z.tuple([z.string(), z.string()])).default([]),
        // Cover: either a raster image (screenshot) or an SVG from src/assets/diagrams/.
        cover: image().optional(),
        illustration: z.string().optional(),
        coverAlt: z.string().optional(),
        coverCaption: z.string().optional(),
        draft: z.boolean().default(false),
      })
      .superRefine((data, ctx) => {
        if (data.cover && data.illustration) {
          ctx.addIssue({ code: 'custom', path: ['illustration'], message: 'Set either `cover` or `illustration`, not both.' });
        }
        if ((data.cover || data.illustration) && !data.coverAlt) {
          ctx.addIssue({ code: 'custom', path: ['coverAlt'], message: 'A cover needs `coverAlt`, the text read to people who cannot see it.' });
        }
      }),
});

const wargames = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/wargames' }),
  schema: z
    .object({
      title: z.string(),
      /** Platform name; known platforms are described in src/data/platforms.ts. */
      platform: z.string(),
      /** Display order within the platform, 1 = first. */
      order: z.number().int().positive(),
      /** The discipline the wargame trains, in a few words. */
      focus: z.string(),
      /** One or two sentences shown on cards and in the CV. */
      summary: z.string(),
      domains: domainList,
      /** First and last level covered by the write-up, inclusive. */
      levels: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
      /** Vulnerability classes and techniques, most significant first. */
      techniques: z.array(z.string()).min(1),
      tools: z.array(z.string()).default([]),
      /** Official page of the wargame. */
      url: z.url(),
      /** Optional external repository with the full notes and scripts. */
      writeup: z.url().optional(),
      draft: z.boolean().default(false),
    })
    .refine((data) => data.levels[1] >= data.levels[0], {
      path: ['levels'],
      message: '`levels` is [first, last]: the last level cannot come before the first.',
    }),
});

export const collections = { projects, wargames };
