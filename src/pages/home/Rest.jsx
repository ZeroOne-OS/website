// The shorter scenes that close the page: sound, looks, updates, and choosing a phone.
import { useRef } from 'preact/hooks';
import { useScene, seg, clamp, mix, out, ease, put, attr, text } from '../../scroll.js';
import { COUNTS } from '../../features.js';
import { link } from '../../site.js';
import { DeviceCards } from '../../components/Device.jsx';
import * as I from '../../components/Icons.jsx';

/* ---------- sound ---------- */
const BARS = 44;
export function Sound() {
  const ref = useRef(null);
  useScene(ref, (p, s, now) => {
    const el = ref.current;
    const bars = el._b || (el._b = [...el.querySelectorAll('.bars i')]);
    const speed = Math.min(1, Math.abs(p - (el._p ?? p)) * 60);
    el._p = p;
    el._e = mix(el._e || 0, speed, 0.12);
    const time = (now || 0) / 1000;
    bars.forEach((b, i) => {
      const u = i / (BARS - 1);
      // an equalizer curve that the scroll position sweeps through, with a little life on top
      const curve = Math.exp(-(((u - p * 1.3 + 0.15) * 3.2) ** 2));
      const wave = 0.5 + 0.5 * Math.sin(i * 0.62 + time * 1.9 + p * 14);
      put(b, 'transform', `scaleY(${clamp(0.1 + curve * (0.42 + wave * 0.34) + wave * (0.07 + el._e * 0.24))})`);
    });
  }, { view: true, live: true });
  return (
    <section class="sound seam peri" id="sound" ref={ref} data-tone="light" data-solid="peri">
      <div class="bars" aria-hidden="true">{Array.from({ length: BARS }, (_, i) => <i key={i} />)}</div>
      <div class="wrap sound-in">
        <h2>Shape what you hear</h2>
        <dl class="four">
          <div><dt>ZeroDolby</dt><dd>Dolby Atmos with an equalizer you draw yourself. Ringtones keep their own volume.</dd></div>
          <div><dt>High-resolution Bluetooth</dt><dd>aptX Adaptive, aptX Lossless and LHDC 5.0, remembered for each pair of headphones.</dd></div>
          <div><dt>Two apps at once</dt><dd>Music under a video, each with its own volume.</dd></div>
        </dl>
        <p class="fine">ZeroDolby and the codecs depend on what your phone supports.</p>
      </div>
    </section>
  );
}

/* ---------- looks ---------- */
export function Looks() {
  const ref = useRef(null);
  useScene(ref, (p, s) => {
    const el = ref.current;
    const rows = el._r || (el._r = [...el.querySelectorAll('.count-row')]);
    rows.forEach((r, i) => {
      const dir = i % 2 ? 1 : -1;
      if (s.dirty || r._room === undefined) r._room = Math.max(0, r.scrollWidth - s.vw);
      const room = r._room;
      const f = 0.5 + dir * (p - 0.5) * 1.15;
      put(r, 'transform', `translate3d(${-room * f}px, 0, 0)`);
    });
  }, { view: true });
  return (
    <section class="looks paper" ref={ref} data-tone="paper" data-solid="paper">
      <div class="counts">
        {COUNTS.map((row, i) => <div key={i} class="count-row">{row.map(([n, l], k) => <span key={l} class={k % 2 ? 'line' : ''}><b>{n}</b> {l}</span>)}</div>)}
      </div>
      <div class="wrap">
        <h2 class="sr">More ways to change it</h2>
        <dl class="four">
          <div><dt>Color studio</dt><dd>Palette, accent, brightness and tint, across the whole system.</dd></div>
          <div><dt>Animation Studio</dt><dd>How the screen wakes, sleeps, opens apps and scrolls, previewed before you apply it.</dd></div>
          <div><dt>Bring your own</dt><dd>Import a font, an icon pack or a boot animation.</dd></div>
          <div><dt>Take it with you</dt><dd>Export your Hub setup and share it with a friend.</dd></div>
        </dl>
      </div>
    </section>
  );
}

/* ---------- updates ---------- */
const UP = 2.7;
export function Updates() {
  const ref = useRef(null);
  useScene(ref, (t) => {
    const el = ref.current;
    const q = el._q || (el._q = Object.fromEntries([...el.querySelectorAll('[data-u]')].map((e) => [e.dataset.u, e])));
    const f = seg(t, 0.05, 0.95, (p) => p), sw = seg(t, 1.05, 1.45);
    put(q.fill, 'transform', `translateY(${(1 - f) * 100}%)`);
    text(q.pct, f < 1 ? `${Math.round(f * 100)}%` : sw > 0.5 ? 'Running' : 'Ready');
    text(q.aState, sw > 0.5 ? 'Kept as backup' : 'Running');
    put(q.a, 'opacity', mix(1, 0.42, sw));
    put(q.a, 'transform', `scale(${mix(1, 0.8, sw)})`);
    put(q.b, 'transform', `scale(${mix(0.8, 1, sw)})`);
    put(q.slash, 'transform', `translate3d(${mix(-130, 130, seg(t, 0.95, 1.6))}vmax, ${mix(130, -130, seg(t, 0.95, 1.6))}vmax, 0) rotate(-45deg)`);
  }, { units: UP, stage: '.stage' });
  return (
    <section class="updates seam night" id="updates" ref={ref} data-tone="dark" style={{ '--units': UP }}>
      <div class="stage">
        <i class="up-slash" data-u="slash" aria-hidden="true" />
        <div class="wrap up-in">
          <div class="slots" aria-hidden="true">
            <div class="slot a" data-u="a"><b>A</b><span data-u="aState">Running</span></div>
            <div class="slot b" data-u="b"><i data-u="fill" /><b>B</b><span data-u="pct">0%</span></div>
          </div>
          <div>
            <h2>Updates install while you keep going</h2>
            <p>The new build goes into the second slot, next to the one you are using. One restart, and you are on it. If it does not start, the old one is still there.</p>
            <dl class="two">
              <div><dt>Checked first</dt><dd>A damaged or wrong file is refused before anything begins.</dd></div>
              <div><dt>ZeroOne Recovery</dt><dd>If an install fails, it says why and what to do.</dd></div>
              <div><dt>ZeroLog</dt><dd>Records a problem without a PC, and hides private details before you share it.</dd></div>
              <div><dt>Monthly patches</dt><dd>Synced with LineageOS 24.0 and the Android security updates.</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- choose a phone ---------- */
const BUILDERS = [
  ['Build from source', 'Set up Linux, sync the code, build a ZIP.', '/wiki/build/'],
  ['Bring up a device', 'Start from a working LineageOS 24.2 tree.', '/wiki/device-bringup/'],
  ['Become a maintainer', 'Ship official builds for a phone you own.', '/wiki/maintainers/'],
  ['Send a change', 'Branches, commit style and pull requests.', '/wiki/contributing/'],
];
export function Finale() {
  const ref = useRef(null);
  useScene(ref, (p, s) => {
    const el = ref.current;
    const q = el._q || (el._q = Object.fromEntries([...el.querySelectorAll('[data-f]')].map((e) => [e.dataset.f, e])));
    // screens since it came into view
    const at = (p * (s.height + innerHeight)) / innerHeight;
    const a = seg(at, 0.15, 0.95, out);
    attr(q.sl, 'transform', `translate(${(a - 1) * 900} ${(1 - a) * 900})`);
    put(q.ne, 'transform', `translateX(${(1 - seg(at, 0.45, 1.05, out)) * 60}%)`);
    put(q.ne, 'opacity', seg(at, 0.5, 0.95));
    const drawn = seg(at, 0.1, 0.8, ease);
    attr(q.ring, 'stroke-dashoffset', (1 - drawn) * 100);
    put(q.ring, 'visibility', drawn > 0.01 ? 'visible' : 'hidden');
  }, { view: true });
  return (
    <section class="finale seam peri" id="get" ref={ref} data-tone="light" data-solid="peri">
      <div class="wrap">
        <div class="one" role="img" aria-label="ZeroOne">
          <svg viewBox="0 0 400 480" aria-hidden="true">
            <defs><mask id="one-gap" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="680"><path fill="#fff" d="M-100-100h600v680h-600z" /><path fill="#000" d="M-14 470L414 42v-88L-14 382z" /></mask></defs>
            <g mask="url(#one-gap)"><rect data-f="ring" x="76" y="36" width="248" height="408" rx="124" fill="none" stroke="#fff" stroke-width="62" pathLength="100" stroke-dasharray="100" /></g>
            <path data-f="sl" fill="var(--deep)" d="M0 440L400 40v-58L0 382z" />
          </svg>
          <span data-f="ne">ne</span>
        </div>
        <div class="get-in">
          <div><h2>Now make it yours</h2><p>Free and open source. You need an unlocked bootloader and a PC, once. After that, updates come to you.</p>
            <a class="more" href={link('/wiki/install/')}>How to install it <I.Arrow size={18} /></a></div>
          <div><DeviceCards heading="h3" /><a class="more" href={link('/wiki/device-bringup/')}>Phone not listed? Port ZeroOne to it <I.Arrow size={18} /></a></div>
        </div>
        <div class="builders">{BUILDERS.map(([h, d, href]) => <a key={h} href={link(href)}><b>{h}</b><span>{d}</span><I.Arrow size={20} /></a>)}</div>
      </div>
    </section>
  );
}
