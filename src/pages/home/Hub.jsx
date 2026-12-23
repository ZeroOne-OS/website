// ZeroOne Hub: a picker wheel that scrolling turns, with the tools of the chosen group beside it.
import { useRef } from 'preact/hooks';
import { useScene, clamp, mix } from '../../scroll.js';
import { HUB } from '../../features.js';
import { link } from '../../site.js';
import * as I from '../../components/Icons.jsx';

const EACH = 0.62, UNITS = HUB.length * EACH + 1.35, ANGLE = 21;

function draw(root, t, s) {
  const q = root._q || (root._q = { items: [...root.querySelectorAll('.wheel li')], sets: [...root.querySelectorAll('.toolset')] });
  const raw = clamp((t - 0.1) / EACH, 0, HUB.length - 1);
  const i = Math.floor(raw), f = raw - i;
  // hold each name for a moment, then turn quickly to the next
  const pos = Math.min(HUB.length - 1, i + clamp((f - 0.45) / 0.55) ** 2 * (3 - 2 * clamp((f - 0.45) / 0.55)));
  const R = (s.vw > 800 ? 0.3 : 0.17) * s.vh;
  q.items.forEach((el, k) => {
    const a = (k - pos) * ANGLE;
    const hide = Math.abs(a) > 80;
    el.style.visibility = hide ? 'hidden' : 'visible';
    if (hide) return;
    const near = clamp(1 - Math.abs(k - pos));
    el.style.transform = `rotateX(${-a}deg) translateZ(${R * 1.35}px)`;
    el.style.opacity = mix(Math.cos((a * Math.PI) / 180) ** 2 * 0.34, 1, near);
    el.style.fontVariationSettings = `"wdth" ${mix(64, 92, near).toFixed(1)}, "wght" ${mix(560, 840, near).toFixed(0)}`;
  });
  root.querySelector('.wheel ul').style.transform = `translateZ(${-R * 1.35}px)`;
  q.sets.forEach((el, k) => {
    const d = k - pos;
    const v = clamp(1 - Math.abs(d) * 2.6);
    el.style.opacity = v;
    el.style.visibility = v > 0 ? 'visible' : 'hidden';
    el.style.transform = `translate3d(0, ${d * 130}px, 0)`;
  });
}

export function Hub() {
  const ref = useRef(null);
  useScene(ref, (t, s) => draw(ref.current, t, s), { units: UNITS, stage: '.stage' });
  return (
    <section class="hub seam night" id="hub" ref={ref} data-tone="dark" style={{ '--units': UNITS }}>
      <div class="stage">
        <div class="wrap hub-in">
          <div class="hub-top"><h2>Everything else lives in the Hub</h2><a class="more" href={link('/features/')}>See every feature <I.Arrow size={18} /></a></div>
          <div class="wheel" aria-hidden="true"><ul>{HUB.map(([n]) => <li key={n}>{n}</li>)}</ul></div>
          <div class="toolsets">
            {HUB.map(([n, line, tools]) => (
              <div class="toolset" key={n}>
                <h3>{n}</h3><p>{line}</p>
                <dl>{tools.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
