import { useEffect, useState } from 'preact/hooks';
import { link } from '../site.js';
import { GROUPS, TOTAL } from '../features.js';
import * as I from '../components/Icons.jsx';

export function Page() {
  const [q, setQ] = useState('');
  const [any, setAny] = useState(false);     // only what works on every phone
  const [now, setNow] = useState('');
  const t = q.trim().toLowerCase();
  const groups = GROUPS.map(([id, name, line, list]) => {
    const hit = name.toLowerCase().includes(t);
    return [id, name, line, list.filter(([n, d, hw]) => !(any && hw) && (hit || `${n} ${d}`.toLowerCase().includes(t)))];
  }).filter(([, , , list]) => list.length);
  const shown = groups.reduce((n, g) => n + g[3].length, 0);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      setNow(e.target.id);
      const box = document.querySelector('.all > nav');
      const a = box?.querySelector(`[href$="#${e.target.id}"]`);
      if (a) box.scrollTo({ left: a.offsetLeft - 40, top: a.offsetTop - 120 });
    }), { rootMargin: '-25% 0px -70% 0px' });
    document.querySelectorAll('.all section').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [t, any]);
  return (
    <>
      <section class="page tint">
        <div class="wrap heads">
          <div>
            <h1>Every feature</h1>
            <p class="lede">What ZeroOne adds, on every phone it supports. Features that need certain hardware say so.</p>
          </div>
          <div class="heads-side">
            <label class="field"><I.Search size={20} /><span class="sr">Find a feature</span>
              <input type="search" placeholder={`Search ${TOTAL} entries`} value={q} onInput={(e) => setQ(e.currentTarget.value)} />
            </label>
            <label class="tick"><input type="checkbox" checked={any} onChange={(e) => setAny(e.currentTarget.checked)} />Only what works on every phone</label>
            <p class="fine" role="status">{t || any ? `${shown} of ${TOTAL} shown` : ' '}</p>
          </div>
        </div>
      </section>
      <div class="wrap all">
        <nav aria-label="Feature groups" data-lenis-prevent>{groups.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={now === id ? 'true' : undefined}>{name}</a>)}</nav>
        <div>
          {groups.map(([id, name, line, list]) => (
            <section key={id} id={id}>
              <div class="all-h"><h2>{name}</h2><p>{line}</p></div>
              <dl>{list.map(([n, d, hw]) => <div key={n}><dt>{n}</dt><dd>{d}{hw && <small>Depends on your phone</small>}</dd></div>)}</dl>
            </section>
          ))}
          {!groups.length && <p class="lede">No feature matches “{q.trim()}”.</p>}
          <a class="btn big" href={link('/download/')}>Choose your phone <I.Arrow size={20} /></a>
        </div>
      </div>
    </>
  );
}

export const meta = {
  title: 'Every feature',
  description: 'All ZeroOne OS features: Lock Studio, QS Studio, Dynamic Island, ZeroOne Hub, Zero App Suite, ad blocking, ZeroEngine, sound, looks and updates.',
  nav: 'features',
};
