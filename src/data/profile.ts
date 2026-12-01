// Single source of truth for personal data, shared by the home page, the CV and the page metadata.
// Write what is true today: no invented experience, no inflated titles. Skills, courses and the
// internship carry an explicit level or status in src/data/skills.ts and src/data/learning.ts.

export const profile = {
  name: 'Simone Anselmi',
  /** Short role line: page titles, footer, CV header, Open Graph image. */
  role: 'Software Developer · Game Development & Real-Time 3D',
  headline: 'Building interactive worlds & real-time software.',
  tagline: 'Software developer focused on game development, real-time 3D and immersive technologies.',
  intro:
    'I am a Computer Science student who builds software and is taking it into games and real-time 3D: gameplay systems, interactive applications, physics simulation and immersive experiences.',
  /** Default meta description for search engines and link previews. */
  description:
    'Simone Anselmi, software developer focused on game development, real-time 3D and immersive technologies: projects, skills and learning path with Unity, C# and C++.',
  /** Professional summary at the top of the CV. */
  summary:
    'Computer Science student at the University of Parma, in the final stage of the degree, focused on game development and real-time 3D. Software projects with public source code in C#, PHP and JavaScript, and Bash, built with modular architectures, automated tests and continuous integration. Learning Unity through the Unity Learn pathways, with physics simulation and VR/AR as the next steps.',
  email: 'simone.anse@gmail.com',
  github: 'https://github.com/simo-ansel',
  githubHandle: 'simo-ansel',
  linkedin: 'https://www.linkedin.com/in/simo-anselmi/',
  linkedinHandle: 'simo-anselmi',
  location: 'Italy',
  languages: 'Italian (native), English (working)',
} as const;

/**
 * The professional direction as one connected path, shown under the hero. These are areas of
 * focus, not claimed skills: levels live in src/data/skills.ts.
 */
export const focusPath = [
  { title: 'Software development', text: 'Architecture, testing and version control: the foundation the rest stands on.' },
  { title: 'Game development', text: 'Gameplay systems and mechanics, built with Unity and C#.' },
  { title: 'Real-time 3D', text: 'Interactive scenes, cameras and lighting that respond at frame rate.' },
  { title: 'VR / AR & simulation', text: 'Immersive applications and physics simulation, in games and beyond.' },
] as const;

/** About section of the home page. */
export const about = {
  lede: 'Games, simulations and immersive applications are the same kind of software: real-time systems that react to people.',
  paragraphs: [
    'I study Computer Science at the University of Parma. Most of what I have built so far is software outside games: a desktop archive in C#, a web platform, Linux tools. Each one taught the same lessons: clear architecture, automated tests and code that keeps working once it leaves my hands.',
    'My goal is to work on games and interactive applications, contributing to the systems, mechanics and environments they are made of. Unity and C# are where I start; C++, physics simulation and VR/AR are where the path continues, through coursework, the Unity Learn pathways and a university internship in 3D simulation.',
    'A gameplay loop, a physics step and a VR interaction have more in common than it seems: code that runs every frame, has to stay readable and deserves the same engineering as any other software.',
  ],
} as const;

/** Areas of interest: what I want to work on, not a list of skills. */
export const interests = [
  { title: 'Gameplay programming', text: 'Player controls, game rules and the systems that make a mechanic feel right.' },
  { title: 'Game development', text: 'The whole loop of making a game: prototype, implement, playtest, iterate.' },
  { title: 'Real-time 3D', text: 'Scenes, cameras, lighting and rendering at interactive frame rates.' },
  { title: 'Physics & simulation', text: 'Rigid bodies, collisions and numerical integration, for games and engineering.' },
  { title: 'VR / AR development', text: 'Interaction design and the performance budget of immersive applications.' },
  { title: 'Software engineering', text: 'Architecture, testing and tooling that keep a project maintainable as it grows.' },
] as const;

/** Work experience for the CV. Professional work in games or 3D goes here once it happens. */
export const experience = [
  {
    title: 'Work placement, electrical installations',
    place: 'GEAR Impianti Elettrici',
    detail: 'Residential installations on real sites: wiring, repairs, photovoltaic systems, automatic gates and antennas.',
  },
] as const;
