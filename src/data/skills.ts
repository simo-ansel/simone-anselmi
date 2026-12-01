// Technologies and areas, each placed on an explicit scale. The level is what the site shows:
// change it here as things move along (planned → learning → … → project experience).
// `evidence` says what the level rests on; keep it true, it is shown next to the level.

export const LEVEL_IDS = ['planned', 'learning', 'familiarity', 'working', 'project'] as const;

export type LevelId = (typeof LEVEL_IDS)[number];

/** Ordered from the lowest to the highest; `rank` drives the meter (0 to 4 filled steps). */
export const levels: Record<LevelId, { label: string; rank: number; description: string }> = {
  planned: { label: 'Planned', rank: 0, description: 'Part of the learning path or the internship, not started yet.' },
  learning: { label: 'Currently learning', rank: 1, description: 'Being studied now, through courses and exercises.' },
  familiarity: { label: 'Familiarity', rank: 2, description: 'Studied and used in coursework or small exercises.' },
  working: { label: 'Working knowledge', rank: 3, description: 'Used comfortably in coursework and projects.' },
  project: { label: 'Project experience', rank: 4, description: 'Used in a finished project with public source code.' },
};

export const MAX_LEVEL_RANK = 4;

export interface Skill {
  name: string;
  level: LevelId;
  /** What backs the level: a project, a course, coursework or the internship. */
  evidence: string;
}

export interface SkillGroup {
  title: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: 'Game development',
    skills: [
      { name: 'Unity', level: 'learning', evidence: 'Unity Learn pathways' },
      { name: 'C#', level: 'project', evidence: 'ArchiveDocs, a .NET desktop application' },
      { name: 'Gameplay programming', level: 'learning', evidence: 'Unity Learn pathways' },
      { name: 'Game physics', level: 'planned', evidence: 'Unity Learn pathways' },
      { name: 'Game AI', level: 'planned', evidence: 'Artificial Intelligence course' },
    ],
  },
  {
    title: '3D, simulation & immersive',
    skills: [
      { name: 'Blender', level: 'planned', evidence: 'Learning path' },
      { name: 'C++', level: 'familiarity', evidence: 'University coursework' },
      { name: 'Physics simulation', level: 'planned', evidence: 'University internship' },
      { name: 'VR / AR', level: 'planned', evidence: 'Unity Learn VR Development' },
      { name: 'Real-time 3D', level: 'learning', evidence: 'Unity Learn pathways' },
    ],
  },
  {
    title: 'Software development',
    skills: [
      { name: 'Python', level: 'familiarity', evidence: 'University coursework' },
      { name: 'Git / GitHub', level: 'project', evidence: 'Every project, with GitHub Actions CI' },
      { name: 'Object-oriented programming', level: 'project', evidence: 'ArchiveDocs, SelfAssessment' },
      { name: 'Software engineering', level: 'project', evidence: 'Modular design, tests and CI across the projects' },
    ],
  },
];

/** Skills at or above `min`, for the CV, which lists only what is already in use. */
export function skillsAtLeast(min: LevelId): Skill[] {
  const threshold = levels[min].rank;
  return skillGroups.flatMap((group) => group.skills).filter((skill) => levels[skill.level].rank >= threshold);
}
