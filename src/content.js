// Loads the HTML pages in src/content/ and the wiki index.
//
// Each file starts with a header comment (title, description, order, group, short). The wiki
// is made of these files plus the pages written as Preact components (see WIKI_COMPONENTS).

import { BASE } from './site.js';
import { contributingMeta } from './pages/contributing.meta.js';
import { installMeta } from './pages/install.meta.js';

const HEADER_RE = /^\s*<!--([\s\S]*?)-->\s*/;
const HEADING_RE = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

function parse(file, raw, prefix) {
  const meta = {};
  let body = raw;
  const m = raw.match(HEADER_RE);
  if (m) {
    for (const line of m[1].trim().split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).split('  (')[0].trim();
    }
    body = raw.slice(m[0].length);
  }
  const name = file.split('/').pop().replace(/\.html$/, '');
  const url = name === 'index' ? prefix : `${prefix}${name}/`;
  const headings = [...body.matchAll(HEADING_RE)].map(([, l, id, t]) => ({ level: +l, id, text: strip(t.replace(/<span class="badge">.*?<\/span>/g, '')) }));
  body = body
    // anchor links on headings
    .replace(HEADING_RE, (_, l, id, t) => `<h${l} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true">#</a>${t}</h${l}>`)
    // links from the site root work under the base path
    .replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE}`);
  return {
    url,
    file: file.replace(/^\.\//, 'src/'),
    title: meta.title || 'ZeroOne OS',
    short: meta.short || meta.title,
    description: meta.description || '',
    group: meta.group || '',
    order: +(meta.order || 999),
    html: body,
    headings,
  };
}

const load = (glob, prefix) => Object.entries(glob).map(([f, raw]) => parse(f, raw, prefix));

const wikiFiles = import.meta.glob('./content/wiki/*.html', { query: '?raw', import: 'default', eager: true });
const legalFiles = import.meta.glob('./content/legal/*.html', { query: '?raw', import: 'default', eager: true });

/** Wiki pages, sorted the way the sidebar shows them. */
export const wiki = [...load(wikiFiles, '/wiki/'), contributingMeta, installMeta].sort((a, b) => a.order - b.order);

/** Terms, privacy, licenses. */
export const legal = load(legalFiles, '/');

/** The words of each section, so search also finds text inside a page. */
function sections(p) {
  if (!p.html) return {};
  const parts = p.html.split(/<h[23] id="([^"]+)">/);
  const out = { '': strip(parts[0]).toLowerCase() };
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = strip(parts[i + 1]).toLowerCase();
  return out;
}

/** Search index: every guide and its sections. */
export const searchIndex = wiki.flatMap((p) => {
  const text = sections(p);
  return [
    { url: p.url, title: p.title, section: p.group, text: `${p.description} ${text[''] || ''}`.toLowerCase() },
    ...p.headings.map((h) => ({ url: `${p.url}#${h.id}`, title: h.text, section: p.short, text: text[h.id] || '' })),
  ];
});
