import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { link } from '../site.js';
import { searchIndex } from '../content.js';
import { GROUPS } from '../features.js';
import { useFleet } from '../hooks.js';
import { Search as SearchIcon, Close } from './Icons.jsx';

const FEATURES = GROUPS.flatMap(([id, name, list]) => list.map(([n, d]) => ({ url: `/features/#${id}`, key: `${id}${n}`, title: n, section: name, text: d.toLowerCase() })));
const PAGES = [
  { url: '/features/', title: 'Every feature', section: 'Page', boost: 2, text: 'features list lock studio hub engine dolby island' },
  { url: '/download/', title: 'Download', section: 'Page', text: 'devices phones rom zip build checksum sha-256' },
  { url: '/changelog/', title: 'What’s new', section: 'Page', text: 'changelog release notes known issues updates' },
  { url: '/about/', title: 'About', section: 'Page', text: 'maintainers team credits donate sponsor contact telegram' },
];
const START = ['/wiki/install/', '/wiki/install/#updating', '/wiki/faq/', '/wiki/bug-reports/'];

/** Rank every page and section that contains all the words. */
function find(all, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return START.map((u) => all.find((r) => r.url === u)).filter(Boolean);
  return all.map((r) => {
    const title = r.title.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (title.startsWith(w)) score += 6;
      else if (title.includes(w)) score += 4;
      else if (r.section.toLowerCase().includes(w)) score += 2;
      else if (r.text.includes(w)) score += 1;
      else return null;
    }
    return { ...r, score: score + (r.boost || 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 9);
}

/** Site search in a dialog. Opens from the header, with "/" or with Ctrl+K. */
export function Search() {
  const { devices } = useFleet();
  const dialog = useRef(null);
  const input = useRef(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const all = useMemo(() => [
    ...devices.map((d) => ({ url: `/download/${d.codename}/`, title: d.name, section: 'Download', boost: 8, text: `${d.codename} ${d.chipset || ''} ${d.maintainer}`.toLowerCase() })),
    ...PAGES, ...searchIndex, ...FEATURES,
  ], [devices]);
  const results = useMemo(() => find(all, q), [all, q]);

  const open = () => { dialog.current.showModal(); input.current.select(); };
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing;
      if (!slash && !((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) return;
      e.preventDefault();
      if (!dialog.current.open) open();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      const i = Math.max(0, Math.min(results.length - 1, sel + step));
      setSel(i);
      dialog.current.querySelectorAll('li a')[i]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') dialog.current.querySelectorAll('li a')[sel]?.click();
  };

  return (
    <>
      <button type="button" class="find" onClick={open} aria-label="Search the site">
        <SearchIcon size={18} /><span>Search</span><kbd>/</kbd>
      </button>
      <dialog ref={dialog} class="finder" aria-label="Search the site" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div class="finder-box">
          <div class="finder-top">
            <SearchIcon size={20} />
            <input ref={input} id="site-search" type="search" placeholder="Search features, guides and downloads" autocomplete="off" value={q}
              aria-label="Search features, guides and downloads" role="combobox" aria-expanded="true" aria-controls="finder-list"
              aria-activedescendant={results[sel] ? `hit-${sel}` : undefined}
              onInput={(e) => { setQ(e.currentTarget.value); setSel(0); }} onKeyDown={onKeyDown} />
            <button type="button" class="icon-btn" onClick={() => dialog.current.close()} aria-label="Close search"><Close size={18} /></button>
          </div>
          <ul id="finder-list" role="listbox" aria-label="Results">
            {results.map((r, i) => (
              <li key={r.key || r.url} id={`hit-${i}`} role="option" aria-selected={i === sel}>
                <a href={link(r.url)} tabIndex={-1} onMouseEnter={() => setSel(i)} onClick={() => dialog.current.close()}>
                  <b>{r.title}</b><span>{r.section}</span>
                </a>
              </li>
            ))}
          </ul>
          {!results.length && <p class="finder-none">Nothing matches “{q.trim()}”. Try a shorter word, or ask in the Telegram group.</p>}
        </div>
      </dialog>
    </>
  );
}
