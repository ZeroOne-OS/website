// Writes one static HTML file per route into dist/, from the client build's index.html and the
// server build in .ssr/. Also writes sitemap.xml, robots.txt and .nojekyll for GitHub Pages.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssr = join(root, '.ssr');
const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://zeroone-os.github.io').replace(/\/$/, '');

const { render, routes } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

for (const url of routes) {
  const { html, head, page: kind } = render(url);
  const page = template.replace('<!--app-head-->', head).replace('<!--app-html-->', () => html)
    .replace('<html lang="en"', kind ? `<html lang="en" class="${kind}"` : '<html lang="en"');
  const file = url.endsWith('.html') ? join(dist, url) : join(dist, url, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page);
}

const urls = routes.filter((u) => u !== '/404.html');
writeFileSync(join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>\n`).join('') + '</urlset>\n');
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFileSync(join(dist, '.nojekyll'), '');
rmSync(ssr, { recursive: true, force: true });
console.log(`prerendered ${routes.length} pages into dist/ (${SITE_URL})`);
