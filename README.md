# simone-anselmi-portfolio

Personal portfolio of Simone Anselmi: Cybersecurity · Computer Science.
Static site built with [Astro](https://astro.build), no client-side framework, deployed to GitHub Pages.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node.js 22.22 or newer) |
| `npm run dev` | Development server at http://localhost:4321, drafts included as previews |
| `npm run check` | Type-check the code and validate the frontmatter of every project and wargame |
| `npm run build` | `astro check`, then build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |

## Day-to-day changes

Once the site is set up, the only routine changes are content. See
[docs/adding-content.md](docs/adding-content.md) for templates and rules.

| To add… | Edit |
|---|---|
| A project | New file in `src/content/projects/<slug>.md` |
| A wargame write-up | New file in `src/content/wargames/<slug>.md` |
| A CV entry (skill, education, experience) | `src/data/profile.ts` |
| A new wargame platform (Hack The Box, PortSwigger…) | `src/data/platforms.ts` (optional, adds a description) |

Everything else updates by itself: the home page, the project and wargame indexes, the
coverage matrix (domain → evidence), the counts in the hero terminal, the CV and the sitemap.

## Where the content lives

| What | File |
|---|---|
| Name, contacts, about text, principles, skills, education, experience | `src/data/profile.ts` |
| Security domains used by the coverage matrix | `src/data/domains.ts` |
| Wargame platforms | `src/data/platforms.ts` |
| Projects (one Markdown file each) | `src/content/projects/*.md` |
| Wargame write-ups (one Markdown file each) | `src/content/wargames/*.md` |
| Project covers and diagrams (SVG) | `src/assets/diagrams/` |
| Colours, fonts, spacing, diagram styles | `src/styles/global.css` |
| Open Graph image source | `tools/og-image.html` (renders `public/og-image.png`) |

The CV (`/cv/`) is generated from the same data as the rest of the site, so it never goes out of sync.
Open it and use **Print / Save as PDF** to get a one-page A4 PDF.

## Writing rules

- **Timeless.** No dates, no "currently", no project or wargame status, no availability or
  job-search wording. The site must still be accurate in a year without edits.
- **Honest.** Publish only finished work, and list only skills that a project, a write-up or
  coursework backs up in an interview. Unfinished entries stay `draft: true`.
- **Responsible.** Wargame write-ups explain methods and vulnerability classes; level
  passwords, keys, PINs and final answers are never published.

## Open Graph image

`public/og-image.png` (1200 × 630) is rendered from `tools/og-image.html`. After changing the
name, role or headline in `src/data/profile.ts`, update the template and regenerate it from the
repository root:

```bash
python3 -m http.server 8000
firefox --headless --window-size=1200,630 --screenshot public/og-image.png \
  http://localhost:8000/tools/og-image.html
```

## Deploy to GitHub Pages

The site is published from the repository **`simo-ansel/simone-anselmi`** at
**https://simo-ansel.github.io/simone-anselmi/**.

- Every push to `main` builds and publishes the site via `.github/workflows/deploy.yml`
  (repository **Settings → Pages → Source: GitHub Actions**).
- The address is set in `astro.config.mjs`: `site` (the domain) and `base` (the path,
  `/simone-anselmi`). Every internal link goes through `url()` in `src/lib/url.ts`, and
  root-relative links written in Markdown (`/projects/…`) get the base automatically.
- For a custom domain: set `site` to the domain and `base` to `'/'`, add `public/CNAME` with the
  domain, update `public/robots.txt` and configure the domain under Settings → Pages.

## Structure

```
src/
├── assets/diagrams/  SVG covers and diagrams, inlined into the pages
├── components/       Header, footer, hero, sections, cards, coverage matrix, detail page frame
├── content/
│   ├── projects/     Projects (Markdown)
│   └── wargames/     Wargame write-ups (Markdown)
├── data/             profile.ts, domains.ts, platforms.ts
├── layouts/          BaseLayout: metadata, Open Graph, structured data
├── lib/              content.ts (queries, drafts, coverage), diagrams.ts, url.ts (base path)
├── pages/            Home, projects, wargames, CV, 404
└── styles/           Design tokens, base styles, diagram styles
docs/
├── adding-content.md
└── archive/          Former projects from earlier versions, kept out of the site
public/               Favicons, Open Graph image, robots.txt
tools/                og-image.html, source of the Open Graph image
```
