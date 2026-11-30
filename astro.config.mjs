// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages user site: the repository must be named `simo-ansel.github.io`.
// If you switch to a custom domain, change `site` (and add public/CNAME).
export default defineConfig({
  site: 'https://simo-ansel.github.io',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: {
    // Code blocks in write-ups: a dark theme close to the site palette (the frame is styled in Prose.astro).
    shikiConfig: { theme: 'github-dark-default' },
  },
});
