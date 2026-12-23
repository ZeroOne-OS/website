import { link } from '../site.js';
import { useFleet, useChangelog } from '../hooks.js';
import { DeviceSwitch, Release, deviceUrl } from '../components/Device.jsx';
import { longDate, tagOf } from '../ota.js';
import { Arrow } from '../components/Icons.jsx';

export function Page() {
  const { devices, device: picked } = useFleet();
  const device = picked || devices[0];
  const releases = useChangelog(device);
  const tag = tagOf(device?.build?.filename);
  const state = (r) => {
    const d = r.date.replace(/-/g, '');
    if (tag && d > tag) return 'Coming in the next build';
    return d === tag ? 'Latest build' : '';
  };
  return (
    <>
      <section class="page tint">
        <div class="wrap">
          <h1>What’s new</h1>
          <p class="lede">Changes and known issues, build by build. Pick your phone to see its own notes.</p>
          <DeviceSwitch label="Phone" device={device} />
        </div>
      </section>
      <div class="wrap log">
        <nav aria-label="Builds" data-lenis-prevent>{releases.map((r) => <a key={r.date} href={`#b${r.date}`}>{longDate(r.date)}</a>)}</nav>
        <div>
          {releases.map((r, i) => (
            <section key={`${device.codename}${r.date}`} id={`b${r.date}`}>
              <div class="log-h"><h2>{longDate(r.date)}</h2>{state(r) && <p class="state">{state(r)}</p>}</div>
              <div><Release release={r} open={i === 0 ? 'all' : 'none'} /></div>
            </section>
          ))}
          {!releases.length && <p>There are no release notes for this phone yet.</p>}
          {device?.build && <a class="more" href={deviceUrl(device)}>Download for {device.name} <Arrow size={18} /></a>}
        </div>
      </div>
    </>
  );
}

export const meta = {
  title: 'What’s new',
  description: 'Release notes and known issues for every ZeroOne OS build, by phone.',
  nav: 'changelog',
};
