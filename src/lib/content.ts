import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

interface Options {
  /**
   * Drafts are previews: `npm run dev` renders them (with a badge), the production build leaves
   * them out entirely. Pages that state finished work, such as the CV, pass `false`.
   */
  drafts?: boolean;
  /** Reserved "Upcoming" slots. The CV passes `false`: it lists real work only. */
  placeholders?: boolean;
}

const byOrder = (a: Project, b: Project): number => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);

/** Real projects by `order`, then the placeholders by `order`. */
export async function getProjects({ drafts = import.meta.env.DEV, placeholders = true }: Options = {}): Promise<Project[]> {
  const entries = await getCollection('projects', (entry) => (drafts || !entry.data.draft) && (placeholders || !entry.data.placeholder));
  return entries.sort((a, b) => Number(a.data.placeholder) - Number(b.data.placeholder) || byOrder(a, b));
}

/** A project gets its own page when it is real and its Markdown file has a body. */
export const hasCaseStudy = (project: Project): boolean => !project.data.placeholder && Boolean(project.body?.trim());

export const projectHref = (project: Project): string => `/projects/${project.id}/`;
