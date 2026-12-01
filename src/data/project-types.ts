// Project types: one discreet tag on each project card. They describe what a project is, not
// which "side" it belongs to: every project lives in the same collection, sorted by `order`.
// A new type is one entry here; its id is then accepted by the `type` frontmatter field.

export const PROJECT_TYPE_IDS = [
  'game',
  'prototype',
  'interactive',
  '3d',
  'simulation',
  'xr',
  'desktop',
  'web',
  'tool',
] as const;

export type ProjectTypeId = (typeof PROJECT_TYPE_IDS)[number];

const labels: Record<ProjectTypeId, string> = {
  game: 'Game',
  prototype: 'Gameplay prototype',
  interactive: 'Interactive application',
  '3d': '3D project',
  simulation: 'Simulation',
  xr: 'VR / AR',
  desktop: 'Desktop application',
  web: 'Web application',
  tool: 'Linux tool',
};

export const projectTypeLabel = (id: ProjectTypeId): string => labels[id];
