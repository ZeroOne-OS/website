// Four apps side by side. Scrolling down moves the row sideways; the names travel faster than the
// screens, and each screen acts out one thing the app does.
import { useRef } from 'preact/hooks';
import { useScene, seg, keys, clamp, mix, ease, out } from '../../scroll.js';
import { APPS } from '../../features.js';
import { link } from '../../site.js';
import * as I from '../../components/Icons.jsx';

const STEP = 1.15, UNITS = STEP * 3 + 2.1;

const CallMock = () => (
  <div class="mock call">
    <div class="call-who"><i>AN</i><b>Anya</b><span data-m="callState">Incoming call</span></div>
    <div class="call-dock" data-m="dock"><span><I.Mic size={24} /></span><span><I.Volume size={24} /></span><span><I.Dial size={24} /></span></div>
    <div class="call-slide" data-m="slide"><span>Slide to answer</span><i data-m="knob"><I.CallIcon size={26} /></i></div>
  </div>
);
const ChatMock = () => (
  <div class="mock chat-list">
    <h4>Codes</h4>
    <div class="code-card"><small>My Bank, now</small><b>482 913</b><button type="button" tabIndex={-1} data-m="copy">Copy</button></div>
    {[['Parcel service', 'Arriving today, 14:00 to 16:00'], ['Anya', 'Send me the link'], ['Studio group', 'Raka: the new build is up']].map(([n, m]) => <div key={n} class="chat-row"><i>{n.slice(0, 1)}</i><span><b>{n}</b>{m}</span></div>)}
    <div class="mock-tabs"><span>Chats</span><span class="on">Codes</span><span>Vault</span></div>
  </div>
);
const PeopleMock = () => (
  <div class="mock people">
    <h4>Tidy up</h4>
    <div class="dupes">
      <div class="dupe" data-m="d0"><i>AN</i><b>Anya</b><span>Mobile</span><span>Birthday</span></div>
      <div class="dupe" data-m="d1"><i>AN</i><b>Anya P.</b><span>Work</span><span>Mail</span></div>
      <div class="dupe both" data-m="d2"><i>AN</i><b>Anya P.</b><span>Mobile</span><span>Work</span><span>Mail</span><span>Birthday</span></div>
    </div>
    <p data-m="merged">Merged, nothing lost</p>
    <div class="mock-tabs"><span>Contacts</span><span>Groups</span><span class="on">Tidy up</span></div>
  </div>
);
const SHOTS = ['her a', 'g1', 'g2', 'g3', 'her b', 'g4', 'g5', 'g1', 'g3', 'her c', 'g2', 'g5', 'g4', 'g1', 'her a', 'g3'];
const PhotoMock = () => (
  <div class="mock photos">
    <div class="shots">{SHOTS.map((c, i) => <i key={i} class={`shot ${c}`} data-m={`s${i}`} style={c.startsWith('her') ? { backgroundImage: `url(${link('/assets/brand/hero-mascot.webp')})` } : undefined} />)}</div>
    <i class="touch" data-m="f0" /><i class="touch" data-m="f1" />
    <div class="mock-tabs"><span class="on">Photos</span><span>Albums</span><span>Clean up</span></div>
  </div>
);
const MOCKS = { phone: CallMock, messages: ChatMock, contacts: PeopleMock, gallery: PhotoMock };

function draw(root, t, s) {
  const q = root._q || (root._q = Object.fromEntries([...root.querySelectorAll('[data-m]')].map((e) => [e.dataset.m, e])));
  const W = s.vw;
  if (s.dirty) APPS.forEach((_, i) => q[`mock${i}`].style.setProperty('--fit', q[`mock${i}`].clientHeight / 640));
  const pos = keys(t, [[0.55, 0], [STEP, 1], [STEP + 0.25, 1], [STEP * 2, 2], [STEP * 2 + 0.25, 2], [STEP * 3, 3]], (p) => ease(p) * 0.6 + p * 0.4);
  q.row.style.transform = `translate3d(${-pos * W}px, 0, 0)`;
  APPS.forEach((a, i) => {
    const d = i - pos;                                  // 0 when centered
    if (Math.abs(d) > 1.3) return;
    q[`name${i}`].style.transform = `translate3d(${d * W * 0.45}px, 0, 0)`;
    q[`name${i}`].style.fontVariationSettings = `"wdth" ${mix(96, 62, clamp(Math.abs(d))).toFixed(1)}, "wght" 850`;
    q[`mock${i}`].style.transform = `perspective(1400px) translate3d(${d * W * 0.16}px, 0, 0) rotateY(${clamp(d, -1, 1) * -34}deg)`;
    q[`txt${i}`].style.opacity = 1 - clamp(Math.abs(d) * 2.4 - 0.2);
  });
  const p = (i) => t - i * STEP;
  const sl = seg(p(0), 0, 0.34);
  q.knob.style.transform = `translateX(${sl * 208}px)`;
  q.slide.style.opacity = 1 - seg(p(0), 0.32, 0.42);
  q.dock.style.opacity = seg(p(0), 0.38, 0.5);
  q.dock.style.transform = `translateY(${(1 - seg(p(0), 0.36, 0.56, out)) * 40}px)`;
  q.callState.textContent = p(0) > 0.34 ? `00:0${Math.min(9, Math.floor((p(0) - 0.34) * 14))}` : 'Incoming call';
  const done = p(1) > 0.02;
  if (q.copy._d !== done) { q.copy._d = done; q.copy.textContent = done ? 'Copied' : 'Copy'; q.copy.classList.toggle('done', done); }
  const mg = seg(p(2), -0.3, 0.1), fin = seg(p(2), 0.08, 0.2);
  q.d0.style.transform = `translate(${mix(-6, 74, mg)}px, ${mix(0, 60, mg)}px) rotate(${mix(-4, 0, mg)}deg)`;
  q.d1.style.transform = `translate(${mix(154, 74, mg)}px, ${mix(120, 60, mg)}px) rotate(${mix(5, 0, mg)}deg)`;
  q.d0.style.opacity = q.d1.style.opacity = 1 - fin;
  q.d2.style.opacity = fin;
  q.d2.style.transform = `scale(${mix(0.86, 1, fin)})`;
  q.merged.style.opacity = fin;
  const z = seg(p(3), -0.35, 0.5), cols = mix(4, 2, z), gap = 5, size = (320 - gap * (cols - 1)) / cols;
  SHOTS.forEach((_, i) => {
    const a = [i % 4, Math.floor(i / 4)], b = [i % 2, Math.floor(i / 2)];
    const s4 = (320 - gap * 3) / 4, s2 = (320 - gap) / 2;
    const e2 = z;
    const x = mix(a[0] * (s4 + gap), b[0] * (s2 + gap), e2), y = mix(a[1] * (s4 + gap), b[1] * (s2 + gap), e2);
    Object.assign(q[`s${i}`].style, { transform: `translate(${x}px, ${y}px)`, width: `${mix(s4, s2, e2)}px`, height: `${mix(s4, s2, e2)}px` });
  });
  const spread = mix(26, 110, z), f = clamp((p(3) + 0.45) * 8) * (1 - seg(p(3), 0.5, 0.62));
  q.f0.style.transform = `translate(${160 - spread}px, ${260 + spread}px)`;
  q.f1.style.transform = `translate(${160 + spread}px, ${260 - spread}px)`;
  q.f0.style.opacity = q.f1.style.opacity = f;
}

export function Apps() {
  const ref = useRef(null);
  useScene(ref, (t, s) => draw(ref.current, t, s), { units: UNITS, stage: '.stage' });
  return (
    <section class="apps" id="apps" ref={ref} data-tone="paper" style={{ '--units': UNITS }}>
      <div class="stage">
        <h2 class="sr">Zero App Suite</h2>
        <div class="apps-row" data-m="row">
          {APPS.map((a, i) => {
            const Mock = MOCKS[a.id];
            return (
              <article key={a.id} class="app">
                <h3 data-m={`name${i}`}>{a.name}</h3>
                <div class="app-mock" data-m={`mock${i}`} aria-hidden="true"><Mock /></div>
                <div class="app-txt" data-m={`txt${i}`}>
                  <p class="app-line">{a.line}</p>
                  <dl>{a.list.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}</dl>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
