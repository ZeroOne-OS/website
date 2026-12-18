import { useEffect, useState } from 'preact/hooks';
import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';
import { Logo, External, Sun, Moon } from './Icons.jsx';

const NAV = [
  ['download', '/download/', 'Devices'],
  ['wiki', '/wiki/', 'Wiki'],
  ['contribute', '/wiki/contributing/', 'Contribute'],
  ['about', '/about/', 'About'],
];

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    setDark(document.documentElement.getAttribute('data-theme') !== 'light');
  }, []);
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    setDark(!dark);
    try { localStorage.setItem('zo-site-theme', next); } catch { /* ignore */ }
  };
  return (
    <button type="button" class="theme-btn" onClick={toggle} aria-label="Switch light or dark theme" title="Switch light or dark theme">
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

function Header({ nav }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 6);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <header class={`top${scrolled ? ' scrolled' : ''}`}>
      <div class="top-inner">
        <a class="brand" href={link('/')} aria-label="ZeroOne OS home">
          <Logo />
          <span class="brand-name">ZeroOne OS</span>
          <span class="brand-ver">17</span>
        </a>
        <nav id="nav" class={`nav${open ? ' open' : ''}`} aria-label="Main">
          {NAV.map(([key, href, label]) => (
            <a key={key} href={link(href)} aria-current={nav === key ? 'page' : undefined}>{label}</a>
          ))}
          <a class="nav-gh" href={GITHUB} target="_blank" rel="noopener">GitHub<External /></a>
        </nav>
        <div class="top-actions">
          <ThemeToggle />
          <a class="btn primary sm nav-cta" href={link('/download/')}>Get ZeroOne</a>
          <button class="menu-btn" type="button" aria-expanded={open} aria-controls="nav" aria-label="Menu"
            onClick={() => setOpen(!open)}><span /><span /></button>
        </div>
      </div>
    </header>
  );
}

const COLS = [
  ['Project', [['Devices & Download', '/download/'], ['About', '/about/'], ['Credits', '/about/#credits'], ['Sponsor', SPONSOR]]],
  ['Developers', [['Build from source', '/wiki/build/'], ['Bring up a device', '/wiki/device-bringup/'], ['Maintainership', '/wiki/maintainers/'], ['Source code', GITHUB]]],
  ['Documentation', [['Install guide', '/wiki/install/'], ['OTA architecture', '/wiki/ota/'], ['FAQ', '/wiki/faq/'], ['Telegram', TELEGRAM]]],
  ['Legal', [['Terms', '/terms/'], ['Privacy', '/privacy/'], ['Licenses', '/licenses/']]],
];

function Footer() {
  return (
    <footer class="foot">
      <div class="foot-inner">
        <div class="foot-brand">
          <div class="foot-lockup"><Logo /><span class="foot-word">ZeroOne OS</span></div>
          <p class="muted">An open-source Android 17 distribution built on LineageOS 24.0. Engineered for clarity, speed, and multi-device longevity with zero telemetry.</p>
        </div>
        <div class="foot-cols">
          {COLS.map(([h, items]) => (
            <div key={h}>
              <p class="foot-h">{h}</p>
              {items.map(([label, href]) => (
                <a key={label} href={link(href)} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener' : undefined}>{label}</a>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div class="foot-base">
        <p class="muted">Not affiliated with Google, Xiaomi, or the LineageOS project. Android is a trademark of Google LLC.</p>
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
    }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function Layout({ nav, children }) {
  useReveal();
  return (
    <>
      <div class="site-spot" aria-hidden="true" />
      <a class="skip" href="#main">Skip to content</a>
      <Header nav={nav} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
