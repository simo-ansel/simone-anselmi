# Adding content

Routine changes are one file each: a project, a skill level, a course or internship status, or a
CV entry.

## Projects

Every project lives in `src/content/projects/<slug>.md`, whatever it is: a game, a gameplay
prototype, an interactive 3D application, a simulation, a VR/AR experience or a software
application. The slug becomes the URL of the case study: `/projects/<slug>/`.

Projects are listed by `order` (1 = first), real projects before placeholders. The home page shows
the first six; the CV the first four real ones.

```markdown
---
title: ProjectName
summary: One or two sentences: what it is and why it matters. Also used in the CV.
order: 1
type: prototype            # see "Types" below
status: completed          # completed · in-progress · planned
stack: ['Unity', 'C#', 'Blender']
highlights:                # optional: 2 to 4 short points, shown on the projects page
  - First notable property
  - Second notable property
repo: https://github.com/simo-ansel/<repo>        # optional
demo: https://<user>.itch.io/<game>               # optional: playable build, video or store page
cover: ../../assets/work/<screenshot>.png         # a raster image (screenshot, render), or:
# illustration: projectname-cover                 # an SVG in src/assets/diagrams/ (not both)
coverAlt: 'What the cover shows, for people who cannot see it.'
coverCaption: 'Fig. 1 · Short caption shown under the cover.'
specs:                     # optional rows in the case study sidebar
  - ['Engine', 'Unity 6']
  - ['Platform', 'Windows, WebGL']
# draft: true
---

## Overview
## Gameplay / Features
## Technical design
## What I learned
## Limitations
```

Required fields: `title`, `summary`, `order`, `type`, `status`, `stack`. A cover needs `coverAlt`.

**The body is optional.** A project whose Markdown body is empty gets a card but no page; write
the case study when there is something worth reading, and the card becomes clickable by itself.

### Types

Defined in `src/data/project-types.ts`; a new type is one entry there.

| id | Tag shown |
|---|---|
| `game` | Game |
| `prototype` | Gameplay prototype |
| `interactive` | Interactive application |
| `3d` | 3D project |
| `simulation` | Simulation |
| `xr` | VR / AR |
| `desktop` | Desktop application |
| `web` | Web application |
| `tool` | Linux tool |

### Placeholders

`placeholder: true` marks a reserved slot for work that does not exist yet. It is drawn as a
dashed "Upcoming" card with a wireframe cube, without a page, a cover or links, and the CV skips
it. The schema refuses a placeholder that is `completed` or that has a repo, demo or cover.

To publish the real project: remove `placeholder: true` (or replace the file), set the real
title, summary, stack, status and cover, and write the case study. To drop a slot, delete its
file.

### Drafts

| | `npm run dev` | Production build and CV |
|---|---|---|
| `draft: true` | Shown, with a "Draft" badge | Left out entirely: no page, no card, no sitemap entry |
| no `draft` | Shown | Shown |

Files whose name starts with `_` are ignored everywhere, even by `npm run dev`.

## Skills

`src/data/skills.ts` lists each technology with a `level` and the `evidence` behind it. The scale,
lowest first:

| id | Shown as | Meaning |
|---|---|---|
| `planned` | Planned | Part of the learning path or the internship, not started yet |
| `learning` | Currently learning | Being studied now, through courses and exercises |
| `familiarity` | Familiarity | Studied and used in coursework or small exercises |
| `working` | Working knowledge | Used comfortably in coursework and projects |
| `project` | Project experience | Used in a finished project with public source code |

Move a skill up when the evidence changes, and update `evidence` with it (for example
`'Unity Learn pathways'` → `'Gameplay prototype'`). The CV lists everything from
`learning` upwards, grouped by level.

## Courses, degree and internship

`src/data/learning.ts`:

- `unityLearn.pathways`: set each `status` to `planned`, `in-progress` or `completed`. The track
  and the progress bar on the home page follow; the CV lists the pathways that have started.
- `education`: the degree's `status` and `note` (for example, remove the remaining exam once
  passed and set `status: 'completed'`).
- `internship`: set `status`, then fill in `organization`, `outcomes` and `stack` once they can
  be shared. While it is `planned` the card is dashed and shows only the general description.

## Links inside the text

Link to other pages of the site with root-relative paths, such as `[ArchiveDocs](/projects/archive-docs/)`.
The site's base path (`/simone-anselmi`) is added at build time, so the links keep working if
the site moves to a custom domain. In `.astro` files, wrap internal paths in `url()` from
`src/lib/url.ts`.

## CV entries

Work experience lives in `experience` in `src/data/profile.ts`; education, courses and the
internship in `src/data/learning.ts`. Do not add dates: statuses say where things stand.

## Before publishing

1. `npm run build` must pass: it type-checks the code and validates every frontmatter field.
2. `npm run preview`, then check the new page, the home page and the project page.
3. Open `/cv/` and check that **Print / Save as PDF** still fits on one A4 page. Shorten a
   summary if it overflows.

## Diagrams

SVG files in `src/assets/diagrams/` are inlined into the page, so they use the site's fonts and
palette. To keep that working:

- draw only with the classes defined under "Figures and diagrams" in `src/styles/global.css`
  (`box`, `box-signal`, `ln`, `ln-signal`, `t-label`, `fill-surface`…), never with hard-coded colours;
- put a `viewBox` and an `aria-label` describing the figure on the root `<svg>`;
- covers use a 960 × 600 `viewBox`; diagrams inside the text use a width of 760;
- avoid `id` attributes (several SVGs can share a page) and characters such as `→ ← τ Σ`,
  which the loaded font subsets do not contain.

Place a diagram in the Markdown text with a figure marker, without blank lines inside it:

```html
<figure data-diagram="self-assessment-architecture">
<figcaption>Fig. 2 · Caption text.</figcaption>
</figure>
```

For games and 3D work, a raster `cover` (a screenshot or a render) usually says more than a
diagram; put it in `src/assets/work/` and Astro generates the responsive sizes.
