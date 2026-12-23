import { hydrate, render } from 'preact';
import { App, load } from './app.jsx';
import { routeOf } from './site.js';
import { smoothWheel } from './scroll.js';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './styles/site.css';

const root = document.getElementById('app');
const url = routeOf(location.pathname);

// Prerendered pages are hydrated. The dev server sends an empty shell, so render into it, with the
// articles that the prerender would have put in the page.
if (root.firstElementChild) {
  load(url).then((page) => hydrate(<App page={page} />, root));
} else if (import.meta.env.DEV) {
  const { html } = await import('virtual:guides/html');
  document.documentElement.classList.toggle('on-home', url === '/');
  render(<App page={await load(url, html)} />, root);
}

// The glide of the mouse wheel is an extra: it loads once the page is up.
(window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => smoothWheel(), { timeout: 1500 });
