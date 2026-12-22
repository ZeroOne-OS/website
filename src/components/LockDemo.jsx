import { useEffect, useState } from 'preact/hooks';
import { link } from '../site.js';

const STYLES = [['stack', 'Stacked'], ['wide', 'Wide'], ['thin', 'Thin']];
const two = (n) => String(n).padStart(2, '0');

/** A small working lock screen: pick a clock, turn the depth effect on and off. */
export function LockDemo() {
  const [style, setStyle] = useState('stack');
  const [depth, setDepth] = useState(true);
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 10000);
    return () => clearInterval(t);
  }, []);
  const h = now ? two(now.getHours()) : '09';
  const m = now ? two(now.getMinutes()) : '41';
  const day = now ? now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Friday 18 December';
  return (
    <div class="demo">
      <div class={`phone clock-${style}`} role="img" aria-label={`Lock screen with the ${style} clock, depth effect ${depth ? 'on' : 'off'}`}>
        <img class="paper" src={link('/assets/brand/hero-mascot.webp')} alt="" width="1000" height="1000" loading="lazy" />
        <p class="day">{day}</p>
        <p class="time"><span>{h}</span><i>:</i><span>{m}</span></p>
        {depth && <img class="paper cut" src={link('/assets/brand/mascot-cutout.webp')} alt="" width="1000" height="1000" loading="lazy" />}
      </div>
      <div class="demo-set">
        <div class="switch" role="group" aria-label="Clock style">
          {STYLES.map(([id, label]) => <button key={id} type="button" aria-pressed={style === id} onClick={() => setStyle(id)}>{label}</button>)}
        </div>
        <label class="toggle"><input id="depth" type="checkbox" role="switch" checked={depth} onChange={(e) => setDepth(e.currentTarget.checked)} />Depth effect</label>
      </div>
    </div>
  );
}
