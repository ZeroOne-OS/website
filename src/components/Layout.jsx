import { useEffect, useState } from 'preact/hooks';
import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';
import * as I from './Icons.jsx';
import { Search } from './Search.jsx';
import { Wordmark } from './Wordmark.jsx';

// The same places in the header (desktop) and in the bar at the bottom (phone).
const NAV = [
  ['home', '/', 'Home', I.Home],
  ['features', '/features/', 'Features', I.Layers],
  ['download', '/download/', 'Download', I.Download],
  ['changelog', '/changelog/', 'What’s new', I.Sparkle],
  ['wiki', '/wiki/', 'Guides', I.Book],
  ['about', '/about/', 'About', null],
];

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try { localStorage.setItem('zo-site-theme', next); } catch { /* storage blocked */ }
  };
  return (
    <button type="button" class="icon-btn" onClick={toggle} aria-label={`Switch to the ${dark ? 'light' : 'dark'} theme`}>
      {dark ? <I.Sun size={18} /> : <I.Moon size={18} />}
    </button>
  );
}

const Links = ({ nav, icons }) => NAV.filter(([, , , Icon]) => !icons || Icon).map(([key, href, label, Icon]) => (
  <a key={key} href={link(href)} aria-current={nav === key ? 'page' : undefined}>{icons && <Icon size={22} />}<span>{label}</span></a>
));

const COLS = [
  ['Your phone', [['Every feature', '/features/'], ['Download', '/download/'], ['What’s new', '/changelog/'], ['Install and update', '/wiki/install/'], ['Questions', '/wiki/faq/'], ['Report a bug', '/wiki/bug-reports/']]],
  ['Build and port', [['Build from source', '/wiki/build/'], ['Bring up a device', '/wiki/device-bringup/'], ['Become a maintainer', '/wiki/maintainers/'], ['Contribute', '/wiki/contributing/'], ['Source code', GITHUB]]],
  ['Project', [['About', '/about/'], ['Credits', '/about/#credits'], ['Telegram group', TELEGRAM], ['Sponsor', SPONSOR]]],
  ['Legal', [['Terms', '/terms/'], ['Privacy', '/privacy/'], ['Licenses', '/licenses/']]],
];

const Footer = () => (
  <footer class="foot">
    <div class="wrap foot-in">
      <Wordmark alt="ZeroOne OS" />
      {COLS.map(([h, items]) => (
        <nav key={h} aria-label={h}>
          <h2>{h}</h2>
          {items.map(([label, href]) => <a key={label} href={link(href)}>{label}</a>)}
        </nav>
      ))}
      <p>Not affiliated with Google, Xiaomi or the LineageOS project. Android is a trademark of Google LLC.</p>
    </div>
  </footer>
);

export const Layout = ({ nav, children }) => (
  <>
    <a class="skip" href="#main">Skip to content</a>
    <header class="top">
      <div class="wrap">
        <a class="brand" href={link('/')} aria-label="ZeroOne OS home"><Wordmark /></a>
        <nav class="nav" aria-label="Main"><Links nav={nav} /></nav>
        <Search />
        <ThemeToggle />
      </div>
    </header>
    <main id="main">{children}</main>
    <Footer />
    <nav class="tabs" aria-label="Main"><Links nav={nav} icons /></nav>
  </>
);
