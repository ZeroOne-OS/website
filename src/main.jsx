import { hydrate, render } from 'preact';
import { App, resolve } from './app.jsx';
import { routeOf } from './site.js';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './styles/site.css';
import './styles/home.css';

const root = document.getElementById('app');
const url = routeOf(location.pathname);
// The prerender writes these classes; the dev server needs them set here.
if (!root.firstElementChild) {
  const r = resolve(url);
  document.documentElement.classList.toggle('on-home', url === '/');
  document.documentElement.classList.toggle('plain', r.head === false);
}
// Prerendered pages are hydrated; the dev server sends an empty shell, so render into it.
(root.firstElementChild ? hydrate : render)(<App url={url} />, root);
