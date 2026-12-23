import { renderToString } from 'preact-render-to-string';
import { html } from 'virtual:guides/html';
import { App, load, routes } from './app.jsx';
import { SITE_URL } from './site.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export { routes };

/** Render one URL: the app's HTML, the tags for <head>, the class on <html>, and its source files. */
export async function render(url) {
  const page = await load(url, html);
  const { meta, files } = page;
  const title = url === '/' ? meta.title : `${meta.title} · ZeroOne OS`;
  const canonical = SITE_URL + (meta.lost ? '/' : url);
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${SITE_URL}/assets/brand/og.jpg">`,
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    meta.lost ? '<meta name="robots" content="noindex">' : '',
  ].filter(Boolean).join('\n');
  return { html: renderToString(<App page={page} />), head, files, kind: url === '/' ? 'on-home' : '' };
}
