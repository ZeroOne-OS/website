import { useEffect, useRef, useState } from 'preact/hooks';
import { link, REPO_URL } from '../site.js';
import { wiki, legal } from 'virtual:guides';
import { useCodeCopy } from '../hooks.js';
import { Arrow, Chevron, External } from '../components/Icons.jsx';

const GUIDES = [{ name: 'Start here', pages: [{ url: '/wiki/', short: 'All guides' }] }];
for (const p of wiki) {
  if (GUIDES.at(-1).name !== p.group) GUIDES.push({ name: p.group, pages: [] });
  GUIDES.at(-1).pages.push(p);
}
const LEGAL = [{ name: 'Legal', pages: legal }];

const Pages = ({ groups, current }) => groups.map((g) => (
  <section key={g.name}>
    <h2>{g.name}</h2>
    {g.pages.map((p) => <a key={p.url} href={link(p.url)} aria-current={p.url === current.url ? 'page' : undefined}>{p.short}</a>)}
  </section>
));

/** The heading being read, for the "On this page" list. */
function useActive(headings) {
  const [active, setActive] = useState('');
  useEffect(() => {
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
function Contents({ page, groups, active }) {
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
      <div data-lenis-prevent>
        {page.headings.length > 1 && <section><h2>On this page</h2><Toc headings={page.headings} active={active} /></section>}
        <Pages groups={groups} current={page} />
      </div>
    </details>
  );
}

function Pager({ list, current }) {
  const i = list.findIndex((p) => p.url === current.url);
  const prev = list[i - 1];
  const next = list[i + 1];
  return (
    <nav class="pager" aria-label="Previous and next page">
      {prev && <a href={link(prev.url)}><Arrow size={24} /><span>Previous</span><b>{prev.short}</b></a>}
      {next && <a class="next" href={link(next.url)}><span>Next</span><b>{next.short}</b><Arrow size={24} /></a>}
    </nav>
  );
}

/** An article from src/content/. In the browser `html` is empty: hydration keeps what is on the page. */
function Html({ html, url }) {
  const ref = useRef(null);
  useCodeCopy(ref, url);
  return <div ref={ref} class="html" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Guides and legal pages: the title on the page head, then page list, article and its sections. */
export function Page({ page, html, Body }) {
  const guide = !!page.group;
  const groups = guide ? GUIDES : LEGAL;
  const active = useActive(page.headings);
  return (
    <>
      <section class="page tint slim">
        <div class="wrap">
          {guide && <nav class="crumbs" aria-label="You are here"><a href={link('/wiki/')}>Guides</a><span>{page.group}</span></nav>}
          <h1>{page.h1}</h1>
          {page.lede && <p class="lede" dangerouslySetInnerHTML={{ __html: page.lede }} />}
        </div>
      </section>
      <Contents page={page} groups={groups} active={active} />
      <div class="wrap wiki">
        <nav class="side" aria-label={guide ? 'Guides' : 'Legal pages'} data-lenis-prevent><Pages groups={groups} current={page} /></nav>
        <article class="doc">
          {Body ? <div class="html"><Body /></div> : <Html html={html} url={page.url} />}
          <p class="edit"><a href={`${REPO_URL}/edit/main/${page.file}`}>Edit this page on GitHub <External /></a></p>
          <Pager list={guide ? wiki : legal} current={page} />
        </article>
        <nav class="toc" aria-label="On this page" data-lenis-prevent>
          {page.headings.length > 1 && <><h2>On this page</h2><Toc headings={page.headings} active={active} /></>}
        </nav>
      </div>
    </>
  );
}
