import { useEffect, useState } from 'preact/hooks';
import { Story } from './home/Story.jsx';
import { Apps } from './home/Apps.jsx';
import { Hub } from './home/Hub.jsx';
import { Shield } from './home/Shield.jsx';
import { Sound, Looks, Updates, Finale } from './home/Rest.jsx';

const CHAPTERS = [
  ['lock', 'Lock screen'], ['controls', 'Quick Settings'], ['island', 'Dynamic Island'], ['windows', 'Windows'], ['games', 'Games'],
  ['apps', 'Apps'], ['hub', 'Hub'], ['privacy', 'Privacy'], ['sound', 'Sound'], ['looks', 'Looks'], ['updates', 'Updates'], ['get', 'Get ZeroOne'],
];

/** Slanted marks at the edge of the window: where you are, and a way to jump. */
function Rail() {
  const [now, setNow] = useState('');
  useEffect(() => {
    let raf = 0;
    const find = () => {
      raf = 0;
      let cur = '';
      for (const [id] of CHAPTERS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < innerHeight * 0.5) cur = id;
      }
      setNow(cur);
    };
    const on = () => { raf ||= requestAnimationFrame(find); };
    find();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <nav class="rail" aria-label="On this page">
      {CHAPTERS.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={now === id ? 'true' : undefined}><span>{label}</span></a>)}
    </nav>
  );
}

/** The header is see-through here, so it takes the ink that suits the section under it. */
function useTone() {
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver((es) => es.forEach((e) => { const { tone, solid = '' } = e.target.dataset; if (!e.isIntersecting) return; root.dataset.tone = tone; if (solid) root.dataset.solid = solid; else delete root.dataset.solid; }), { rootMargin: '-32px 0px -95% 0px' });
    document.querySelectorAll('[data-tone]:not(html)').forEach((el) => io.observe(el));
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      root.classList.toggle('bars-off', y > last && y > 80);
      last = y;
    };
    addEventListener('scroll', on, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', on); root.classList.remove('bars-off'); delete root.dataset.tone; delete root.dataset.solid; };
  }, []);
}

export function Home() {
  useTone();
  return (
    <div class="home">
      <Story />
      <Apps />
      <Hub />
      <Shield />
      <Sound />
      <Looks />
      <Updates />
      <Finale />
      <Rail />
    </div>
  );
}

export const homeMeta = {
  title: 'ZeroOne OS: an Android 17 ROM',
  description: 'ZeroOne OS is a free, open-source Android 17 ROM based on LineageOS, with its own lock screen, Quick Settings, apps, ad blocking and game tools.',
  nav: 'home',
};
