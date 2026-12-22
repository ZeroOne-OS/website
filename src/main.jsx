import { hydrate, render } from 'preact';
import { App } from './app.jsx';
import { routeOf } from './site.js';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './styles/site.css';

const root = document.getElementById('app');
const url = routeOf(location.pathname);
// Prerendered pages are hydrated; the dev server sends an empty shell, so render into it.
(root.firstElementChild ? hydrate : render)(<App url={url} />, root);
