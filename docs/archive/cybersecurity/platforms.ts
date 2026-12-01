// Wargame and CTF platforms. A wargame's `platform` frontmatter field names one of these keys;
// the wargames page groups write-ups by platform in this order. A platform missing from this
// list still works: its wargames are shown under the plain platform name, after the known ones.

export interface Platform {
  name: string;
  url: string;
  description: string;
}

export const platforms: readonly Platform[] = [
  {
    name: 'OverTheWire',
    url: 'https://overthewire.org/wargames/',
    description:
      'Progressive wargames on intentionally vulnerable servers. Every level hides the credentials for the next one behind a specific weakness, from shell fundamentals to memory corruption.',
  },
];
