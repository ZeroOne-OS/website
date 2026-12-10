import { useEffect, useState } from 'preact/hooks';
import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';
import { Logo, External } from './Icons.jsx';

const NAV = [
  ['download', '/download/', 'Download'],
  ['wiki', '/wiki/', 'Wiki'],
  ['contribute', '/wiki/contributing/', 'Contribute'],
  ['about', '/about/', 'About'],
];

function Header({ nav }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 4);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <header class={`top${scrolled ? ' scrolled' : ''}`}>
      <div class="top-inner">
        <a class="brand" href={link('/')} aria-label="ZeroOne OS home"><Logo /><span>ZeroOne</span></a>
        <button class="menu-btn" type="button" aria-expanded={open} aria-controls="nav" aria-label="Menu"
          onClick={() => setOpen(!open)}><span /><span /></button>
        <nav id="nav" class={`nav${open ? ' open' : ''}`} aria-label="Main">
          {NAV.map(([key, href, label]) => (
            <a key={key} href={link(href)} aria-current={nav === key ? 'page' : undefined}>{label}</a>
          ))}
          <a class="nav-gh" href={GITHUB}>GitHub<External /></a>
        </nav>
      </div>
    </header>
  );
}

const COLS = [
  ['Project', [['Download', '/download/'], ['About', '/about/'], ['Credits', '/about/#credits'], ['Sponsor', SPONSOR]]],
  ['Developers', [['Build from source', '/wiki/build/'], ['Bring up a device', '/wiki/device-bringup/'], ['Contributing', '/wiki/contributing/'], ['Source code', GITHUB]]],
  ['Help', [['Install guide', '/wiki/install/'], ['FAQ', '/wiki/faq/'], ['Report a bug', '/wiki/bug-reports/'], ['Telegram', TELEGRAM]]],
  ['Legal', [['Terms', '/terms/'], ['Privacy', '/privacy/'], ['Licenses', '/licenses/']]],
];

function Footer() {
  return (
    <footer class="foot">
      <div class="foot-inner">
        <div class="foot-brand">
          <p class="foot-word">ZeroOne<span class="dot">.</span></p>
          <p class="muted">An Android 17 distribution built on LineageOS. Open source, no tracking.</p>
        </div>
        <div class="foot-cols">
          {COLS.map(([h, items]) => (
            <div key={h}>
              <p class="foot-h">{h}</p>
              {items.map(([label, href]) => <a key={label} href={link(href)}>{label}</a>)}
            </div>
          ))}
        </div>
      </div>
      <div class="foot-base">
        <p class="muted">Not affiliated with Google, Xiaomi or the LineageOS project. Android is a trademark of Google LLC.</p>
      </div>
    </footer>
  );
}

/** Fade sections marked .rv in as they scroll into view. */
function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll('.rv')];
    if (!('IntersectionObserver' in window)) return els.forEach((el) => el.classList.add('in'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function Layout({ nav, children }) {
  useReveal();
  return (
    <>
      <a class="skip" href="#main">Skip to content</a>
      <Header nav={nav} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
