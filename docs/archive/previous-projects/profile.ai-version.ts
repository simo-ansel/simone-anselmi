// Single source of truth for personal data, shared by the home page, the CV and the page metadata.
// Keep it timeless: no dates, no "currently", no "in progress".
// Skills tied to a project appear only once that project is published (see `skills`).

export const profile = {
  name: 'Simone Anselmi',
  role: 'Computer Science · Artificial Intelligence Engineering',
  tagline: 'Engineering intelligent systems through machine learning, software engineering and computer science.',
  intro:
    'I am a Computer Science student focused on artificial intelligence engineering: developing, evaluating and deploying intelligent systems, from the model to the software around it.',
  /** Default meta description for search engines and link previews. */
  description:
    'Simone Anselmi, Computer Science student focused on artificial intelligence engineering: machine learning, deep learning, model evaluation and the software that serves models.',
  /** Professional summary at the top of the CV. */
  summary:
    'Computer Science student at the University of Parma, focused on artificial intelligence engineering: machine learning, deep learning and the software that turns models into dependable systems. Practical software engineering from complete applications and Linux tools with public source code: modular architectures, relational databases, automated tests and Docker.',
  seeking: 'Junior roles in AI engineering, applied AI, machine learning engineering and AI software engineering, in Italy or abroad.',
  targetRoles: ['Junior AI Engineer', 'Applied AI Engineer', 'Machine Learning Engineer', 'AI Software Engineer'],
  email: 'simone.anse@gmail.com',
  github: 'https://github.com/simo-ansel',
  githubHandle: 'simo-ansel',
  linkedin: 'https://www.linkedin.com/in/simo-anselmi/',
  linkedinHandle: 'simo-anselmi',
  focus: 'Machine learning, deep learning, AI systems',
  studies: 'Computer Science, University of Parma',
  languages: 'Italian (native), English (working)',
  location: 'Italy · open to relocation',
} as const;

export const specs: ReadonlyArray<readonly [string, string]> = [
  ['Focus', profile.focus],
  ['Studies', profile.studies],
  ['Languages', profile.languages],
  ['Location', profile.location],
];

/** Profile section of the home page. */
export const about = {
  lede: 'I am interested in what it takes to turn a model into a system: the data it learns from, the evidence that it works and the software that runs it.',
  paragraphs: [
    'My foundation is computer science: algorithms and data structures, operating systems, computer architecture, parallel programming and software engineering. Machine learning builds on all of them. Training a model is an optimization problem, trusting it is a statistics problem, and running it is a software engineering problem.',
    'I want to understand how models work, not only how to call them, and to turn them into software people can use: tested, reproducible and fast enough for the hardware it runs on.',
  ],
  position: {
    title: 'Discipline first, domain open',
    text: 'AI is my primary engineering discipline; the products and industries where I apply it stay open. My technical background began in electrical engineering and electronics; embedded devices, industrial software, computer vision and security are all domains where I would like to apply it.',
  },
} as const;

export const principles = [
  {
    title: 'Understand before abstracting',
    text: 'Libraries are faster once you know what they hide. I want to understand the models, algorithms and systems underneath the tools I use.',
  },
  {
    title: 'Evaluate, don’t assume',
    text: 'Baselines, metrics, controlled experiments and error analysis decide whether a model works. Intuition only decides what to test next.',
  },
  {
    title: 'Build for production',
    text: 'Reproducibility, testing, performance and maintainability matter as much as model quality. A model is only as useful as the system that runs it.',
  },
] as const;

/**
 * Where study and project work is directed. These are areas of focus, not claimed skills:
 * the skills table below lists only what coursework or a published project supports.
 */
export const focusAreas = [
  {
    title: 'Machine learning engineering',
    text: 'End-to-end pipelines on tabular data: validation, features, imbalanced classification, explainability and a served model.',
  },
  {
    title: 'Deep learning & computer vision',
    text: 'Transfer learning and pretrained feature extractors for image anomaly detection and localization.',
  },
  {
    title: 'Applied AI & LLM engineering',
    text: 'Retrieval, grounding, citations and the evaluation of systems built on language models.',
  },
  {
    title: 'AI systems & inference',
    text: 'Model export, runtime optimization, quantization, serving and latency measurement.',
  },
] as const;

/**
 * A skill is either always shown (supported by coursework or general background), or tied to
 * the project(s) that demonstrate it: tied skills appear on the site and in the CV only once
 * one of those projects is published. A planned project never unlocks anything.
 */
export type Skill = string | { readonly name: string; readonly project: string | readonly string[] };

// Project ids (file names in src/content/projects/) that unlock skills.
const ARCHIVE = 'archive-docs';
const QUIZ = 'self-assessment';
const HARDENING = 'server-hardening';
const LOGS = 'log-monitor';
const MAINTENANCE = 'predictive-maintenance';
const INSPECTION = 'visual-inspection';
const DOCUMENTS = 'document-intelligence';
const SERVING = 'model-serving';

const from = (project: string | readonly string[], ...names: string[]): Skill[] =>
  names.map((name) => ({ name, project }));

export const skills: ReadonlyArray<{ label: string; items: readonly Skill[] }> = [
  {
    label: 'Programming languages',
    items: ['Python', 'C++', ...from(ARCHIVE, 'C#'), 'SQL', ...from(QUIZ, 'PHP', 'JavaScript'), 'Bash'],
  },
  {
    label: 'Computer science & algorithms',
    items: [
      'Algorithms and data structures',
      'Operating systems',
      'Computer architecture',
      'Computer networks',
      'Parallel programming and HPC',
      'Concurrency',
    ],
  },
  {
    label: 'Mathematics & statistics',
    items: [
      'Linear algebra',
      'Calculus',
      'Probability and statistics',
      ...from(MAINTENANCE, 'Model evaluation and calibration'),
    ],
  },
  {
    label: 'Machine learning & deep learning',
    items: [
      ...from(MAINTENANCE, 'scikit-learn', 'XGBoost', 'SHAP', 'Imbalanced classification'),
      ...from(INSPECTION, 'PyTorch', 'Torchvision', 'Transfer learning', 'Anomaly detection', 'OpenCV'),
    ],
  },
  {
    label: 'Applied AI & LLM engineering',
    items: [
      ...from(
        DOCUMENTS,
        'Retrieval-augmented generation',
        'Embeddings and vector search',
        'Hybrid retrieval and reranking',
        'Hugging Face Transformers',
        'LLM evaluation',
      ),
    ],
  },
  {
    label: 'AI systems & infrastructure',
    items: [
      ...from(MAINTENANCE, 'FastAPI model serving'),
      ...from(SERVING, 'ONNX and ONNX Runtime', 'Quantization', 'Latency and throughput benchmarking'),
    ],
  },
  {
    label: 'Software engineering',
    items: [
      ...from([ARCHIVE, QUIZ], 'Modular architecture', 'Automated testing'),
      ...from(QUIZ, 'REST API design', 'Design patterns'),
      ...from([ARCHIVE, QUIZ], 'Relational databases (MySQL, SQLite)'),
    ],
  },
  {
    label: 'Tools & technologies',
    items: [
      'Linux',
      'Git',
      'Docker',
      'GCC',
      'CMake',
      ...from(ARCHIVE, '.NET', 'Avalonia', 'Tesseract OCR'),
      ...from([HARDENING, LOGS], 'systemd', 'OpenSSH', 'auditd'),
    ],
  },
];

export const education = [
  {
    title: 'Computer Science',
    place: 'University of Parma',
    subjects: [
      'Artificial intelligence',
      'Algorithms and data structures',
      'Parallel programming and HPC',
      'Software engineering',
      'Operating systems',
      'Computer architecture',
      'Computer networks',
      'Databases',
    ],
  },
  {
    title: 'Diploma in Electrotechnics and Electronics',
    place: 'IIS Janello Torriani, Cremona',
    subjects: ['Electrical engineering', 'DC and AC machines', 'Relay logic', 'Wiring'],
  },
] as const;

export const experience = [
  {
    title: 'Work placement, electrical installations',
    place: 'GEAR Impianti Elettrici',
    detail:
      'Residential installations on real sites: wiring, repairs, photovoltaic systems, automatic gates and antennas.',
  },
] as const;
