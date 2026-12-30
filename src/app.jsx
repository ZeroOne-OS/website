import { Layout } from './components/Layout.jsx';
import { DEVICES } from './hooks.js';
import { brandsOf } from './devices.js';
import { wiki, legal } from 'virtual:guides';

// Every page is its own chunk. The prerender links the chunk and its styles in the page that needs
// them, so nobody downloads the scroll scenes to read a guide.
const PAGES = {
  '/': ['Home', () => import('./pages/Home.jsx')],
  '/features/': ['Features', () => import('./pages/Features.jsx')],
  '/download/': ['Download', () => import('./pages/Download.jsx')],
  '/changelog/': ['Changelog', () => import('./pages/Changelog.jsx')],
  '/about/': ['About', () => import('./pages/About.jsx')],
  '/wiki/': ['Guides', () => import('./pages/Guides.jsx')],
  '/404.html': ['NotFound', () => import('./pages/NotFound.jsx')],
};
for (const b of brandsOf(DEVICES)) if (b.count) PAGES[`/download/${b.id}/`] = [...PAGES['/download/'], { brand: b.id }];
for (const d of DEVICES) PAGES[`/download/${d.codename}/`] = [...PAGES['/download/'], { codename: d.codename }];

/** Guides and legal pages share one shell; two guides are components instead of HTML. */
const shell = () => import('./pages/Article.jsx');
const OWN = {
  '/wiki/install/': ['Install', () => import('./pages/Install.jsx')],
  '/wiki/contributing/': ['Contributing', () => import('./pages/Contributing.jsx')],
};

/** Every URL the prerender writes. */
export const routes = [...Object.keys(PAGES), ...wiki.map((p) => p.url), ...legal.map((p) => p.url)];

/**
 * Load what a URL shows: { meta, element, files }. `files` are the source modules of its chunks.
 * `html` holds the articles; in the browser they are already in the page, so it stays empty there.
 */
export async function load(url, html = {}) {
  const page = wiki.find((p) => p.url === url) || legal.find((p) => p.url === url);
  if (page && !PAGES[url]) {
    const own = OWN[url];
    const [{ Page }, body] = await Promise.all([shell(), own?.[1]()]);
    return {
      meta: { title: page.title, description: page.description, nav: page.group ? 'wiki' : '' },
      element: <Page page={page} html={html[url] || ''} Body={body?.Page} />,
      files: ['src/pages/Article.jsx', ...(own ? [`src/pages/${own[0]}.jsx`] : [])],
    };
  }
  const [name, get, props = {}] = PAGES[url] || PAGES['/404.html'];
  const { Page, meta } = await get();
  return { meta: typeof meta === 'function' ? meta(props) : meta, element: <Page {...props} />, files: [`src/pages/${name}.jsx`] };
}

export const App = ({ page }) => <Layout nav={page.meta.nav}>{page.element}</Layout>;
