// Education, course pathways and the internship. Each entry has a status from src/data/status.ts:
// update it here (planned → in-progress → completed) and the home page and the CV follow.

import type { StatusId } from './status';

export interface Degree {
  title: string;
  place: string;
  status: StatusId;
  /** One line on where the degree stands. */
  note?: string;
  subjects: readonly string[];
}

export const education: Degree[] = [
  {
    title: 'Computer Science',
    place: 'University of Parma',
    status: 'in-progress',
    note: 'Final stage of the degree. Remaining exam: Artificial Intelligence.',
    subjects: [
      'Algorithms and data structures',
      'Software engineering',
      'Operating systems',
      'Computer architecture',
      'Parallel programming',
      'Computer networks',
      'Databases',
    ],
  },
  {
    title: 'Diploma in Electrotechnics and Electronics',
    place: 'IIS Janello Torriani, Cremona',
    status: 'completed',
    subjects: ['Electrical engineering', 'Electronics', 'Relay logic', 'Wiring'],
  },
];

export interface Pathway {
  title: string;
  status: StatusId;
  /** What the pathway covers, in one line. */
  focus: string;
}

/**
 * Unity Learn pathways: free online courses, not professional certifications. Listed in the
 * order they are meant to be taken.
 * Possible later additions, not part of the current plan: Creative Core, Mobile AR Development.
 */
export const unityLearn = {
  provider: 'Unity Learn',
  url: 'https://learn.unity.com/',
  pathways: [
    { title: 'Unity Essentials', status: 'in-progress', focus: 'The Unity Editor and the fundamentals of a Unity project.' },
    { title: 'Junior Programmer', status: 'planned', focus: 'C# scripting in Unity, through a series of prototypes.' },
    { title: 'Game Development', status: 'planned', focus: 'Designing and building games in Unity.' },
    { title: 'VR Development', status: 'planned', focus: 'Virtual reality applications in Unity.' },
  ] satisfies Pathway[],
};

export interface Internship {
  title: string;
  status: StatusId;
  /** Shown only once it can be named. */
  organization?: string;
  description: string;
  /** What the internship produced: fill in once it is under way or finished. */
  outcomes: readonly string[];
  /** Technologies actually used: fill in once known. */
  stack: readonly string[];
}

export const internship: Internship = {
  title: 'University Internship — 3D & Physics Simulation',
  status: 'planned',
  description:
    'Planned internship in physics simulation and 3D application development, with the chance to explore the tools and technologies used for simulation.',
  outcomes: [],
  stack: [],
};
