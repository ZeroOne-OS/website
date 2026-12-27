import { useState } from 'preact/hooks';
import { link } from '../site.js';
import { useFleet, selectDevice, DEVICES } from '../hooks.js';
import { fileSize, longDate, tagOf } from '../ota.js';
import { Arrow, Search } from './Icons.jsx';

/** Pages exist for devices known at build time; a brand-new one opens through the query. */
export const deviceUrl = (d) => link(DEVICES.some((x) => x.codename === d.codename)
  ? `/download/${d.codename}/` : `/download/?device=${encodeURIComponent(d.codename)}`);

/** Cards that lead to a device's download page. A search field appears once the list is long. */
export function DeviceCards({ heading: H = 'h2' }) {
  const { devices } = useFleet();
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const shown = devices.filter((d) => `${d.name} ${d.codename} ${d.chipset || ''} ${d.maintainer}`.toLowerCase().includes(t));
  return (
    <>
      {devices.length > 6 && (
        <label class="field"><Search size={18} /><span class="sr">Search phones</span>
          <input id="phone-search" type="search" placeholder="Phone or codename" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
        </label>
      )}
      <div class="phones">
        {shown.map((d) => (
          <a key={d.codename} href={deviceUrl(d)} onClick={() => selectDevice(d.codename)}>
            <H>{d.name}</H>
            <span>{d.build ? `${longDate(tagOf(d.build.filename))}, ${fileSize(d.build.size)}` : 'No build yet'}</span>
            <code>{d.codename}</code>
            <Arrow size={20} />
          </a>
        ))}
        {!shown.length && <p>No supported phone matches “{q.trim()}”.</p>}
      </div>
    </>
  );
}

/** Buttons that set which phone a page is about. */
export function DeviceSwitch({ label, device }) {
  const { devices } = useFleet();
  return (
    <div class="switch" role="group" aria-label={label}>
      {devices.map((d) => (
        <button key={d.codename} type="button" aria-pressed={d.codename === device?.codename} onClick={() => selectDevice(d.codename)}>{d.name}</button>
      ))}
    </div>
  );
}

/** Release notes use **bold** and `code` inside a line. */
export function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((t, i) => {
    if (t.startsWith('**')) return <strong key={i}>{t.slice(2, -2)}</strong>;
    if (t.startsWith('`')) return <code key={i}>{t.slice(1, -1)}</code>;
    return t;
  });
}

/**
 * One release, as groups that open and close: first what changed on every phone, then what only
 * concerns this one. `open`: "all", "first" or "none".
 */
export function Release({ release, open = 'first' }) {
  const parts = [
    ['Every phone', release.groups.filter((g) => g.source)],
    ['This phone', release.groups.filter((g) => !g.source)],
  ].filter(([, groups]) => groups.length);
  return parts.map(([name, groups], n) => (
    <div key={name}>
      {(parts.length > 1 || groups[0].source) && <p class="state">{name}</p>}
      {groups.map((g, i) => (
        <details key={g.title} class="notes" open={open === 'all' || (open === 'first' && n + i === 0)}>
          <summary><h3>{g.title}</h3><small>{g.items.length}</small></summary>
          <ul>{g.items.map((it, k) => <li key={k}>{it.title && <b><Inline text={it.title} /></b>} <Inline text={it.text} /></li>)}</ul>
        </details>
      ))}
    </div>
  ));
}
