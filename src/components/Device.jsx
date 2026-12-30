import { useRef, useState } from 'preact/hooks';
import { link } from '../site.js';
import { useFleet, selectDevice, DEVICES } from '../hooks.js';
import { brandsOf, namesOf } from '../devices.js';
import { fileSize, longDate, tagOf } from '../ota.js';
import { Arrow, Search } from './Icons.jsx';

/** Pages exist for devices known at build time; a brand-new one opens through the query. */
export const deviceUrl = (d) => link(DEVICES.some((x) => x.codename === d.codename)
  ? `/download/${d.codename}/` : `/download/?device=${encodeURIComponent(d.codename)}`);

/** A brand's page, with the same detour for a brand that is newer than the site. */
export const BUILT_BRANDS = brandsOf(DEVICES).filter((b) => b.count);
export const brandUrl = (id) => link(BUILT_BRANDS.some((b) => b.id === id) ? `/download/${id}/` : `/download/?brand=${encodeURIComponent(id)}`);

/** Cards that lead to a device's download page. `phones`: [{ name, device }]. */
export const PhoneCards = ({ phones, heading: H = 'h2' }) => (
  <div class="phones">
    {phones.map(({ name, device: d }) => (
      <a key={d.codename + name} href={deviceUrl(d)} onClick={() => selectDevice(d.codename)}>
        <H>{name}</H>
        <span>{d.build ? `${longDate(tagOf(d.build.filename))}, ${fileSize(d.build.size)}` : 'No build yet'}</span>
        {name !== d.name && <span>Same build as {namesOf(d).map((n) => n.name).filter((n) => n !== name).join(', ')}</span>}
        <code>{d.codename}</code>
        <Arrow size={20} />
      </a>
    ))}
  </div>
);

const wordsOf = (d) => `${d.name} ${d.codename} ${d.chipset || ''} ${d.maintainer} ${namesOf(d).map((n) => `${n.brand} ${n.series}`).join(' ')}`.toLowerCase();

/**
 * Every phone, with a search field once the list is long. With children, the field is always there
 * and the children take the place of the list until something is typed.
 */
export function DeviceCards({ heading, children }) {
  const { devices } = useFleet();
  const [q, setQ] = useState('');
  const box = useRef(null);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = devices.filter((d) => words.every((w) => wordsOf(d).includes(w)));
  const found = words.length > 0;
  return (
    <div class="phone-finder" ref={box}>
      {(children || devices.length > 6) && (
        <label class="field"><Search size={20} /><span class="sr">Search phones</span>
          <input id="phone-search" type="search" placeholder="Phone or codename" autocomplete="off" value={q} onInput={(e) => setQ(e.currentTarget.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && found) box.current.querySelector('.phones a')?.click(); }} />
        </label>
      )}
      <p class="sr" role="status">{found && `${shown.length} ${shown.length === 1 ? 'result' : 'results'}`}</p>
      {children && !found ? children : <PhoneCards phones={shown.map((device) => ({ name: device.name, device }))} heading={heading} />}
      {found && !shown.length && <p>No supported phone matches “{q.trim()}”.</p>}
    </div>
  );
}

/** One card per brand. */
export function BrandCards() {
  const { devices } = useFleet();
  return (
    <div class="brands">
      {brandsOf(devices).map((b) => (b.count ? (
        <a key={b.id} href={brandUrl(b.id)}>
          <h2>{b.name}</h2>
          <span>{b.series.map((s) => s.name).join(', ')}</span>
          <small>{b.count} {b.count === 1 ? 'phone' : 'phones'}</small>
          <Arrow size={22} />
        </a>
      ) : <div key={b.id}><h2>{b.name}</h2><span>No phones yet</span></div>))}
    </div>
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
