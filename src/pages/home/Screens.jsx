// What the phone shows after the lock screen. Each part has its markup and a draw(q, t) that the
// story calls with the scroll position. Simplified pictures of ZeroOne, not screenshots.
import { seg, keys, clamp, during, mix, out, put, flag, text } from '../../scroll.js';
import * as I from '../../components/Icons.jsx';

const lin = (p) => p;

/* ---------- home screen ---------- */
const ICONS = [
  [I.CallIcon, 'Phone', 'a'], [I.Chat, 'Messages', 'b'], [I.Person, 'Contacts', 'c'], [I.Picture, 'Gallery', 'd'],
  [I.Sliders, 'Hub', 'e'], [I.Cpu, 'Engine', 'f'], [I.Headphones, 'Dolby', 'b'], [I.Note, 'ZeroLog', 'c'],
];
export function HomeScreen() {
  return (
    <div class="os-home" data-k="home">
      <svg class="os-paper" viewBox="0 0 360 780" preserveAspectRatio="none" aria-hidden="true"><path fill="#dfe7ff" d="M0 0h360v780H0z" /><path fill="#b9caff" d="M0 560L360 200v220L0 780z" /><path fill="#7d9fff" d="M0 700L360 340v80L0 780z" /></svg>
      <div class="os-bar"><span>09:41</span><span class="os-bat"><i /></span></div>
      <div class="os-folder">{[I.Lock, I.Sliders, I.Star, I.Layers, I.Sparkle, I.Bolt].map((Icon, i) => <span key={i}><Icon size={24} /></span>)}<b>Studio</b></div>
      <div class="os-icons">{ICONS.map(([Icon, n, c]) => <span key={n} class={`ic ${c}`}><i><Icon size={26} /></i><b>{n}</b></span>)}</div>
      <div class="os-dock">{ICONS.slice(0, 4).map(([Icon, n, c]) => <span key={n} class={`ic ${c}`}><i><Icon size={26} /></i></span>)}</div>
    </div>
  );
}

/* ---------- Quick Settings ---------- */
const TILES = [[I.Wifi, 'Wi-Fi', 1], [I.Bluetooth, 'Bluetooth', 1], [I.Torch, 'Torch', 0], [I.Moon, 'Sleep', 1], [I.Plane, 'Flight', 0], [I.Rotate, 'Rotate', 0], [I.Shield, 'Ads off', 1], [I.Bolt, 'Turbo', 0]];
const INFO = [
  ['Power and heat', '86%', '31 °C, 4.2 W'],
  ['Agenda and alarm', '07:30', 'Team call at 10:00'],
  ['Network and storage', '48 Mb/s', '112 GB free'],
];
export function Shade() {
  return (
    <div class="qs" data-k="qs" data-look="0">
      <div class="qs-head"><b>09:41</b><span>Wed 23 Dec</span></div>
      <div class="qs-wide">
        <div class="on"><I.Wifi size={22} /><span>Home<small>Connected</small></span></div>
        <div><I.Bluetooth size={22} /><span>Buds<small>LHDC</small></span></div>
      </div>
      <div class="qs-grid">{TILES.map(([Icon, n, on]) => <span key={n} class={on ? 'on' : ''}><i><Icon size={24} /></i><b>{n}</b></span>)}</div>
      <div class="qs-slide"><i data-k="qsBright" /><I.Sun size={20} /></div>
      <div class="qs-info">{INFO.map(([h, v, d], i) => <div key={h} data-k={`qsInfo${i}`}><small>{h}</small><b>{v}</b><span>{d}</span></div>)}</div>
      <div class="qs-media"><i /><span>Night drive<small>Zero Radio</small></span><I.Pause size={24} /></div>
      <div class="qs-media note"><i><I.Chat size={22} /></i><span>Anya<small>Are you on the new build?</small></span></div>
      <i class="qs-grip" />
    </div>
  );
}
Shade.draw = (q, t) => {
  const open = seg(t, 5.9, 6.5) * (1 - seg(t, 8.05, 8.5));
  put(q.qs, 'transform', `translateY(${(open - 1) * 102}%)`);
  put(q.home, 'transform', `scale(${mix(1, 0.92, open)})`);
  put(q.home, 'opacity', mix(1, 0.5, open));
  const st = clamp((t - 7.0) / 0.95) * 4;
  const look = Math.min(4, Math.floor(st + 0.2));
  if (q.qs._l !== look) { q.qs._l = look; q.qs.dataset.look = look; }
  put(q.qs, '--tr', `${keys(st, [[0, 34], [1, 14], [2, 34], [3, 4], [4, 24]])}px`);
  put(q.qs, '--tg', `${keys(st, [[0, 14], [1, 8], [2, 22], [3, 3], [4, 12]])}px`);
  put(q.qsBright, 'transform', `scaleX(${keys(t, [[6.2, 0.25], [6.8, 0.72], [7.6, 0.55]], lin)})`);
  const inf = clamp((t - 6.2) / 1.6) * 2.99;
  [0, 1, 2].forEach((i) => {
    const d = inf - i - 0.5;
    put(q[`qsInfo${i}`], 'opacity', clamp(3.2 - Math.abs(d) * 5.5));
    put(q[`qsInfo${i}`], 'transform', `translateY(${-clamp(d, -1, 1) * 26}px)`);
  });
};

/* ---------- Dynamic Island ---------- */
export function Island() {
  return (
    <div class="isl" data-k="isl">
      <div class="isl-music" data-k="isl0"><i /><span>Night drive<small>Zero Radio</small></span><span class="eq"><b data-k="eq0" /><b data-k="eq1" /><b data-k="eq2" /><b data-k="eq3" /></span></div>
      <div class="isl-call" data-k="isl1"><div><i>AN</i><span>Anya<small>Incoming call</small></span></div><div class="isl-btns"><b>Decline</b><b>Answer</b></div></div>
      <div class="isl-timer" data-k="isl2"><I.Timer size={20} /><b data-k="islTime">04:12</b></div>
    </div>
  );
}
Island.draw = (q, t) => {
  const stops = (a, b, c, d) => keys(t, [[8.5, 92], [8.85, a], [9.08, a], [9.3, b], [9.55, b], [9.72, c], [9.92, c], [10.05, d]], out);
  const h = keys(t, [[8.5, 30], [8.85, 66], [9.08, 66], [9.3, 150], [9.55, 150], [9.72, 44], [9.92, 44], [10.05, 30]], out);
  put(q.isl, 'width', `${stops(312, 332, 164, 92)}px`);
  put(q.isl, 'height', `${h}px`);
  put(q.isl, 'borderRadius', `${Math.min(h / 2, 40)}px`);
  put(q.isl0, 'opacity', during(t, 8.68, 9.14, 0.1));
  put(q.isl1, 'opacity', during(t, 9.16, 9.62, 0.1));
  put(q.isl2, 'opacity', during(t, 9.64, 9.99, 0.08));
  [0, 1, 2, 3].forEach((i) => put(q[`eq${i}`], 'transform', `scaleY(${0.35 + 0.65 * Math.abs(Math.sin(t * 34 + i * 1.7))})`));
  const left = Math.max(0, Math.round(252 - (t - 9.6) * 60));
  text(q.islTime, `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`);
  put(q.isl, 'opacity', 1 - seg(t, 11.95, 12.1));
};

/* ---------- floating windows ---------- */
export function Windows() {
  return (
    <>
      <div class="side-dock" data-k="dock">{[[I.Chat, 'b'], [I.Picture, 'd'], [I.Note, 'c'], [I.CallIcon, 'a']].map(([Icon, c]) => <span key={c} class={`ic ${c}`}><i><Icon size={22} /></i></span>)}</div>
      <div class="win chat" data-k="win2" style="visibility:hidden">
        <div class="win-bar"><b>Messages</b><i /><i /></div>
        <div class="win-chat"><span>Are you on the new build?</span><span class="me">Since this morning</span><span>Send me the link</span></div>
      </div>
      <div class="win" data-k="win" style="visibility:hidden">
        <div class="win-bar" data-k="winBar"><b>Reader</b><i /><i /></div>
        <div class="win-body">
          <div class="win-pic" />
          <h4>From zero</h4>
          <p>Every number starts here. Pull the corner and this page lays itself out again, line by line, because the app behind it never stopped.</p>
          <p>Leave the video running, write a message beside it, and put the window away when you are done.</p>
          <p>It waits in Recents until you need it.</p>
        </div>
      </div>
      <i class="touch" data-k="touch" />
    </>
  );
}
Windows.draw = (q, t) => {
  const on = t > 10.0 && t < 12.6;
  put(q.win, 'visibility', on ? 'visible' : 'hidden');
  put(q.win2, 'visibility', t > 11.3 && on ? 'visible' : 'hidden');
  put(q.touch, 'opacity', during(t, 10.95, 11.62, 0.08));
  put(q.dock, 'transform', `translateX(${(1 - seg(t, 11.35, 11.65)) * 90}px)`);
  if (!on) return;
  const open = seg(t, 10.1, 10.5);
  const x = keys(t, [[10.6, 0], [10.95, 34], [11.3, 22], [11.6, 28], [11.9, 20]]);
  const y = keys(t, [[10.6, 0], [10.95, 170], [11.35, 130], [11.75, 330]]);
  const w = keys(t, [[10.6, 360], [10.95, 226], [11.25, 308], [11.45, 262], [11.7, 278]]);
  const h = keys(t, [[10.6, 780], [10.95, 330], [11.25, 470], [11.45, 356], [11.7, 330]]);
  const f = seg(t, 10.6, 10.95);
  put(q.win, 'width', `${w}px`);
  put(q.win, 'height', `${h}px`);
  put(q.win, 'borderRadius', `${f * 26}px`);
  put(q.win, 'transform', `translate(${x}px, ${y + (1 - open) * 780}px)`);
  put(q.win, 'boxShadow', f > 0 ? `0 ${26 * f}px ${60 * f}px rgb(8 14 40 / ${0.45 * f})` : 'none');
  put(q.winBar, 'height', `${mix(74, 40, f)}px`);
  put(q.touch, 'transform', `translate(${x + w - 22}px, ${y + h - 22}px)`);
  const w2 = seg(t, 11.35, 11.7, out);
  put(q.win2, 'transform', `translate(${mix(-260, 44, w2)}px, ${mix(120, 84, w2)}px)`);
};

/* ---------- a game, sideways ---------- */
const HUD = ['Live ping', 'Crosshair', 'Footstep EQ', 'Visual filters', 'HeatGuard', 'Scorecard'];
const ridge = (seed, base, amp, step, wide) => {
  let d = `M0 360V${base}`;
  for (let x = 0, i = 0; x <= wide + step; x += step, i++) d += `L${x} ${base - ((Math.sin(i * 2.3 + seed) + Math.sin(i * 1.1 + seed * 3)) * 0.5 + 0.5) * amp}`;
  return `${d}V360z`;
};
export function Game() {
  return (
    <div class="land">
      <svg class="g-sky" viewBox="0 0 780 360" width="780" height="360" aria-hidden="true">
        <defs><linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a5c" /><stop offset=".6" stop-color="#4b6cf0" /><stop offset="1" stop-color="#cfdcff" /></linearGradient></defs>
        <path fill="url(#g-sky)" d="M0 0h780v360H0z" />
        <rect x="238" y="42" width="84" height="128" rx="42" fill="none" stroke="#fff" stroke-width="17" />
        <path fill="#9db8ff" d="M200 186L360 26v26L200 212z" />
      </svg>
      {/* as wide as each layer travels, and no wider */}
      {[['#3a56cf', 1, 236, 90, 90, 1100], ['#2338a0', 4, 276, 96, 74, 1500], ['#131f63', 7, 318, 70, 60, 2300]].map(([c, s, b, a, st, w], i) => (
        <svg key={c} class="g-layer" data-k={`g${i}`} viewBox={`0 0 ${w} 360`} width={w} height="360" aria-hidden="true"><path fill={c} d={ridge(s, b, a, st, w)} /></svg>
      ))}
      <svg class="g-layer" data-k="g3" viewBox="0 0 3600 360" width="3600" height="360" aria-hidden="true"><path fill="#080c24" d="M0 318h3600v42H0z" />{[420, 760, 1180, 1420, 1900, 2300, 2700, 3180].map((x, i) => <path key={x} fill="#7d9fff" d={`M${x} 318l${46 + (i % 3) * 18} -${46 + (i % 3) * 18}h20l-${46 + (i % 3) * 18} ${46 + (i % 3) * 18}z`} />)}</svg>
      <svg class="g-hero" data-k="gHero" viewBox="-40 -40 80 80" width="58" height="58" aria-hidden="true"><rect x="-19" y="-28" width="38" height="56" rx="19" fill="none" stroke="#fff" stroke-width="11" /><path fill="#9db8ff" d="M-36 30L30-36h8v8L-28 38h-8z" /></svg>
      <div class="g-filter" data-k="hud3" />
      <div class="hud ping" data-k="hud0"><small>Ping</small><b data-k="ping">24 ms</b></div>
      <svg class="hud cross" data-k="hud1" viewBox="-30 -30 60 60" width="60" height="60" aria-hidden="true"><path d="M0-24v14M0 10v14M-24 0h14M10 0h14" stroke="#fff" stroke-width="3" /><circle r="2.5" fill="#fff" /></svg>
      <svg class="hud steps-eq" data-k="hud2" viewBox="0 0 90 120" width="90" height="120" aria-hidden="true">{[26, 48, 70].map((r) => <path key={r} d={`M8 ${60 - r * 0.7}A${r} ${r} 0 0 1 8 ${60 + r * 0.7}`} fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity={1 - r / 110} />)}</svg>
      <div class="hud heat" data-k="hud4"><small>HeatGuard</small><span><i data-k="heat" /></span></div>
      <div class="hud score" data-k="hud5"><small>Run saved</small><b>Scorecard</b><span>{[60, 72, 66, 80, 74, 84, 78, 88, 82, 86].map((h, i) => <i key={i} style={{ height: `${h * 0.5}px` }} />)}</span></div>
    </div>
  );
}
Game.List = HUD;
Game.draw = (q, t, s) => {
  if (t < 11.8) return;
  const run = (t - 12) * 1000;
  [0.1, 0.24, 0.5, 1].forEach((v, i) => put(q[`g${i}`], 'transform', `translateX(${-run * v * 0.85}px)`));
  put(q.gHero, 'transform', `translate(190px, ${268 - Math.abs(Math.sin(t * 7)) * 74}px) rotate(${run * 0.9}deg)`);
  HUD.forEach((_, i) => {
    const v = seg(t, 12.8 + i * 0.2, 12.95 + i * 0.2);
    put(q[`hud${i}`], 'opacity', v);
    if (q[`hudl${i}`]) flag(q[`hudl${i}`], 'lit', v > 0.5);
  });
  text(q.ping, `${22 + Math.round(Math.abs(Math.sin(t * 9)) * 9)} ms`);
  put(q.heat, 'transform', `scaleX(${keys(t, [[13.4, 0.35], [13.9, 0.8], [14.2, 0.52]])})`);
};
