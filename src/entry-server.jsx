import { renderToString } from 'preact-render-to-string';
import { App, resolve, routes } from './app.jsx';
import { SITE_URL, BASE } from './site.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export { routes };

/** Render one URL to the app's HTML and the tags for <head>. */
export function render(url) {
  const r = resolve(url);
  const title = url === '/' ? r.title : `${r.title} · ZeroOne OS`;
  const canonical = SITE_URL + (r.notFound ? '/' : url);
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(r.description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(r.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${SITE_URL}/assets/brand/og.jpg">`,
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    r.notFound ? '<meta name="robots" content="noindex">' : '',
  ].filter(Boolean).join('\n');
  return { html: renderToString(<App url={url} />), head, base: BASE, page: url === '/' ? 'on-home' : r.head === false ? 'plain' : '' };
}
