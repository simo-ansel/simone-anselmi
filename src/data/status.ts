// Shared progress vocabulary for projects, courses and the internship. Changing an entry's
// status is a one-word edit in its data file; badges, ordering and the CV follow by themselves.

export const STATUS_IDS = ['completed', 'in-progress', 'planned'] as const;

export type StatusId = (typeof STATUS_IDS)[number];

export const statuses: Record<StatusId, { label: string; description: string }> = {
  completed: { label: 'Completed', description: 'Finished.' },
  'in-progress': { label: 'In progress', description: 'Being worked on now.' },
  planned: { label: 'Planned', description: 'Part of the plan, not started yet.' },
};

export const statusLabel = (id: StatusId): string => statuses[id].label;
