import { link } from '../site.js';
import { Arrow } from '../components/Icons.jsx';

const GO = [['Download ZeroOne for my phone', '/download/'], ['Install or update', '/wiki/install/'], ['Browse all guides', '/wiki/'], ['See every feature', '/features/']];

export const Page = () => (
  <section class="page tint lost">
    <div class="wrap">
      <div class="four04" aria-hidden="true">
        <span>4</span>
        <svg viewBox="0 0 260 400"><defs><mask id="gap404" maskUnits="userSpaceOnUse" x="-120" y="-40" width="500" height="480"><path fill="#fff" d="M-120-40h500v480h-500z" /><path fill="#000" d="M-90 376L350-64v92L-90 468z" /></mask></defs>
          <rect x="29" y="29" width="202" height="342" rx="101" fill="none" stroke="currentColor" stroke-width="58" mask="url(#gap404)" /><path class="cut" d="M-90 392L350-48v60L-90 452z" /></svg>
        <span>4</span>
      </div>
      <h1>This page isn’t here</h1>
      <p class="lede">The link may be old. One of these probably has what you need.</p>
      <div class="lost-go">{GO.map(([label, href]) => <a key={href} class="more" href={link(href)}>{label} <Arrow size={18} /></a>)}</div>
    </div>
  </section>
);

export const meta = { title: 'Page not found', description: 'This page does not exist.', lost: true };
