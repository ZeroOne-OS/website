// A tilted wall of small phones and parts. Scrolling moves its rows along the slash, and every
// half screen the whole wall changes style, the way one choice in ZeroOne restyles the system.
import { useRef } from 'preact/hooks';
import { useScene, clamp, mix, out, put, flag, attr, seg } from '../../scroll.js';
import { link } from '../../site.js';

const UNITS = 3.2;
const LOOKS = ['ZeroOne', 'M3 Expressive', 'Soft Depth', 'ZeroOne Glass'];

/* ---------- small pictures ---------- */
const DOTS = { 0: '0111010001100011000110001100010111', 9: '0111010001100010111100001100010111', 4: '0001000110010101001011111000100001', 1: '0010001100001000010000100001000111' };
const Dots = ({ d, x, y }) => [...DOTS[d]].map((v, i) => <circle key={i} cx={x + (i % 5) * 11} cy={y + Math.floor(i / 5) * 11} r="4.2" opacity={v === '1' ? 1 : 0.16} />);
const Svg = ({ box = '0 0 150 150', ...p }) => <svg viewBox={box} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" {...p} />;

const FACES = {
  stack: () => <p class="f-stack"><span>09</span><span>41</span></p>,
  split: () => <p class="f-split"><span>09</span><i /><span>41</span></p>,
  hollow: () => <p class="f-stack hollow"><span>09</span><span>41</span></p>,
  word: () => <p class="f-word">nine<br />forty<br />one</p>,
  dots: () => <Svg box="0 0 150 300" fill="currentColor" stroke="none"><Dots d="0" x={22} y={58} /><Dots d="9" x={84} y={58} /><Dots d="4" x={22} y={150} /><Dots d="1" x={84} y={150} /></Svg>,
  dial: () => <Svg box="0 0 150 300" stroke-width="5"><circle cx="75" cy="112" r="55" opacity=".35" /><path d="M75 112L45 84" stroke-width="10" /><path d="M75 112l22-39" /><circle cx="75" cy="112" r="5" fill="currentColor" /><path d="M40 222h70M56 244h38" stroke-width="8" opacity=".6" /></Svg>,
  orbit: () => <Svg box="0 0 150 300" stroke-width="3"><circle cx="75" cy="150" r="24" /><circle cx="75" cy="150" r="46" opacity=".6" /><circle cx="75" cy="150" r="68" opacity=".35" /><circle cx="51" cy="150" r="9" fill="currentColor" stroke="none" /><circle cx="111" cy="121" r="7" fill="currentColor" stroke="none" /><circle cx="60" cy="84" r="5" fill="currentColor" stroke="none" /></Svg>,
  cover: () => <><p class="f-cover">941</p><img src={link('/assets/brand/mascot-cutout.webp')} alt="" width="640" height="640" loading="lazy" decoding="async" /></>,
  thin: () => <p class="f-thin">09:41</p>,
};
const PARTS = {
  battery: () => <Svg stroke-width="5"><rect x="22" y="24" width="106" height="26" rx="13" /><rect x="28" y="30" width="70" height="14" rx="7" fill="currentColor" stroke="none" /><rect x="22" y="64" width="22" height="24" rx="6" fill="currentColor" /><rect x="50" y="64" width="22" height="24" rx="6" fill="currentColor" /><rect x="78" y="64" width="22" height="24" rx="6" fill="currentColor" /><rect x="106" y="64" width="22" height="24" rx="6" opacity=".4" /><path d="M34 124a16 16 0 1 1 26 6M104 102l-14 18h20l-14 18" /></Svg>,
  volume: () => <div class="p-bars">{[62, 88, 40].map((h) => <i key={h}><b style={{ height: `${h}%` }} /></i>)}</div>,
  finger: () => <Svg stroke-width="6"><path d="M75 78v14M59 104V78a16 16 0 0 1 32 0v22M43 96V78a32 32 0 0 1 64 0v14M36 52a48 48 0 0 1 78 0M75 116v8" /></Svg>,
  islands: () => <div class="p-isl"><i /><i /><i /></div>,
  tiles: () => <div class="p-tiles">{[1, 0, 1, 1, 1, 0, 0, 1, 1].map((v, i) => <i key={i} class={v ? 'on' : ''} />)}</div>,
  fonts: () => <p class="p-font"><b>Aa</b><i>Aa</i><u>Aa</u></p>,
  boot: () => <Svg stroke-width="15"><rect x="45" y="26" width="60" height="98" rx="30" /><path d="M20 128L130 18" stroke-width="13" class="hot" /></Svg>,
  back: () => <Svg stroke-width="8"><path d="M46 34L26 54l20 20M86 54H62l12-12M62 54l12 12M124 34v40l-24-20zM46 92l-20 14 20 14M66 106h20M118 88l-18 18 18 18" /></Svg>,
  shapes: () => <Svg stroke="none" fill="currentColor"><circle cx="46" cy="46" r="24" /><rect x="80" y="22" width="48" height="48" rx="16" /><path d="M46 78l8 12 14-2-1 14 10 9-12 8-2 14-14-4-12 8-6-13-14-3 6-12-6-13 14-3 6-12z" class="hot" /><rect x="80" y="80" width="48" height="48" rx="7" /></Svg>,
  wave: () => <Svg stroke-width="8">{[30, 62, 96, 74, 44, 84, 36].map((h, i) => <path key={i} d={`M${24 + i * 17} ${75 - h / 2}v${h}`} />)}</Svg>,
};

// Letters are the paint: a deep, b pale, c accent, d ink.
const ROWS = [
  ['stack a', 'battery b/finger c', 'word d', 'orbit b', 'tiles a/fonts d', 'hollow c', 'dial a', 'volume b/back d', 'split a'],
  ['shapes d/islands b', 'cover c', 'dots d', 'wave a/boot b', 'thin b', 'stack c', 'finger d/battery a', 'word a', 'orbit d'],
  ['dial b', 'fonts a/volume c', 'hollow a', 'split d', 'back b/shapes a', 'cover a', 'dots b', 'tiles d/wave c', 'stack d'],
  ['word c', 'boot d/islands c', 'stack b', 'orbit a', 'volume d/tiles b', 'dial c', 'hollow d', 'battery c/fonts b', 'dots a'],
];
const Cell = ({ of }) => {
  if (!of.includes('/')) { const [k, c] = of.split(' '); const F = FACES[k]; return <div class={`face fc-${k} ${c}`}><F /></div>; }
  return <div class="pair">{of.split('/').map((p) => { const [k, c] = p.split(' '); const P = PARTS[k]; return <div key={p} class={`part pt-${k} ${c}`}><P /></div>; })}</div>;
};

function draw(root, t, s) {
  const q = root._q || (root._q = { wall: root.querySelector('.wall'), rows: [...root.querySelectorAll('.wall-row')], looks: [...root.querySelectorAll('.wall-looks li')], cover: root.querySelector('.wall-cover') });
  const W = s.vw, H = s.vh, wide = W > 800;
  const k = clamp(t / (UNITS - 1));
  const size = (wide ? Math.max(W / 1440, H / 900) : Math.max(W / 560, H / 1050));
  const cx = wide ? W * 0.72 : W * 0.66, cy = wide ? H * 0.58 : H * 0.74;
  put(q.wall, 'transform', `translate3d(${cx}px, ${cy}px, 0) scale(${size * mix(1.22, 0.92, out(k))}) rotateX(${mix(34, 22, k)}deg) rotateZ(-45deg)`);
  q.rows.forEach((r, i) => put(r, 'transform', `translate3d(${(i % 2 ? 1 : -1) * mix(-190, 190, k)}px, 0, 0)`));
  // the page color covers the wall up to the line of the slash, and the text sits on it
  const c = (wide ? W * 0.74 : H * 0.44 + W) + (1 - seg(t, -0.6, 0.15, out)) * W * 0.5;
  put(q.cover, 'transform', `rotate(-45deg) translate(-50%, ${(c * Math.SQRT1_2).toFixed(1)}px) translateY(-100%)`);
  const look = clamp(Math.floor(k * 3.999), 0, 3);
  attr(q.wall, 'data-look', look);
  q.looks.forEach((l, i) => flag(l, 'lit', i === look));
}

export function Wall() {
  const ref = useRef(null);
  useScene(ref, (t, s) => draw(ref.current, t, s), { units: UNITS, stage: '.stage' });
  return (
    <section class="wallscene seam paper" id="looks" ref={ref} data-tone="paper" style={{ '--units': UNITS }}>
      <div class="stage">
        <div class="wall-cam" aria-hidden="true">
          <div class="wall" data-look="0">{ROWS.map((r, i) => <div key={i} class="wall-row">{r.map((c) => <Cell key={c} of={c} />)}</div>)}</div>
        </div>
        <i class="wall-cover" aria-hidden="true" />
        <div class="wrap wall-txt">
          <h2>Nobody else’s phone looks like this</h2>
          <p>Pick a style once, and the shade, the island and the lock screen change together. Then take any part and make it your own.</p>
          <ul class="wall-looks">{LOOKS.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
