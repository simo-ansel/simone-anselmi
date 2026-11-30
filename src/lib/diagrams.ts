// SVG diagrams and illustrations live in src/assets/diagrams/ and are inlined into the page
// instead of being loaded with <img>: inline SVG uses the site's fonts and CSS variables,
// so every figure follows the light/dark palette and stays sharp at any size.

const files = import.meta.glob<string>('../assets/diagrams/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const diagrams = new Map(
  Object.entries(files).map(([path, svg]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg'.length), svg]),
);

export function getDiagram(name: string): string {
  const svg = diagrams.get(name);
  if (!svg) throw new Error(`Unknown diagram "${name}": expected src/assets/diagrams/${name}.svg`);
  return svg.replace(/^\s*(<\?xml[^>]*>)?\s*/, '').trim();
}

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * How the root <svg> is exposed to assistive technology:
 * - `{ label }`: an image with that accessible name;
 * - `'own'`: keep the `role` and `aria-label` written in the file;
 * - `'decorative'`: hidden, e.g. a thumbnail inside a link that already names the project.
 */
export type DiagramA11y = { label: string } | 'own' | 'decorative';

export function diagramMarkup(name: string, a11y: DiagramA11y): string {
  return getDiagram(name).replace(/^<svg\b([^>]*)>/, (_match, attributes: string) => {
    let attrs = a11y === 'own' ? attributes : attributes.replace(/\s(role|aria-label|aria-hidden|focusable)="[^"]*"/g, '');
    if (!/\sclass="/.test(attrs)) attrs += ' class="dg"';
    else if (!/\sclass="[^"]*\bdg\b/.test(attrs)) attrs = attrs.replace(/\sclass="/, ' class="dg ');
    if (a11y === 'decorative') return `<svg${attrs} aria-hidden="true" focusable="false">`;
    if (a11y === 'own') return `<svg${attrs}>`;
    return `<svg${attrs} role="img" aria-label="${escapeAttribute(a11y.label)}">`;
  });
}

/**
 * Case studies are plain Markdown, which cannot import components. A diagram is placed with
 *   <figure data-diagram="name">
 *   <figcaption>Fig. 2 · Caption text.</figcaption>
 *   </figure>
 * (no blank lines inside), and this function swaps the marker for the inline SVG at page
 * render time. The SVG's own `aria-label` describes it.
 */
export function inlineDiagrams(html: string): string {
  return html.replace(
    /<figure data-diagram="([a-z0-9-]+)">/g,
    (_match, name: string) =>
      `<figure class="figure diagram" data-diagram="${name}"><div class="diagram-canvas">${diagramMarkup(name, 'own')}</div>`,
  );
}
