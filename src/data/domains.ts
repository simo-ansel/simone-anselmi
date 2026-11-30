// Security domains: the shared vocabulary that links projects and wargames to skills.
// Every project and wargame lists the domains it gives evidence for (`domains` in its
// frontmatter); the coverage matrix on the home page is built from those lists, so it
// updates by itself when content is added. The order here is the display order.

export const DOMAIN_IDS = ['hardening', 'monitoring', 'linux', 'network', 'web', 'exploitation', 'crypto'] as const;

export type DomainId = (typeof DOMAIN_IDS)[number];

export interface Domain {
  id: DomainId;
  label: string;
  description: string;
}

const definitions: Record<DomainId, Omit<Domain, 'id'>> = {
  hardening: {
    label: 'System hardening',
    description: 'Secure baselines for Linux servers: SSH, firewall, kernel parameters and audit rules, applied without breaking access.',
  },
  monitoring: {
    label: 'Monitoring & detection',
    description: 'Collecting security events from system logs and alerting only on what needs a human.',
  },
  linux: {
    label: 'Linux & privilege escalation',
    description: 'Permissions, SUID binaries, cron jobs and restricted shells, and how local access turns into higher privileges.',
  },
  network: {
    label: 'Networking & protocols',
    description: 'TCP services, TLS, port scanning and SSH, seen from both the client and the server side.',
  },
  web: {
    label: 'Web application security',
    description: 'Injection, file inclusion, broken session management, insecure deserialization and other server-side flaws.',
  },
  exploitation: {
    label: 'Reverse engineering & exploitation',
    description: 'Reading binaries with GDB and ltrace, and turning memory-corruption bugs into code execution.',
  },
  crypto: {
    label: 'Cryptography & cryptanalysis',
    description: 'Why encodings, repeating keys and weak keystreams fail, and the attacks that break them.',
  },
};

export const domains: readonly Domain[] = DOMAIN_IDS.map((id) => ({ id, ...definitions[id] }));

export const domainLabel = (id: DomainId): string => definitions[id].label;
