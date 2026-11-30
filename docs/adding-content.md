# Adding content

Routine changes are limited to three things: a new project, a new wargame write-up, or a new
CV entry. Each one is a single file to create or edit.

## Drafts

Both collections accept `draft: true`.

| | `npm run dev` | Production build, CV, coverage matrix |
|---|---|---|
| `draft: true` | Shown, with a "Draft" badge | Left out entirely: no page, no card, no sitemap entry |
| no `draft` | Shown | Shown |

Keep an entry as a draft until it is finished. Files whose name starts with `_` are ignored
everywhere, even by `npm run dev`.

## Security domains

Every project and wargame lists the security domains it gives evidence for, in `domains`.
The coverage matrix on the home page is built from those lists, so a new entry appears in it
automatically. The available ids are defined in `src/data/domains.ts`:

| id | Domain |
|---|---|
| `hardening` | System hardening |
| `monitoring` | Monitoring & detection |
| `linux` | Linux & privilege escalation |
| `network` | Networking & protocols |
| `web` | Web application security |
| `exploitation` | Reverse engineering & exploitation |
| `crypto` | Cryptography & cryptanalysis |

A new domain (for example cloud security or forensics) is one entry in that file. A domain
without any published evidence is never shown.

## A new project

Create `src/content/projects/<slug>.md`. The slug becomes the URL: `/projects/<slug>/`.
Projects are listed by `order` (1 = first); the home page features the first three and the CV
the first three as well.

```markdown
---
title: ToolName
summary: One or two sentences: what it is and why it matters. Also used in the CV.
order: 3
category: Network security
domains: [network, monitoring]
stack: ['Python', 'Scapy', 'Docker']
highlights:                     # 2 to 4 short points for the project card
  - First notable property
  - Second notable property
repo: https://github.com/simo-ansel/<repo>
illustration: toolname-cover    # SVG in src/assets/diagrams/, or:
# cover: ../../assets/work/<screenshot>.png   # a raster image (not both)
coverAlt: 'What the cover shows, for people who cannot see it.'
coverCaption: 'Fig. 1 · Short caption shown under the cover.'
specs:
  - ['Platforms', 'Linux']
  - ['Licence', 'MIT']
# draft: true
---

## Overview
## Threat model
## Architecture
## Engineering decisions
## Verification
## Limitations
```

Required fields: `title`, `summary`, `order`, `category`, `domains`, `stack`. A cover needs
`coverAlt`. Write only what the project really does and how it was really verified.

## A new wargame write-up

Create `src/content/wargames/<slug>.md`. Write-ups are grouped by `platform` and sorted by
`order` within it; their references (WG-01, WG-02…) follow that order.

```markdown
---
title: Behemoth
platform: OverTheWire           # see src/data/platforms.ts
order: 6
focus: Binary exploitation
summary: One or two sentences shown on cards and in the CV.
domains: [exploitation]
levels: [0, 7]                  # first and last level covered, inclusive
techniques: ['Format string attacks', 'Return-to-libc']   # most significant first
tools: ['gdb', 'pwntools']
url: https://overthewire.org/wargames/behemoth/
# writeup: https://github.com/simo-ansel/<repo>   # optional: full notes and scripts
# draft: true
---

## Overview
## Technique map
## Selected write-ups
## Defensive takeaways
```

Rules for write-ups:

- **No secrets.** Never publish level passwords, keys, PINs, recovered plaintexts or values
  that hand out the answer. Explain the vulnerability and the method.
- **No ready-to-run payloads** for memory-corruption levels: describe the layout instead.
- **Close with the defence**: what would have stopped the attack on a real system.

A platform that is not in `src/data/platforms.ts` still works (its write-ups are grouped under
its name); adding it there gives it a description and a link on the wargames page.

## Links inside the text

Link to other pages of the site with root-relative paths, such as `[HardServer](/projects/server-hardening/)`.
The site's base path (`/simone-anselmi`) is added at build time, so the links keep working if
the site moves to a custom domain. In `.astro` files, wrap internal paths in `url()` from
`src/lib/url.ts`.

## A new CV entry

Edit `src/data/profile.ts`:

- `skills`: add an item to a row, or a new row. List only what a project, a write-up or
  coursework backs up.
- `education` and `experience`: add an object to the list, without dates.

## Before publishing

1. `npm run build` must pass: it type-checks the code and validates every frontmatter field.
2. `npm run preview`, then check the new page, the home page and the coverage matrix.
3. Open `/cv/` and check that **Print / Save as PDF** still fits on one A4 page. The CV shows
   the first three projects and the first six write-ups; shorten a summary if it overflows.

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
<figure data-diagram="stack-overflow-payload">
<figcaption>Fig. 1 · Caption text.</figcaption>
</figure>
```
