// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages project site: the repository `simo-ansel/simone-anselmi` is served at
// https://simo-ansel.github.io/simone-anselmi/. Every internal link goes through url() in
// src/lib/url.ts, so moving to a custom domain means setting `site` to the domain, `base` to '/'
// and adding public/CNAME.
export default defineConfig({
  site: 'https://simo-ansel.github.io',
  base: '/simone-anselmi',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: {
    // Code blocks in write-ups: a dark theme close to the site palette (the frame is styled in Prose.astro).
    shikiConfig: { theme: 'github-dark-default' },
  },
});
