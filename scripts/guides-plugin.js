// Turns the HTML files in src/content/ into modules, so the browser only gets what it needs:
//
//   virtual:guides          titles, groups and headings of every guide and legal page (small)
//   virtual:guides/html     the articles; used by the prerender, the browser reads them from the page
//   virtual:guides/search   the words of every section; loaded when search opens
//
// Each file starts with a header comment (title, description, order, group, short), followed by an
// <h1> and a <p class="lede"> that the page head shows. Guides written as components have their
// entry in src/pages/*.meta.js.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const HEADER = /^\s*<!--([\s\S]*?)-->\s*/;
const HEADING = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

function parse(dir, file, prefix, base) {
  const raw = readFileSync(join(dir, file), 'utf8');
  const meta = {};
  const m = raw.match(HEADER);
  for (const line of (m?.[1] || '').trim().split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).split('  (')[0].trim();
  }
  let body = raw.slice(m?.[0].length || 0);
  const take = (re) => { const x = body.match(re); if (!x) return ''; body = body.replace(x[0], ''); return x[1].trim(); };
  const rebase = (s) => s.replace(/\b(href|src)="\/(?!\/)/g, `$1="${base}`);   // links from the site root
  const h1 = strip(take(/<h1>([\s\S]*?)<\/h1>/)) || meta.title;
  const lede = rebase(take(/<p class="lede">([\s\S]*?)<\/p>/));
  const name = file.replace(/\.html$/, '');
  const headings = [...body.matchAll(HEADING)].map(([, l, id, t]) => ({ level: +l, id, text: strip(t.replace(/<span class="badge">.*?<\/span>/g, '')) }));
  const html = rebase(body)
    .replace(HEADING, (_, l, id, t) => `<h${l} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${t}</h${l}>`)
    .replace(/<table>/g, '<div class="table-box"><table>').replace(/<\/table>/g, '</table></div>');
  return {
    html,
    meta: {
      url: `${prefix}${name}/`, file: `src/content/${prefix === '/' ? 'legal' : 'wiki'}/${file}`, h1, lede,
      title: meta.title, short: meta.short || meta.title, description: meta.description || '', group: meta.group || '', order: +(meta.order || 999), headings,
    },
  };
}

/** The words of each section, so search also finds text inside a page. */
function words({ meta, html }) {
  const parts = (html || '').split(/<h[23] id="([^"]+)">/);
  const out = { '': `${meta.description} ${strip(parts[0])}`.toLowerCase() };
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = strip(parts[i + 1].replace(/^<a class="anchor".*?<\/a>/, '')).toLowerCase();
  return [
    { url: meta.url, title: meta.title, section: meta.group, text: out[''] },
    ...meta.headings.map((h) => ({ url: `${meta.url}#${h.id}`, title: h.text, section: meta.short, text: out[h.id] || '' })),
  ];
}

export function guides() {
  let root, base;
  const all = async () => {
    const read = (kind, prefix) => {
      const dir = resolve(root, 'src/content', kind);
      return readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => parse(dir, f, prefix, base));
    };
    const pages = resolve(root, 'src/pages');
    const own = await Promise.all(readdirSync(pages).filter((f) => f.endsWith('.meta.js')).map(async (f) => ({ meta: (await import(pathToFileURL(join(pages, f)).href)).default })));
    return { wiki: [...read('wiki', '/wiki/'), ...own].sort((a, b) => a.meta.order - b.meta.order), legal: read('legal', '/') };
  };
  const out = (name, v) => `export const ${name} = ${JSON.stringify(v)};\n`;
  return {
    name: 'zeroone-guides',
    configResolved(c) { root = c.root; base = c.base; },
    resolveId: (id) => (id.startsWith('virtual:guides') ? `\0${id}` : null),
    async load(id) {
      if (!id.startsWith('\0virtual:guides')) return null;
      const { wiki, legal } = await all();
      if (id.endsWith('/html')) return out('html', Object.fromEntries([...wiki, ...legal].filter((p) => p.html).map((p) => [p.meta.url, p.html])));
      if (id.endsWith('/search')) return out('index', [...wiki, ...legal.map((p) => ({ ...p, meta: { ...p.meta, group: 'Legal' } }))].flatMap(words));
      return out('wiki', wiki.map((p) => p.meta)) + out('legal', legal.map((p) => p.meta));
    },
    configureServer(server) {
      server.watcher.on('change', (f) => {
        if (!f.includes('/src/content/') && !f.endsWith('.meta.js')) return;
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
