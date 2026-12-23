import { Layout } from './components/Layout.jsx';
import { WikiShell } from './components/Wiki.jsx';
import { HtmlContent } from './pages/ContentPage.jsx';
import { Home, homeMeta } from './pages/Home.jsx';
import { Features, featuresMeta } from './pages/Features.jsx';
import { Download, DeviceDownload, downloadMeta, deviceMeta } from './pages/Download.jsx';
import { Changelog, changelogMeta } from './pages/Changelog.jsx';
import { About, aboutMeta } from './pages/About.jsx';
import { Install } from './pages/Install.jsx';
import { Contributing } from './pages/Contributing.jsx';
import { NotFound, notFoundMeta } from './pages/NotFound.jsx';
import { wiki, legal } from './content.js';
import { DEVICES } from './hooks.js';

const PAGES = {
  '/': [Home, homeMeta],
  '/features/': [Features, featuresMeta],
  '/download/': [Download, downloadMeta],
  '/changelog/': [Changelog, changelogMeta],
  '/about/': [About, aboutMeta],
};
for (const d of DEVICES) PAGES[`/download/${d.codename}/`] = [() => <DeviceDownload codename={d.codename} />, deviceMeta(d)];

/** Guides written as components instead of HTML. */
const GUIDES = { '/wiki/install/': Install, '/wiki/contributing/': Contributing };

/** Every URL the prerender writes. */
export const routes = [...Object.keys(PAGES), ...wiki.map((p) => p.url), ...legal.map((p) => p.url), '/404.html'];

/** Find what a URL shows: the element and the <head> values. */
export function resolve(url) {
  if (PAGES[url]) {
    const [Page, meta] = PAGES[url];
    return { ...meta, element: <Page /> };
  }
  const w = wiki.find((p) => p.url === url);
  if (w) {
    const Guide = GUIDES[url];
    return { title: w.title, description: w.description, nav: 'wiki', head: false, element: <WikiShell page={w}>{Guide ? <Guide /> : <HtmlContent page={w} />}</WikiShell> };
  }
  const l = legal.find((p) => p.url === url);
  if (l) return { title: l.title, description: l.description, head: false, element: <HtmlContent page={l} /> };
  return { ...notFoundMeta, head: false, notFound: true, element: <NotFound /> };
}

export function App({ url }) {
  const r = resolve(url);
  return <Layout nav={r.nav}>{r.element}</Layout>;
}
