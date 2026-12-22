import { useEffect, useRef, useState } from 'preact/hooks';
import { link, REPO_URL } from '../site.js';
import { wiki } from '../content.js';
import { Chevron, External } from './Icons.jsx';

const GROUPS = [];
for (const p of wiki) {
  if (GROUPS.at(-1)?.name !== p.group) GROUPS.push({ name: p.group, pages: [] });
  GROUPS.at(-1).pages.push(p);
}

const Pages = ({ current }) => GROUPS.map((g) => (
  <section key={g.name}>
    <h2>{g.name}</h2>
    {g.pages.map((p) => <a key={p.url} href={link(p.url)} aria-current={p.url === current.url ? 'page' : undefined}>{p.short}</a>)}
  </section>
));

/** The heading being read, for the "On this page" list. */
function useActive(headings) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      const first = headings.find((h) => seen.has(h.id));
      if (first) setActive(first.id);
    }, { rootMargin: '-72px 0px -65% 0px' });
    headings.forEach((h) => { const el = document.getElementById(h.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [headings]);
  return active;
}

const Toc = ({ headings, active }) => headings.map((h) => (
  <a key={h.id} href={`#${h.id}`} class={h.level === 3 ? 'sub' : ''} aria-current={active === h.id ? 'true' : undefined}>{h.text}</a>
));

/** Phone and tablet: sections of this page and all guides, in one bar under the header. */
function Contents({ page, active }) {
  const box = useRef(null);
  const now = page.headings.find((h) => h.id === active);
  useEffect(() => {
    const close = (e) => { if (box.current?.open && !box.current.contains(e.target)) box.current.open = false; };
    addEventListener('click', close);
    return () => removeEventListener('click', close);
  }, []);
  return (
    <details class="contents" ref={box} onClick={(e) => { if (e.target.closest('a')) box.current.open = false; }}>
      <summary><span>{now ? now.text : page.short}</span><small>Contents</small><Chevron size={18} /></summary>
      <div>
        {page.headings.length > 1 && <section><h2>On this page</h2><Toc headings={page.headings} active={active} /></section>}
        <Pages current={page} />
      </div>
    </details>
  );
}

function Pager({ current }) {
  const i = wiki.findIndex((p) => p.url === current.url);
  const prev = wiki[i - 1];
  const next = wiki[i + 1];
  return (
    <nav class="pager" aria-label="Previous and next guide">
      {prev && <a href={link(prev.url)}><span>Previous</span>{prev.short}</a>}
      {next && <a class="next" href={link(next.url)}><span>Next</span>{next.short}</a>}
    </nav>
  );
}

/** Guide list, article and "On this page". */
export function WikiShell({ page, children }) {
  const active = useActive(page.headings);
  return (
    <>
      <Contents page={page} active={active} />
      <div class="wrap wiki">
        <nav class="side" aria-label="Guides"><Pages current={page} /></nav>
        <article class="doc">
          {children}
          <p class="edit"><a href={`${REPO_URL}/edit/main/${page.file}`}>Edit this page on GitHub <External /></a></p>
          <Pager current={page} />
        </article>
        <nav class="toc" aria-label="On this page">
          {page.headings.length > 1 && <><h2>On this page</h2><Toc headings={page.headings} active={active} /></>}
        </nav>
      </div>
    </>
  );
}
