// Every internal link goes through url(), so the site works both at the root of a domain and
// under a sub-path, as on a GitHub Pages project site (/simone-anselmi/). The prefix comes from
// `base` in astro.config.mjs: with a custom domain, set `base: '/'` and nothing else changes.

const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

/**
 * Root-relative path ("/projects/") to the path the browser must request.
 * External URLs, `mailto:` links, anchors and already-prefixed paths are returned unchanged,
 * so applying it twice is harmless.
 */
export function url(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (base && (path === base || path.startsWith(`${base}/`))) return path;
  return `${base}${path}`;
}

/** Applies url() to the root-relative links of rendered Markdown, which cannot call it itself. */
export function withBase(html: string): string {
  return html.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (_match, attribute: string, path: string) => `${attribute}="${url(path)}"`);
}
