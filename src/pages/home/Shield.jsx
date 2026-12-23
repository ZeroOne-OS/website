// Ad blocking: requests stream across the page and the logo's slash stops the unwanted ones.
import { useRef } from 'preact/hooks';
import { useScene, clamp, during, seg, out, mix, put, flag } from '../../scroll.js';

const UNITS = 4.1;
const GOOD = ['message', 'photo.jpg', 'map', 'song', 'login', 'video', 'weather', 'backup'];
const BAD = [['banner ad', 1], ['pop-up', 1], ['tracker', 1], ['ad video', 2], ['analytics', 2], ['pixel', 2], ['fingerprint', 3], ['telemetry', 3], ['ad ID', 3]];
const LEVELS = [['Level 1', 'Blocks the least'], ['Level 2', 'A bit of both'], ['Level 3', 'Blocks the most']];
const LOCKS = [
  ['App Lock', 'Your fingerprint in front of any app.'],
  ['Private space', 'Apps that do not show up on the home screen, or in the list.'],
  ['Dual Apps', 'The same app twice, with two accounts.'],
  ['Privacy Radar', 'See who used the camera, microphone or location.'],
  ['Locked means locked', 'No Quick Settings, power menu or USB data until you unlock.'],
  ['Notification Vault', 'Nothing you swiped away is really gone.'],
];

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Each label is drawn once and then only copied. */
const chips = new Map();
function chip({ text, w: bad }, size, dpr) {
  if (chips.has(text)) return chips.get(text);
  const img = document.createElement('canvas'), g = img.getContext('2d');
  const font = `600 ${size}px "Plus Jakarta Sans Variable", sans-serif`;
  g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 30, h = size * 2 + 6;
  img.width = w * dpr; img.height = h * dpr;
  g.scale(dpr, dpr);
  g.fillStyle = bad ? '#0b1240' : '#fff';
  g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill();
  g.font = font; g.textBaseline = 'middle'; g.fillStyle = bad ? '#fff' : '#16205a';
  g.fillText(text, 15, h / 2 + 1);
  chips.set(text, { w, h, img });
  return chips.get(text);
}

function draw(root, t, s, now) {
  const q = root._q || (root._q = { c: root.querySelector('canvas'), a: root.querySelector('.sh-a'), b: root.querySelector('.sh-b'), lv: [...root.querySelectorAll('.levels li')], locks: [...root.querySelectorAll('.locks > div')], list: [], last: 0 });
  const level = clamp(Math.floor((t - 0.05) / 0.55) + 1, 1, 3);
  q.lv.forEach((el, i) => flag(el, 'lit', i < level));
  const first = 1 - seg(t, 1.75, 2.05, (p) => p);
  put(q.a, 'opacity', first);
  put(q.a, 'transform', `translateY(${-(1 - first) * 60}px)`);
  put(q.b, 'opacity', seg(t, 1.95, 2.25));
  q.locks.forEach((el, i) => {
    const v = seg(t, 1.95 + i * 0.08, 2.3 + i * 0.08, out);
    put(el, 'opacity', v);
    put(el, 'transform', `translate3d(${(1 - v) * 120}px, ${(1 - v) * -120}px, 0)`);
  });

  // ---- canvas ----
  const W = s.vw, H = s.vh, dpr = Math.min(1.5, devicePixelRatio || 1), c = q.c;
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr; q.list.length = 0; chips.clear(); }
  const g = c.getContext('2d');
  const dt = Math.min(0.05, ((now || 0) - q.last) / 1000 || 0);
  q.last = now || 0;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const wide = W > 800;
  const swing = seg(t, 1.8, 2.5);
  const bw = Math.min(W, H) * mix(0.13, 0.05, swing);
  const mid = mix(wide ? W * 0.7 + H * 0.5 : W * 0.72 + H * 0.7, wide ? W * 0.2 : -80, swing);
  // the slash
  g.fillStyle = '#9db8ff';
  g.beginPath(); g.moveTo(mid - bw, 0); g.lineTo(mid + bw, 0); g.lineTo(mid + bw - H, H); g.lineTo(mid - bw - H, H); g.fill();
  if (first <= 0) { q.list.length = 0; return; }
  // Every lane has its own speed, and the next request waits until the last one has left some room.
  const low = H < 720, lanes = low ? 5 : wide ? 8 : 7, top = H * (low ? 0.66 : wide ? 0.54 : 0.52), span = H * (low ? 0.27 : wide ? 0.4 : 0.34);
  if (!q.lanes || q.lanes.length !== lanes) q.lanes = Array.from({ length: lanes }, () => ({ v: (wide ? 95 : 60) + rnd() * 70 }));
  const add = (lane, x) => {
    const bad = rnd() < 0.55;
    const [text, w] = bad ? BAD[Math.floor(rnd() * BAD.length)] : [GOOD[Math.floor(rnd() * GOOD.length)], 0];
    q.list.push({ text, w, x, lane, y: top + (lane / (lanes - 1)) * span, v: q.lanes[lane].v, vy: 0, life: 1, hit: false });
  };
  if (!q.list.length) q.lanes.forEach((_, l) => { for (let x = W * 0.9 - rnd() * 160; x > -160; x -= 170 + rnd() * 150) add(l, x); });
  q.lanes.forEach((_, l) => {
    const left = q.list.reduce((m, o) => (o.lane === l && !o.hit ? Math.min(m, o.x) : m), W);
    if (left > 30 + rnd() * 90) add(l, -170);
  });
  for (let i = q.list.length - 1; i >= 0; i--) {
    const o = q.list[i];
    const { w, h, img } = chip(o, wide ? 15 : 13, dpr);
    const edge = mid - bw - o.y;
    if (!o.hit && o.w && level >= o.w && o.x + w > edge - 4 && o.x + w < edge + 60) { o.hit = true; o.v = -o.v * 0.7; o.vy = -40 - rnd() * 80; }
    o.x += o.v * dt; o.y += o.vy * dt;
    if (o.hit) { o.vy += 620 * dt; o.life -= dt * 1.15; }
    if (o.x > W + 40 || o.life <= 0) { q.list.splice(i, 1); continue; }
    g.globalAlpha = Math.max(0, o.life) * first;
    g.drawImage(img, o.x, o.y - h / 2, w, h);
    if (o.hit) { g.strokeStyle = '#9db8ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x + w / 2 - h, o.y + h * 0.8); g.lineTo(o.x + w / 2 + h, o.y - h * 0.8); g.stroke(); }
  }
  g.globalAlpha = 1;
}

export function Shield() {
  const ref = useRef(null);
  useScene(ref, (t, s, now) => draw(ref.current, t, s, now), { units: UNITS, stage: '.stage', live: true });
  return (
    <section class="shield seam deep" id="privacy" ref={ref} data-tone="dark" style={{ '--units': UNITS }}>
      <div class="stage">
        <canvas aria-hidden="true" />
        <div class="wrap sh-a">
          <h2>Ads stop here</h2>
          <p>In every app, right on the phone. No VPN, and no company in between that sees your traffic. It is off until you turn it on.</p>
          <ol class="levels">{LEVELS.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ol>
        </div>
        <div class="wrap sh-b">
          <h2>The rest is yours to lock</h2>
          <div class="locks">{LOCKS.map(([n, d]) => <div key={n}><h3>{n}</h3><p>{d}</p></div>)}</div>
        </div>
      </div>
    </section>
  );
}
