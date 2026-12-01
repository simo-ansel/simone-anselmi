import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PROJECT_TYPE_IDS } from './data/project-types';
import { STATUS_IDS } from './data/status';

// One collection for every kind of project: games, prototypes, interactive 3D, simulations,
// VR/AR and software applications. One Markdown file per project; see docs/adding-content.md.
// Files starting with `_` are ignored. `draft: true` entries are rendered by `npm run dev` only.
// The Markdown body is the optional case study: a project without one gets a card but no page.

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One or two sentences: what it is and why it matters. Also used in the CV. */
        summary: z.string(),
        /** Display order, 1 = first. Placeholders always follow the real projects. */
        order: z.number().int().positive(),
        /** What the project is: see src/data/project-types.ts. */
        type: z.enum(PROJECT_TYPE_IDS),
        status: z.enum(STATUS_IDS),
        stack: z.array(z.string()).min(1),
        /** Two to four short points shown on the project card. */
        highlights: z.array(z.string()).max(4).default([]),
        repo: z.url().optional(),
        /** A playable build, a video or a store page. */
        demo: z.url().optional(),
        specs: z.array(z.tuple([z.string(), z.string()])).default([]),
        // Cover: either a raster image (screenshot, render) or an SVG from src/assets/diagrams/.
        cover: image().optional(),
        illustration: z.string().optional(),
        coverAlt: z.string().optional(),
        coverCaption: z.string().optional(),
        /**
         * A reserved slot for work that does not exist yet. It is drawn as an empty wireframe
         * card labelled "Upcoming", never with a page, a cover or links, and the CV skips it.
         */
        placeholder: z.boolean().default(false),
        draft: z.boolean().default(false),
      })
      .superRefine((data, ctx) => {
        if (data.cover && data.illustration) {
          ctx.addIssue({ code: 'custom', path: ['illustration'], message: 'Set either `cover` or `illustration`, not both.' });
        }
        if ((data.cover || data.illustration) && !data.coverAlt) {
          ctx.addIssue({ code: 'custom', path: ['coverAlt'], message: 'A cover needs `coverAlt`, the text read to people who cannot see it.' });
        }
        if (data.placeholder && data.status === 'completed') {
          ctx.addIssue({ code: 'custom', path: ['status'], message: 'A placeholder stands for work not done yet: use `planned` or `in-progress`.' });
        }
        if (data.placeholder && (data.repo || data.demo || data.cover || data.illustration)) {
          ctx.addIssue({ code: 'custom', path: ['placeholder'], message: 'A placeholder has no repo, demo or cover. Remove `placeholder: true` once the project is real.' });
        }
      }),
});

export const collections = { projects };
