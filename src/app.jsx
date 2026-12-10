import { Layout } from './components/Layout.jsx';
import { WikiShell } from './components/Wiki.jsx';
import { HtmlContent } from './pages/ContentPage.jsx';
import { Home, homeMeta } from './pages/Home.jsx';
import { Download, downloadMeta } from './pages/Download.jsx';
import { About, aboutMeta } from './pages/About.jsx';
import { Contributing } from './pages/Contributing.jsx';
import { NotFound, notFoundMeta } from './pages/NotFound.jsx';
import { wiki, legal } from './content.js';

const PAGES = {
  '/': [Home, homeMeta],
  '/download/': [Download, downloadMeta],
  '/about/': [About, aboutMeta],
};

/** Every URL the prerender writes. */
export const routes = [...Object.keys(PAGES), ...wiki.map((p) => p.url), ...legal.map((p) => p.url), '/404.html'];

/** Find what a URL shows: the element and the <head> values. */
export function resolve(url) {
  if (PAGES[url]) {
    const [Page, meta] = PAGES[url];
    return { ...meta, layout: 'page', element: <Page /> };
  }
  const w = wiki.find((p) => p.url === url);
  if (w) {
    const body = w.html ? <HtmlContent page={w} /> : <Contributing />;
    return { title: w.title, description: w.description, nav: url === '/wiki/contributing/' ? 'contribute' : 'wiki', layout: 'wiki', element: <WikiShell page={w}>{body}</WikiShell> };
  }
  const l = legal.find((p) => p.url === url);
  if (l) return { title: l.title, description: l.description, layout: 'page', element: <HtmlContent page={l} /> };
  return { ...notFoundMeta, layout: 'page', notFound: true, element: <NotFound /> };
}

export function App({ url }) {
  const r = resolve(url);
  return <div class={`layout-${r.layout}`}><Layout nav={r.nav}>{r.element}</Layout></div>;
}
