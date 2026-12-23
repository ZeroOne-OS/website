import { useEffect, useState } from 'preact/hooks';
import { link } from '../site.js';
import { GROUPS } from '../features.js';
import * as I from '../components/Icons.jsx';

export function Features() {
  const [q, setQ] = useState('');
  const [now, setNow] = useState('');
  const t = q.trim().toLowerCase();
  const groups = GROUPS.map(([id, name, list]) => [id, name, name.toLowerCase().includes(t) ? list : list.filter(([n, d]) => `${n} ${d}`.toLowerCase().includes(t))]).filter(([, , list]) => list.length);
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
  }, [t]);
  return (
    <>
      <section class="page tint">
        <div class="wrap">
          <h1>Every feature</h1>
          <p class="lede">What ZeroOne adds to LineageOS, on every phone it supports. Features that need certain hardware say so.</p>
        </div>
      </section>
      <div class="wrap all">
        <nav aria-label="Feature groups">{groups.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={now === id ? 'true' : undefined}>{name}</a>)}</nav>
        <div>
          <label class="field"><I.Search size={20} /><span class="sr">Find a feature</span>
            <input type="search" placeholder="Find a feature" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
          </label>
          {groups.map(([id, name, list]) => (
            <section key={id} id={id}>
              <h2>{name}</h2>
              <dl>{list.map(([n, d, hw]) => <div key={n}><dt>{n}</dt><dd>{d}{hw && <small>Depends on your phone</small>}</dd></div>)}</dl>
            </section>
          ))}
          {!groups.length && <p>No feature matches “{q.trim()}”.</p>}
          <a class="btn big" href={link('/download/')}>Choose your phone <I.Arrow size={20} /></a>
        </div>
      </div>
    </>
  );
}

export const featuresMeta = {
  title: 'Every feature',
  description: 'All ZeroOne OS features: Lock Studio, QS Studio, Dynamic Island, ZeroOne Hub, Zero App Suite, ad blocking, ZeroEngine, sound, looks and updates.',
  nav: 'features',
};
