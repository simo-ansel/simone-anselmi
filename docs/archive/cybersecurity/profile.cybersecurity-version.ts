// Single source of truth for personal data, shared by the home page, the CV and the page metadata.
// Keep it timeless: no dates, no "currently", no availability or job-search status.
// List only skills that a project, a wargame write-up or coursework can back up in an interview.

export const profile = {
  name: 'Simone Anselmi',
  role: 'Cybersecurity · Computer Science',
  headline: 'Securing Linux systems by understanding how they are attacked.',
  intro:
    'I build tools that harden and monitor Linux servers, and I practise offensive security across web applications, binaries and cryptography, to know exactly what those defences are up against.',
  /** Default meta description for search engines and link previews. */
  description:
    'Simone Anselmi, cybersecurity: open-source tools for Linux hardening and security monitoring, and write-ups of offensive security wargames covering web exploitation, binary exploitation, reverse engineering and cryptanalysis.',
  /** Professional summary at the top of the CV. */
  summary:
    'Computer Science background at the University of Parma, focused on cybersecurity. I build open-source Bash tools that harden Linux servers and monitor their security events, and I train on offensive security wargames covering web application vulnerabilities, binary exploitation, reverse engineering and classical cryptanalysis. Every exercise is documented as a write-up: the vulnerability, the exploitation path and the defensive lesson.',
  email: 'simone.anse@gmail.com',
  github: 'https://github.com/simo-ansel',
  githubHandle: 'simo-ansel',
  linkedin: 'https://www.linkedin.com/in/simo-anselmi/',
  linkedinHandle: 'simo-anselmi',
  location: 'Italy',
  languages: 'Italian (native), English (working)',
} as const;

/** About section of the home page. */
export const about = {
  lede: 'Good defence starts with knowing the attack.',
  paragraphs: [
    'My work sits on both sides of Linux security. On the defensive side I build tools that harden servers and watch their logs. On the offensive side I work through wargames covering web applications, memory corruption, reverse engineering and classical cryptography, and write up each one.',
    'The two feed each other. Exploiting a SUID binary or a predictable session ID shows exactly which control would have stopped it; building those controls shows how hard they are to get right without breaking the system they protect.',
    'The foundation is computer science: operating systems, computer networks, computer architecture and databases, the layers every attack and every defence ultimately runs on.',
  ],
} as const;

export const principles = [
  {
    title: 'Learn the attack first',
    text: 'Every control I configure answers a technique I have practised against. A defence is only as good as the threat model behind it.',
  },
  {
    title: 'Change systems safely',
    text: 'Check before acting, validate before applying, keep a way back. A hardening step that can lock you out is a liability, not a control.',
  },
  {
    title: 'Signal over noise',
    text: 'An alert that fires every hour gets ignored. Monitoring should surface what needs a human and stay quiet otherwise.',
  },
  {
    title: 'Explain the why',
    text: 'A write-up records the vulnerability, the exploitation path and the fix, not just the answer. Understanding is what transfers to the next target.',
  },
] as const;

/** Skills and tools. Each row is backed by the projects, the wargame write-ups or coursework. */
export const skills: ReadonlyArray<{ label: string; items: readonly string[] }> = [
  {
    label: 'Linux security',
    items: [
      'OpenSSH hardening',
      'SSH certificate authorities',
      'firewalld and UFW',
      'Fail2Ban',
      'auditd',
      'Kernel hardening (sysctl)',
      'Log analysis (journald, auth logs, auditd)',
      'systemd',
    ],
  },
  {
    label: 'Web application security',
    items: [
      'SQL injection (classic, boolean and time-based blind)',
      'Command injection',
      'File inclusion and log poisoning',
      'File upload bypasses',
      'Session management flaws',
      'Insecure deserialization',
      'PHP type juggling',
    ],
  },
  {
    label: 'Exploitation & reversing',
    items: [
      'Stack buffer overflows',
      'Shellcode and NOP sleds',
      'x86 assembly',
      'GDB',
      'ltrace and strings',
      'SUID privilege escalation',
      'Symlink and TOCTOU attacks',
    ],
  },
  {
    label: 'Cryptanalysis',
    items: ['Frequency analysis', 'Vigenère and Kasiski examination', 'Known- and chosen-plaintext attacks', 'XOR keystream recovery'],
  },
  {
    label: 'Networking',
    items: ['TCP/IP', 'TLS', 'SSH', 'nmap', 'netcat', 'openssl s_client'],
  },
  {
    label: 'Programming',
    items: ['Bash', 'Python', 'C', 'C++', 'SQL', 'PHP'],
  },
  {
    label: 'Tools',
    items: ['Burp Suite', 'curl', 'Git', 'Docker', 'ShellCheck', 'cron'],
  },
];

export const education = [
  {
    title: 'Computer Science',
    place: 'University of Parma',
    subjects: [
      'Operating systems',
      'Computer networks',
      'Computer architecture',
      'Databases',
      'Software engineering',
      'Algorithms and data structures',
      'Parallel programming',
    ],
  },
  {
    title: 'Diploma in Electrotechnics and Electronics',
    place: 'IIS Janello Torriani, Cremona',
    subjects: ['Electrical engineering', 'Electronics', 'Relay logic', 'Wiring'],
  },
] as const;

export const experience = [
  {
    title: 'Work placement, electrical installations',
    place: 'GEAR Impianti Elettrici',
    detail: 'Residential installations on real sites: wiring, repairs, photovoltaic systems, automatic gates and antennas.',
  },
] as const;
