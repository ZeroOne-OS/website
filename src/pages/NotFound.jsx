import { link } from '../site.js';
import { Arrow } from '../components/Icons.jsx';

const GO = [['Download ZeroOne for my phone', '/download/'], ['Install or update', '/wiki/install/'], ['Browse all guides', '/wiki/']];

export const NotFound = () => (
  <section class="page wrap lost">
    <h1>This page isn’t here</h1>
    <p class="lede">The link may be old. One of these probably has what you need:</p>
    {GO.map(([label, href]) => <a key={href} class="more" href={link(href)}>{label} <Arrow size={18} /></a>)}
  </section>
);

export const notFoundMeta = { title: 'Page not found', description: 'This page does not exist.' };
