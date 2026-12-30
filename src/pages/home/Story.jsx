// The first half of the home page: the zero of the logo ends the headline, then turns into a phone, and that one phone then
// stays on stage while the scroll position moves its screen, the camera and the colors around it.
import { useRef } from 'preact/hooks';
import { link } from '../../site.js';
import { useScene, seg, keys, mix, clamp, during, ease, out, put, attr, flag, pointer } from '../../scroll.js';
import * as I from '../../components/Icons.jsx';
import { HomeScreen, Shade, Island, Windows, Game } from './Screens.jsx';

const PW = 360, PH = 780;          // the phone, in its own pixels
export const UNITS = 15.95;         // how many screens tall the story is

/** The text of each step: when it is on screen, where it sits, and the ink it needs. */
const BEATS = [
  { id: 'lock', a: 1.1, b: 2.45, side: 'left', tone: 'dark', h: 'A lock screen with depth', p: 'Lock Studio finds the person in your photo and puts the clock behind them.' },
  { a: 2.5, b: 3.75, side: 'right', tone: 'dark', h: 'Cut out on the phone', p: 'Wallpaper, clock and subject are three separate layers. The phone makes the cutout itself, so your photo never leaves it. Stray edges can be fixed by hand.' },
  { a: 3.85, b: 5.2, side: 'left', tone: 'dark', h: 'Type you can pull', p: 'Tap the clock to change its font, weight, color and finish. Drag it into place, pinch it to size.', chips: ['14 layouts', '11 materials', 'Backdrop art', 'Ambient effects'] },
  { id: 'controls', a: 5.75, b: 6.85, side: 'right', tone: 'light', h: 'Quick Settings, rebuilt', p: 'Keep one panel, or split notifications and controls. The info widget shows power and heat, your agenda, or network and storage.' },
  { a: 6.95, b: 8.1, side: 'right', tone: 'light', h: 'Every tile, your way', p: 'QS Studio changes shape, size, spacing, corners and color while you watch. Undo any step, or compare it with the original.', chips: ['Recipes', 'Up to 6 columns', 'Battery icons', 'Volume panels'] },
  { id: 'island', a: 8.65, b: 10.05, side: 'left', tone: 'light', h: 'An island that knows when to leave', p: 'Music, calls and timers open around the camera. It hides while you play, and calls still come through.', chips: ['6 themes', 'Heads-Up Studio', 'Notification filter'] },
  { id: 'windows', a: 10.6, b: 12.05, side: 'right', tone: 'dark', h: 'Windows that stay alive', p: 'Float any app and pull its corner. It keeps running while it changes shape. Park it in Recents, or keep it in the sidebar.', chips: ['Resizable folders', 'Icon stacks', 'Full refresh rate'] },
  { id: 'games', a: 12.7, b: 14.35, side: 'over', tone: 'dark', h: 'Every game gets its own rules', p: 'ZeroEngine keeps a profile per game, and puts the tools on top of it.', chips: Game.List, hud: true },
];

/** Background colors, and when the slash carries each one in. */
const WIPES = [
  { a: 0.12, b: 1.05, color: 'var(--night)', band: 'var(--deep)' },
  { a: 5.2, b: 5.85, color: 'var(--pale)', band: 'var(--peri)' },
  { a: 10.0, b: 10.65, color: 'var(--deep)', band: 'var(--peri)' },
  { a: 12.0, b: 12.65, color: 'var(--black)', band: 'var(--peri)' },
  { a: 14.45, b: 14.98, color: 'var(--paper)', band: 'var(--peri)' },
];

const poly = (c) => `polygon(0 0, ${c}px 0, 0 ${c}px)`;
// The slash is the line x + y = c. These boxes are turned to lie on it, so a wipe is one solid box
// that moves: the browser never has to paint it again.
const SQ = Math.SQRT1_2;
const slab = (el, c) => put(el, 'transform', `rotate(-45deg) translate(-50%, ${(c * SQ).toFixed(1)}px) translateY(-100%)`);
const bar = (el, c, w) => put(el, 'transform', `rotate(-45deg) translate(-50%, ${(c * SQ).toFixed(1)}px) scaleY(${((w * SQ) / 100).toFixed(4)})`);
const hex = (a, b, p) => `rgb(${[0, 1, 2].map((i) => Math.round(mix(a[i], b[i], p))).join(' ')})`;

function draw(root, t, s, now) {
  const q = root._q || (root._q = Object.fromEntries([...root.querySelectorAll('[data-k]')].map((e) => [e.dataset.k, e])));
  const W = s.vw, H = s.vh, wide = W > 800, diag = W + H;
  if (!root._t0) { root._t0 = now || performance.now(); root.classList.add('ready'); }
  const born = (now || performance.now()) - root._t0;
  const intro = root._done ? 1 : out(clamp(born / 1300));
  if (born > 1300) root._done = true;
  s.live = !root._done;        // the entrance runs on time, everything after it on scroll

  // ---- camera -------------------------------------------------------------------------------
  const base = wide ? Math.min(0.82 * H / PH, 0.36 * W / PW) : Math.min(0.55 * H / PH, 0.8 * W / PW);
  const zoom = wide ? 1.95 : Math.min(1.5, (0.9 * W) / (PW * base));
  const land = wide ? Math.min(0.7 * W / PH, (H < 720 ? 0.54 : 0.6) * H / PW) : 0.95 * W / PH;
  const scale = keys(t, [[2.4, base], [2.9, base * (wide ? 0.9 : 0.8)], [3.6, base * (wide ? 0.9 : 0.8)], [3.9, base], [8.1, base], [8.7, base * zoom], [9.95, base * zoom], [10.5, base], [12.0, base], [12.7, land], [14.3, land], [15.2, land * 0.8]]);
  const L = 0.32, C = 0.5, R = 0.67;
  // The zero is the last word of the headline: beside the words, or under them on a phone.
  if (s.dirty || !root._hero) {
    const top = q.heroL.offsetTop + q.heroL.offsetHeight + 18, end = q.heroR.offsetTop - 18;
    root._hero = { mid: (top + end) / 2, room: end - top };
  }
  const { mid, room } = root._hero;
  const px = W * (wide
    ? keys(t, [[0.3, 0.71], [1.35, R], [2.35, R], [2.75, L], [3.65, L], [4.0, R], [5.1, R], [5.75, L], [8.1, L], [8.7, 0.735], [9.95, 0.735], [10.55, L], [12.0, L], [12.6, C]])
    : C);
  const midY = wide ? H * 0.52 : H * 0.665;
  const zoomY = (wide ? H * 0.2 : H * 0.42) + PH * base * zoom / 2;
  const gameY = wide ? H * (H < 720 ? 0.68 : 0.635) : H * 0.6;
  const restY = wide ? H * 0.53 : mid;
  const py = keys(t, [[0.2, restY], [1.2, midY], [8.1, midY], [8.7, zoomY], [9.95, zoomY], [10.5, midY], [12.0, midY], [12.7, gameY], [14.35, gameY], [15.3, -H * 0.5]]);

  // 3D: a slow turn while a step is read, and the exploded view of the lock screen
  const boom = seg(t, 2.55, 3.1) * (1 - seg(t, 3.5, 3.85));
  const ry = keys(t, [[1.1, 0], [1.6, -16], [2.4, -7], [2.9, 36], [3.5, 27], [3.95, -14], [4.9, 8], [5.2, 0], [5.8, 0], [6.1, 12], [6.8, 3], [7.4, -8], [8.0, 4], [8.5, 0], [10.6, 0], [10.9, 12], [11.8, -6], [12.05, 0]]);
  const rx = keys(t, [[2.5, 0], [2.95, 12], [3.5, 9], [3.9, 0]]);
  const rz = keys(t, [[12.05, 0], [12.7, -90]]);
  // the phone leans a little towards the mouse
  const sway = seg(t, 1.0, 1.5) * (1 - 0.75 * seg(t, 12.05, 12.7));
  put(q.ph, 'transform', `translate3d(${px - PW / 2}px, ${py - PH / 2}px, 0) scale(${scale}) rotateX(${rx - pointer.y * 5 * sway}deg) rotateY(${ry + pointer.x * 7 * sway}deg) rotateZ(${rz}deg)`);

  // ---- zero → phone --------------------------------------------------------------------------
  const m = seg(t, 0.15, 1.15);
  const zh = (wide ? Math.min(H * 0.82, W * 0.62) : Math.min(room, W * 1.12)) * mix(0.86, 1, intro) / scale;
  const zw = zh * 0.66;
  const w = mix(zw, PW + 22, m), h = mix(zh, PH + 22, m), sw = mix(zw * 0.205, 11, m);
  const rad = mix(zw / 2, 61, m);
  const x = PW / 2 - w / 2 + sw / 2, y = PH / 2 - h / 2 + sw / 2;
  for (const [k, extra] of [['ring', 0], ['edge', 1.5]]) {
    const r = q[k];
    attr(r, 'x', x - (sw / 2 + extra) * (k === 'edge')); attr(r, 'y', y - (sw / 2 + extra) * (k === 'edge'));
    attr(r, 'width', w - sw + (sw + extra * 2) * (k === 'edge')); attr(r, 'height', h - sw + (sw + extra * 2) * (k === 'edge'));
    attr(r, 'rx', k === 'edge' ? rad + extra : rad - sw / 2);
  }
  attr(q.ring, 'stroke-width', sw + 1);
  attr(q.ring, 'stroke', hex([255, 255, 255], [24, 29, 45], seg(m, 0.45, 1)));
  put(q.edge, 'opacity', seg(m, 0.6, 1));
  put(q.hole, 'opacity', seg(m, 0.75, 1));
  const inX = PW / 2 - w / 2 + sw, inY = PH / 2 - h / 2 + sw;
  const clip = `inset(${inY}px ${inX}px round ${Math.max(0, rad - sw)}px)`;
  // once it is a phone, plain rounded corners do the same job for less
  for (const k of ['wall', 'clock', 'cut', 'os', 'game']) { flag(q[k], 'round', m >= 1); put(q[k], 'clipPath', m >= 1 ? 'none' : clip); }
  put(q.glass, 'transform', `translateZ(${boom * 150}px)`);
  put(q.glass, 'opacity', 1);
  put(q.wall, 'transform', `translateZ(${boom * -130}px)`);
  put(q.clock, 'transform', `translateZ(${boom * -10}px)`);
  put(q.cut, 'transform', `translateZ(${boom * 90}px)`);
  put(q.shadow, 'opacity', seg(t, 0.9, 1.3) * (1 - seg(t, 12, 12.5)));
  for (const k of ['wall', 'clock', 'cut']) flag(q[k], 'outlined', boom > 0.05);
  put(q.tags, 'opacity', seg(boom, 0.6, 1));

  // ---- the photo on the lock screen: its subject steps in front of the clock ------------------
  const size = 640;                 // the image inside the phone
  const rise = (1 - seg(t, 1.1, 1.65, out)) * size;
  const drift = keys(t, [[1.2, 0], [2.4, -14]], (p) => p);
  put(q.her, 'transform', `translate3d(${PW / 2 - size * 0.495}px, ${PH + 112 - size - drift + rise}px, 0)`);
  // behind the zero, the sky moves against the mouse: the zero is a window
  const look0 = 1 - m;
  put(q.wallart, 'transform', `translate3d(${-pointer.x * 16 * look0}px, ${keys(t, [[1.1, 30], [2.4, -14], [5, -30]], (p) => p) - pointer.y * 16 * look0}px, 0) scale(1.12)`);

  // ---- lock screen clock ---------------------------------------------------------------------
  put(q.clock, 'opacity', seg(t, 0.85, 1.25));
  const st = clamp((t - 3.95) / 1.15) * 4;                 // 0..4 across the type step
  const look = Math.min(4, Math.floor(st + 0.35));
  if (root._look !== look) { root._look = look; q.time.dataset.look = look; }
  const wd = keys(st, [[0, 72], [1, 50], [2, 150], [3, 88], [4, 72]]);
  const wg = keys(st, [[0, 800], [1, 900], [2, 260], [3, 720], [4, 800]]);
  put(q.time, 'fontVariationSettings', `"wdth" ${wd.toFixed(0)}, "wght" ${(Math.round(wg / 10) * 10)}`);
  put(q.time, 'fontSize', `${keys(st, [[0, 226], [1, 290], [2, 128], [3, 186], [4, 226]])}px`);
  put(q.time, 'transform', `translateY(${keys(t, [[1.1, 60], [1.7, 0], [2.4, -6]])}px)`);

  // ---- the slash and the colors behind it ----------------------------------------------------
  let bandC = -1, bandW = 0;
  const bw = Math.max(90, Math.min(W, H) * (wide ? 0.13 : 0.19));
  WIPES.forEach((wipe, i) => {
    let c;
    if (i === 0) {
      const rest = px + py - bw / 2;                        // through the middle of the zero
      const lead = t < 0.02 ? mix(-bw * 2, rest, out(clamp(intro * 1.15))) : rest;
      const p = seg(t, wipe.a, wipe.b, (v) => v * v);
      bandC = mix(lead, diag + 40, p); bandW = bw;
      c = mix(-10, diag + 40, seg(t, wipe.a, wipe.b - 0.12, (v) => v * v * v));
      c = Math.min(c, bandC + 2);
    } else {
      const p = seg(t, wipe.a, wipe.b, (v) => v);
      c = mix(-bw * 2.2, diag + 20, p);
      if (p > 0 && p < 1) { bandC = c; bandW = bw * 2; }
    }
    wipe.c = c;
  });
  WIPES.forEach(({ c }, i) => {
    const seen = c > 0 && !(WIPES[i + 1]?.c >= diag);        // not when the next color covers it
    put(q[`bg${i}`], 'visibility', seen ? 'visible' : 'hidden');
    if (seen) slab(q[`bg${i}`], Math.min(c, diag + 20));
  });
  const on = bandC > -bw * 2.3 && bandC < diag + 30;
  put(q.band, 'visibility', on ? 'visible' : 'hidden');
  if (on) {
    bar(q.band, bandC, bandW);
    const cur = WIPES.findIndex((v) => t < v.b);
    put(q.band, 'background', WIPES[cur < 0 ? WIPES.length - 1 : cur].band);
  }
  // the gap the logo leaves around its slash
  const gap = t < 1.05 ? bw * 0.2 : 0;
  put(q.gap, 'visibility', gap && t < 0.6 ? 'visible' : 'hidden');
  if (gap) bar(q.gap, bandC - gap, bandW + gap * 2);

  // the same line, seen from inside the phone: it cuts the screen as it passes
  const local = (c) => (c - px - py) / scale + PW / 2 + PH / 2;
  const cut = (el, c) => {
    const v = local(c);
    put(el, 'visibility', v > 0 ? 'visible' : 'hidden');
    if (v > 0) put(el, 'clipPath', v > PW + PH ? 'none' : poly(v));
  };
  cut(q.osin, WIPES[1].c);
  put(q.game, 'visibility', t > 11.9 ? 'visible' : 'hidden');
  put(q.game, 'opacity', seg(t, 12.1, 12.45));
  const past = t > 5.95;
  for (const k2 of ['wall', 'clock', 'cut']) put(q[k2], 'visibility', past ? 'hidden' : 'visible');

  // ---- steps ---------------------------------------------------------------------------------
  BEATS.forEach((b, i) => {
    const el = q[`beat${i}`];
    const vis = during(t, b.a, b.b, 0.22);
    put(el, 'opacity', vis);
    put(el, 'visibility', vis > 0 ? 'visible' : 'hidden');
    if (vis > 0) put(el, 'transform', `translate3d(0, ${(1 - seg(t, b.a, b.a + 0.35, out)) * 70 - seg(t, b.b - 0.25, b.b, (v) => v) * 60}px, 0)`);
  });
  const away = seg(t, 0.05, 0.75, (v) => v);
  put(q.h1a, 'transform', `translate3d(${-away * W * 0.5}px, 0, 0)`);
  put(q.h1b, 'transform', `translate3d(${-away * W * 0.42}px, 0, 0)`);
  put(q.heroL, 'transform', `translate3d(${-away * W * 0.34}px, 0, 0)`);
  put(q.heroR, 'transform', `translate3d(${wide ? -away * W * 0.26 : 0}px, 0, 0)`);
  const heroO = 1 - seg(t, 0.2, 0.62, (v) => v);
  for (const k3 of ['h1a', 'h1b', 'heroL', 'heroR']) put(q[k3], 'opacity', heroO);
  put(q.heroR, 'pointerEvents', heroO > 0.4 ? 'auto' : 'none');

  Shade.draw(q, t, s);
  Island.draw(q, t, s);
  Windows.draw(q, t, s);
  Game.draw(q, t, s);

  // header ink
  const tone = t < 0.55 ? 'light' : t < 5.45 ? 'dark' : t < 10.25 ? 'light' : t < 14.7 ? 'dark' : 'paper';
  if (t < UNITS - 0.08 && document.documentElement.dataset.tone !== tone) document.documentElement.dataset.tone = tone;
}

const at = (t) => ({ top: `${(t / UNITS) * 100}%` });

export function Story() {
  const ref = useRef(null);
  useScene(ref, (t, s, now) => draw(ref.current, t, s, now), { units: UNITS, stage: '.stage', sway: true });
  return (
    <section class="story" ref={ref} style={{ '--units': UNITS }}>
      {BEATS.filter((b) => b.id).map((b) => <span key={b.id} class="anchor-at" id={b.id} style={at(b.a + 0.4)} />)}
      <div class="stage">
        <div class="bg hero-bg" />
        {WIPES.map((w, i) => <div key={i} class="slab" data-k={`bg${i}`} style={{ background: w.color, visibility: 'hidden' }} />)}

        <div class="cam">
          <div class="ph" data-k="ph">
            <div class="ph-shadow" data-k="shadow" />
            <div class="pl" data-k="wall"><div class="wallart" data-k="wallart"><Wallpaper /></div></div>
            <div class="pl" data-k="clock">
              <p class="ls-day">Wednesday 23 December</p>
              <p class="ls-time" data-k="time" data-look="0" aria-hidden="true"><span>09</span><span>41</span></p>
            </div>
            <div class="pl" data-k="cut"><img class="her" data-k="her" src={link('/assets/brand/mascot-cutout.webp')} alt="" width="640" height="640" fetchPriority="low" decoding="async" /></div>
            <div class="pl" data-k="os"><div class="osin" data-k="osin" style="visibility:hidden"><HomeScreen /><Windows /><Shade /><Island /></div></div>
            <div class="pl" data-k="game" style="visibility:hidden"><Game /></div>
            <div class="glass" data-k="glass">
              <svg viewBox="0 0 360 780" width="360" height="780" aria-hidden="true"><rect data-k="ring" fill="none" stroke="#fff" /><rect data-k="edge" fill="none" stroke="#6f7ea8" stroke-width="1.5" /></svg>
              <i class="cam-hole" data-k="hole" />
            </div>
            <div class="tags" data-k="tags" aria-hidden="true"><span>Subject</span><span>Clock</span><span>Wallpaper</span></div>
          </div>
        </div>

        <div class="bar gap" data-k="gap" />
        <div class="bar band" data-k="band" />

        <div class="hero-copy">
          <h1><span data-k="h1a">Start</span> <span data-k="h1b">from</span> <span class="sr">zero.</span></h1>
          <p class="hero-l" data-k="heroL">ZeroOne OS is a free, <i>open-source</i> Android&nbsp;17 ROM built on LineageOS.<span> Its own lock screen, controls and apps, updated over the air.</span></p>
          <div class="hero-r" data-k="heroR">
            <a class="btn ink" href={link('/download/')}>Choose your phone <I.Arrow size={18} /></a>
            <a class="more" href="#lock">See what it does <I.Chevron size={18} /></a>
          </div>
        </div>
        <Still />

        <div class="beats">
          {BEATS.map((b, i) => (
            <article key={b.h} class={`beat ${b.side} on-${b.tone}`} data-k={`beat${i}`}>
              <h2>{b.h}</h2>
              <p>{b.p}</p>
              {b.chips && <ul>{b.chips.map((c, k) => <li key={c} data-k={b.hud ? `hudl${k}` : undefined}>{c}</li>)}</ul>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Night sky with the logo's ring and slash: the wallpaper the lock screen starts with. */
const Wallpaper = () => (
  <svg viewBox="0 0 360 780" width="360" height="780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1038" /><stop offset=".55" stop-color="#2a3fb0" /><stop offset="1" stop-color="#8fb0ff" /></linearGradient>
      <linearGradient id="wp-slash" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#b7c8ff" /><stop offset="1" stop-color="#5d83f2" /></linearGradient>
    </defs>
    <path fill="url(#wp-sky)" d="M0 0h360v780H0z" />
    <path fill="url(#wp-slash)" opacity=".5" d="M-60 760L420 280v96L-60 856z" />
    <path fill="#fff" opacity=".1" d="M-60 560L420 80v34L-60 594z" />
    <g fill="#fff">{[[40, 70, 1.4], [92, 210, 1], [150, 48, 1.2], [212, 128, 1.6], [300, 60, 1], [328, 190, 1.4], [270, 260, 1], [30, 300, 1.3], [186, 300, .9], [336, 330, 1.2], [64, 142, .9], [246, 32, .9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} opacity=".8" />)}</g>
  </svg>
);

/** Without motion (reduced motion, or no JavaScript) the hero is a still picture. */
const Still = () => (
  <div class="still" aria-hidden="true">
    <svg viewBox="0 0 600 640">
      <defs><linearGradient id="still-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111a5c" /><stop offset="1" stop-color="#5b7cf5" /></linearGradient></defs>
      <rect x="125" y="33" width="350" height="574" rx="175" fill="url(#still-sky)" stroke="#fff" stroke-width="66" />
      <path class="still-gap" d="M-40 566L640-114v188L-40 754z" /><path class="still-slash" d="M-40 588L640-92v144L-40 732z" />
    </svg>
  </div>
);
