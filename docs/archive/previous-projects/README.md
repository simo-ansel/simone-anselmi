# Archived projects from the AI-focused version

The portfolio is now positioned around cybersecurity. These case studies were written for the
previous, AI-focused version and are kept here, outside the Astro content collections: the
site, the CV and the coverage matrix never read this folder.

| File | Project | Notes |
|---|---|---|
| `archive-docs.md` | Home document archive (C#, .NET, Avalonia, SQLite, OCR) | Completed, public repo |
| `self-assessment.md` | Self-assessment quiz platform (PHP, JavaScript, MySQL) | Completed, public repo |
| `predictive-maintenance.md` | Predictive maintenance platform | Planned, never built |
| `visual-inspection.md` | Visual quality inspection | Planned, never built |
| `document-intelligence.md` | Document intelligence engine | Planned, never built |
| `model-serving.md` | Model serving and optimization platform | Planned, never built |

`diagrams/` and `work/` hold the covers and screenshots they used, and `profile.ai-version.ts`
is the former `src/data/profile.ts`.

## Bringing one back

1. Move the Markdown file to `src/content/projects/` and its cover to `src/assets/diagrams/`
   (or `src/assets/work/` for a screenshot).
2. Update the frontmatter to the current schema (see `docs/adding-content.md`): remove
   `track` and `status`, add `domains`, and set `draft: true` until it is finished.
