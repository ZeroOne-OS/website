// Writes one static HTML file per route into dist/, from the client build's index.html and the
// server build in .ssr/. Each page links the styles and scripts of its own chunks, found in Vite's
// manifest. Also writes sitemap.xml, robots.txt and .nojekyll for GitHub Pages.
import { copyFileSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssr = join(root, '.ssr');
const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://zeroone-os.github.io').replace(/\/$/, '');
const BASE = `${(process.env.BASE_PATH || '/').replace(/\/+$/, '')}/`;

const { render, routes } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));

/** A chunk with everything it imports, except what the template already links. */
function chunks(keys, seen = new Map()) {
  for (const k of keys) {
    const c = manifest[k];
    if (!c || seen.has(k)) continue;
    seen.set(k, c);
    chunks(c.imports || [], seen);
  }
  return seen;
}
const linked = (file) => template.includes(file);
function assets(files) {
  const list = [...chunks(files).values()];
  const css = [...new Set(list.flatMap((c) => c.css || []))].filter((f) => !linked(f));
  const js = [...new Set(list.map((c) => c.file))].filter((f) => f.endsWith('.js') && !linked(f));
  return [...css.map((f) => `<link rel="stylesheet" crossorigin href="${BASE}${f}">`), ...js.map((f) => `<link rel="modulepreload" crossorigin href="${BASE}${f}">`)];
}
// The two fonts every page starts with, so headings do not jump when they arrive.
const fonts = ['anybody/files/anybody-latin-wdth-normal.woff2', 'plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2']
  .map((f) => manifest[Object.keys(manifest).find((k) => k.endsWith(f))]?.file).filter(Boolean)
  .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${BASE}${f}">`);
// Browsers that support it fetch a page when the pointer rests on its link.
const rules = `<script type="speculationrules">${JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: `${BASE}*` }, { not: { href_matches: '*\\?*' } }] }, eagerness: 'moderate' }] })}</script>`;

for (const url of routes) {
  const { html, head, files, kind } = await render(url);
  const page = template
    .replace('<!--app-head-->', () => [head, ...fonts, ...assets(files), rules].join('\n'))
    .replace('<!--app-html-->', () => html)
    .replace('<html lang="en"', kind ? `<html lang="en" class="${kind}"` : '<html lang="en"');
  const file = url.endsWith('.html') ? join(dist, url) : join(dist, url, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page);
}

// The fonts under names that never change, for the release folders on cdn.zerooneos.org.
mkdirSync(join(dist, 'assets/fonts'), { recursive: true });
for (const [name, axis] of [['anybody', 'wdth'], ['plus-jakarta-sans', 'wght'], ['jetbrains-mono', 'wght']]) {
  copyFileSync(join(root, `node_modules/@fontsource-variable/${name}/files/${name}-latin-${axis}-normal.woff2`), join(dist, `assets/fonts/${name}.woff2`));
}

const urls = routes.filter((u) => u !== '/404.html');
writeFileSync(join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>\n`).join('') + '</urlset>\n');
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFileSync(join(dist, '.nojekyll'), '');
rmSync(join(dist, '.vite'), { recursive: true, force: true });
rmSync(ssr, { recursive: true, force: true });
console.log(`prerendered ${routes.length} pages into dist/ (${SITE_URL})`);
