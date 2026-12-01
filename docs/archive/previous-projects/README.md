# Archived projects from the AI-focused version

The portfolio is now positioned around game development and real-time 3D. These case studies
were written for the earlier, AI-focused version and are kept here, outside the Astro content
collections: the site and the CV never read this folder.

| File | Project | Notes |
|---|---|---|
| `predictive-maintenance.md` | Predictive maintenance platform | Planned, never built |
| `visual-inspection.md` | Visual quality inspection | Planned, never built |
| `document-intelligence.md` | Document intelligence engine | Planned, never built |
| `model-serving.md` | Model serving and optimization platform | Planned, never built |

The two completed projects of that version, the home document archive (ArchiveDocs) and the
self-assessment quiz platform, are back on the site in `src/content/projects/`.

`diagrams/` holds the covers and diagrams they used, and `profile.ai-version.ts`
is the former `src/data/profile.ts`.

## Bringing one back

1. Move the Markdown file to `src/content/projects/` and its cover to `src/assets/diagrams/`
   (or `src/assets/work/` for a screenshot).
2. Update the frontmatter to the current schema (see `docs/adding-content.md`): replace
   `category` and `track` with `type`, keep `status` true to the project, and set
   `draft: true` until it is finished. None of these four was built: publish one only once it is.
