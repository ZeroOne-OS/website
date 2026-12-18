import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { link, REPO_URL } from '../site.js';
import { wiki, searchIndex } from '../content.js';
import { Search as SearchIcon, External } from './Icons.jsx';

function WikiSearch() {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const words = t.split(/\s+/);
    return searchIndex
      .map((r) => {
        const hay = `${r.title} ${r.section} ${r.text}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return null;
        return { ...r, score: r.title.toLowerCase().startsWith(t) ? 0 : r.title.toLowerCase().includes(t) ? 1 : 2 };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score)
      .slice(0, 8);
  }, [q]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && results[sel]) location.href = link(results[sel].url);
    else if (e.key === 'Escape') { setQ(''); input.current.blur(); }
  };

  return (
    <div class="wsearch">
      <label class="wsearch-box">
        <SearchIcon size={15} />
        <span class="sr">Search the wiki</span>
        <input ref={input} type="search" placeholder="Search the wiki" value={q} autocomplete="off"
          role="combobox" aria-expanded={results.length > 0} aria-controls="wsearch-list"
          onInput={(e) => { setQ(e.currentTarget.value); setSel(0); }} onKeyDown={onKeyDown} />
        <kbd>/</kbd>
      </label>
      {q.trim() && (
        <ul id="wsearch-list" class="wsearch-list" role="listbox">
          {results.length ? results.map((r, i) => (
            <li key={r.url} role="option" aria-selected={i === sel}>
              <a href={link(r.url)} class={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)}>
                <b>{r.title}</b><span>{r.section}</span>
              </a>
            </li>
          )) : <li class="wsearch-empty">No results for “{q.trim()}”</li>}
        </ul>
      )}
    </div>
  );
}

function Sidebar({ current }) {
  const [open, setOpen] = useState(false);
  const groups = [];
  for (const p of wiki) {
    if (!groups.length || groups[groups.length - 1].name !== p.group) groups.push({ name: p.group, pages: [] });
    groups[groups.length - 1].pages.push(p);
  }
  return (
    <aside class={`side${open ? ' open' : ''}`} aria-label="Wiki">
      <button class="wiki-menu" type="button" aria-expanded={open} aria-controls="wiki-navigation" onClick={() => setOpen(!open)}>
        <span>Browse documentation</span><span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div id="wiki-navigation" class="side-inner">
        {groups.map((g) => (
          <div key={g.name}>
            <p class="side-group">{g.name}</p>
            <ul>
              {g.pages.map((p) => (
                <li key={p.url}><a href={link(p.url)} aria-current={p.url === current.url ? 'page' : undefined}>{p.short}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}

function Toc({ headings }) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const seen = new Set();
    const ids = headings.map((h) => h.id);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      const first = ids.find((id) => seen.has(id));
      if (first) setActive(first);
    }, { rootMargin: '-80px 0px -65% 0px' });
    ids.forEach((id) => { const h = document.getElementById(id); h && io.observe(h); });
    return () => io.disconnect();
  }, [headings]);
  if (headings.length < 2) return null;
  return (
    <nav class="toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {headings.map((h) => (
          <li key={h.id} class={`l${h.level}`}><a href={`#${h.id}`} class={active === h.id ? 'active' : ''}>{h.text}</a></li>
        ))}
      </ul>
    </nav>
  );
}

function Pager({ current }) {
  const i = wiki.findIndex((p) => p.url === current.url);
  const prev = wiki[i - 1], next = wiki[i + 1];
  return (
    <nav class="pager" aria-label="Wiki pages">
      {prev ? <a class="pager-prev" href={link(prev.url)}><span>← Previous</span>{prev.short}</a> : <span />}
      {next ? <a class="pager-next" href={link(next.url)}><span>Next →</span>{next.short}</a> : <span />}
    </nav>
  );
}

/** Sidebar, article and "On this page" around a wiki page. */
export function WikiShell({ page, children }) {
  const edit = `${REPO_URL}/edit/main/${page.file}`;
  return (
    <>
      <div class="wiki-bar">
        <div class="wrap wiki-bar-inner">
          <a href={link('/wiki/')}>Documentation</a>
          <WikiSearch />
        </div>
      </div>
      <div class="wiki">
        <Sidebar current={page} />
        <article class="doc">
          {page.url !== '/wiki/' && (
            <p class="crumbs"><a href={link('/wiki/')}>Wiki</a><span>/</span>{page.group}<span>/</span><b>{page.short}</b></p>
          )}
          {children}
          <Pager current={page} />
          <p class="edit"><a href={edit}>Edit this page on GitHub<External /></a></p>
        </article>
        <div class="toc-col"><Toc headings={page.headings} /></div>
      </div>
    </>
  );
}
