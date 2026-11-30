import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { domains, type Domain } from '../data/domains';
import { platforms, type Platform } from '../data/platforms';

export type Project = CollectionEntry<'projects'>;
export type Wargame = CollectionEntry<'wargames'>;

/**
 * Drafts are previews: `npm run dev` renders them (with a badge), the production build leaves
 * them out entirely. Pages that state finished work, such as the CV, call with `{ drafts: false }`
 * so they never show a draft, not even in development.
 */
interface Options {
  drafts?: boolean;
}

const includeDrafts = ({ drafts = import.meta.env.DEV }: Options = {}) => drafts;

const byOrder = <T extends { data: { order: number; title: string } }>(a: T, b: T): number =>
  a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);

export async function getProjects(options?: Options): Promise<Project[]> {
  const drafts = includeDrafts(options);
  return (await getCollection('projects', (entry) => drafts || !entry.data.draft)).sort(byOrder);
}

/** Wargames sorted by platform (known platforms first, in their listed order), then by `order`. */
export async function getWargames(options?: Options): Promise<Wargame[]> {
  const drafts = includeDrafts(options);
  const rank = (name: string) => {
    const index = platforms.findIndex((platform) => platform.name === name);
    return index === -1 ? platforms.length : index;
  };
  return (await getCollection('wargames', (entry) => drafts || !entry.data.draft)).sort(
    (a, b) => rank(a.data.platform) - rank(b.data.platform) || a.data.platform.localeCompare(b.data.platform) || byOrder(a, b),
  );
}

export interface PlatformGroup {
  platform: Platform;
  wargames: Wargame[];
}

/** Wargames grouped by platform; a platform without a description gets just its name. */
export function groupByPlatform(wargames: Wargame[]): PlatformGroup[] {
  const groups = new Map<string, Wargame[]>();
  for (const wargame of wargames) {
    groups.set(wargame.data.platform, [...(groups.get(wargame.data.platform) ?? []), wargame]);
  }
  return [...groups].map(([name, entries]) => ({
    platform: platforms.find((platform) => platform.name === name) ?? { name, url: '', description: '' },
    wargames: entries,
  }));
}

export const levelCount = (wargame: Wargame): number => wargame.data.levels[1] - wargame.data.levels[0] + 1;

export const levelRange = (wargame: Wargame): string => {
  const [first, last] = wargame.data.levels;
  return first === last ? `Level ${first}` : `Levels ${first}–${last}`;
};

/** Stable reference shown on cards and pages: PRJ-01, WG-01… following the display order. */
export const reference = (prefix: 'PRJ' | 'WG', index: number): string => `${prefix}-${String(index + 1).padStart(2, '0')}`;

export interface Evidence {
  kind: 'project' | 'wargame';
  title: string;
  href: string;
}

export interface CoverageRow extends Domain {
  evidence: Evidence[];
}

/**
 * Domain-by-domain evidence: which projects and wargames back each security domain.
 * Domains without evidence are left out, so the matrix only ever claims what is published.
 */
export function getCoverage(projects: Project[], wargames: Wargame[]): CoverageRow[] {
  return domains
    .map((domain) => ({
      ...domain,
      evidence: [
        ...projects
          .filter((entry) => entry.data.domains.includes(domain.id))
          .map((entry): Evidence => ({ kind: 'project', title: entry.data.title, href: `/projects/${entry.id}/` })),
        ...wargames
          .filter((entry) => entry.data.domains.includes(domain.id))
          .map((entry): Evidence => ({ kind: 'wargame', title: entry.data.title, href: `/wargames/${entry.id}/` })),
      ],
    }))
    .filter((row) => row.evidence.length > 0);
}
