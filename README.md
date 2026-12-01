# simone-anselmi-portfolio

Personal portfolio of Simone Anselmi: software developer focused on game development, real-time 3D
and immersive technologies.
Static site built with [Astro](https://astro.build), no client-side framework and no 3D library,
deployed to GitHub Pages.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node.js 22.22 or newer) |
| `npm run dev` | Development server at http://localhost:4321, drafts included as previews |
| `npm run check` | Type-check the code and validate the frontmatter of every project |
| `npm run build` | `astro check`, then build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |

## Day-to-day changes

Routine changes are content and status updates, each in one file. See
[docs/adding-content.md](docs/adding-content.md) for templates and rules.

| To… | Edit |
|---|---|
| Add a project (game, prototype, 3D, simulation, VR/AR, software) | New file in `src/content/projects/<slug>.md` |
| Replace an "Upcoming" placeholder with the real project | Its file in `src/content/projects/` |
| Move a skill along the scale (planned → learning → …) | `src/data/skills.ts` |
| Update a Unity Learn pathway, the degree or the internship | `src/data/learning.ts` |
| Change name, headline, about text, interests, contacts | `src/data/profile.ts` |

Everything else follows by itself: the home page, the project page, the status badges, the
Unity Learn progress bar, the CV and the sitemap.

## Where the content lives

| What | File |
|---|---|
| Name, headline, intro, focus path, about text, interests, contacts, work experience | `src/data/profile.ts` |
| Skills with level and evidence, and the level scale | `src/data/skills.ts` |
| Degree, diploma, Unity Learn pathways, internship | `src/data/learning.ts` |
| Status vocabulary (Completed, In progress, Planned) | `src/data/status.ts` |
| Project types (Game, Gameplay prototype, VR / AR…) | `src/data/project-types.ts` |
| Projects (one Markdown file each, optional case study in the body) | `src/content/projects/*.md` |
| Project covers: SVG diagrams / raster images | `src/assets/diagrams/` / `src/assets/work/` |
| Hero 3D scene (canvas renderer) | `src/scripts/viewport.ts` |
| Colours, fonts, spacing, diagram styles | `src/styles/global.css` |
| Open Graph image source | `tools/og-image.html` and `tools/og-scene.svg` (render `public/og-image.png`) |

The CV (`/cv/`) is generated from the same data as the rest of the site, so it never goes out of
sync. It lists real work only: no drafts, no placeholders, no planned skills or courses. Open it and
use **Print / Save as PDF** to get a one-page A4 PDF.

## Writing rules

- **Honest.** Only real projects, real courses and real experience. Skills carry an explicit level
  and the evidence behind it; courses and the internship carry a status. Nothing planned is
  presented as done.
- **One identity.** Games, 3D, simulations and software applications live in the same collection;
  the project type is a discreet tag, never a separate section.
- **Placeholders are labelled.** Work that does not exist yet appears only as an "Upcoming" slot
  (`placeholder: true`): dashed, without a page, a cover or links.
- **Concrete language.** No "expert", "senior" or marketing phrases.

## Design

The art direction is the viewport of a 3D editor laid out like an editorial page: graphite
surfaces, hairline grids, monospaced UI labels and one warm "selection" orange for whatever is
interactive (hover outlines with corner handles, like a selected object). Dashed outlines mean
"not built yet". Display type is Space Grotesk, body IBM Plex Sans, labels IBM Plex Mono, all
self-hosted through Fontsource.

The hero scene is drawn with the Canvas 2D API in `src/scripts/viewport.ts`: two convex meshes,
flat shading with a warm key and a cool fill light, blob shadows, a hopping cube with gravity and
squash and stretch, an orbit camera with inertia and an axis gizmo. It runs only while visible,
respects `prefers-reduced-motion` and falls back to the static page without JavaScript.

## Open Graph image

`public/og-image.png` (1200 × 630) is rendered from `tools/og-image.html`. After changing the
name, headline or tagline in `src/data/profile.ts`, update the template and regenerate it from the
repository root:

```bash
python3 -m http.server 8000
firefox --headless --window-size=1200,630 --screenshot "$PWD/public/og-image.png" \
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
├── assets/           SVG diagrams (inlined) and raster covers of the projects
├── components/       Header, footer, hero, sections, project cards, skills, learning, internship
├── content/projects/ Projects (Markdown); placeholders are marked `placeholder: true`
├── data/             profile.ts, skills.ts, learning.ts, status.ts, project-types.ts
├── layouts/          BaseLayout: metadata, Open Graph, structured data
├── lib/              content.ts (queries, drafts, placeholders), diagrams.ts, url.ts (base path)
├── pages/            Home, projects, case studies, CV, 404
├── scripts/          viewport.ts, the hero's real-time 3D scene
└── styles/           Design tokens, base styles, diagram styles
docs/
├── adding-content.md
└── archive/          Content from earlier versions of the site, kept out of the build
public/               Favicons, Open Graph image, robots.txt
tools/                og-image.html and og-scene.svg, source of the Open Graph image
```
