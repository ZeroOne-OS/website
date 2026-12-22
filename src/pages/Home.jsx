import { link } from '../site.js';
import { useFleet, selectDevice } from '../hooks.js';
import { DeviceCards, deviceUrl, Inline } from '../components/Device.jsx';
import { LockDemo } from '../components/LockDemo.jsx';
import { notesFor, longDate, tagOf } from '../ota.js';
import * as I from '../components/Icons.jsx';

const FEATURES = [
  [I.Sliders, 'Quick Settings', 'Rearrange the tiles, and keep notifications and controls in separate panels.'],
  [I.Apps, 'Launcher and windows', 'Resize folders on the home screen. Float any app, then park it in Recents.'],
  [I.Shield, 'Privacy', 'Lock or hide apps, use a private space, and block Quick Settings while the phone is locked.'],
  [I.Cpu, 'Performance', 'Give each app or game its own profile in ZeroEngine.'],
  [I.Headphones, 'Sound', 'Equalizer profiles in ZeroDolby. Hi-res Bluetooth codecs where the phone supports them.'],
  [I.Smartphone, 'Its own apps', 'Phone, Messages, Contacts and Gallery, plus Google Play in official builds.'],
];

const STEPS = [
  ['Get the build for your phone', 'Every phone has its own page with the ROM, the extra files and their checksums.', 'Choose your phone', '/download/'],
  ['Install it once with a PC', 'You need an unlocked bootloader. The guide fills in the right commands for your phone.', 'Open the install guide', '/wiki/install/'],
  ['Update from Settings', 'New builds arrive over the air. Your apps and data stay where they are.', 'How updating works', '/wiki/install/#updating'],
];

const BUILDERS = [
  ['Build from source', 'Set up Linux, sync the code and build a ZIP.', '/wiki/build/'],
  ['Bring up a device', 'Start from a working LineageOS 24.0 device tree.', '/wiki/device-bringup/'],
  ['Become a maintainer', 'Ship official builds for a phone you own.', '/wiki/maintainers/'],
  ['Send a change', 'Branches, commit style and pull requests.', '/wiki/contributing/'],
];

function Latest({ d }) {
  const { current } = notesFor(d.changelog, d.build);
  const items = (current?.groups || []).filter((g) => !g.known).flatMap((g) => g.items);
  return (
    <article>
      <h3>{d.name}</h3>
      <p>{longDate(tagOf(d.build.filename))}</p>
      <ul>{items.slice(0, 4).map((it, i) => <li key={i}><Inline text={!it.title.includes(' ') ? [it.title, it.text].filter(Boolean).join(': ') : it.title} /></li>)}</ul>
      <a class="more" href={deviceUrl(d)} onClick={() => selectDevice(d.codename)}>See this build <I.Arrow size={18} /></a>
    </article>
  );
}

export function Home() {
  const { devices } = useFleet();
  return (
    <>
      <section class="hero">
        <div class="wrap">
          <div class="hero-text">
            <h1>Make Android&nbsp;17 your own</h1>
            <p class="lede">ZeroOne OS is a free, open-source ROM built on LineageOS. It adds its own lock screen, apps and controls, and updates over the air.</p>
            <h2>Choose your phone</h2>
            <DeviceCards heading="h3" />
            <a class="more" href={link('/wiki/device-bringup/')}>Phone not listed? Port ZeroOne to it <I.Arrow size={18} /></a>
          </div>
          <div class="hero-art" aria-hidden="true">
            <svg viewBox="0 0 600 640"><rect class="zero" x="150" y="50" width="300" height="540" rx="150" /><path class="slash" d="M-420 897L1020-317v112L-420 1009z" /></svg>
            <img src={link('/assets/brand/mascot-cutout.webp')} alt="" width="1000" height="1000" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section class="band" id="features">
        <div class="wrap lock">
          <div>
            <h2>A lock screen with depth</h2>
            <p class="lede">Lock Studio finds the subject in your wallpaper and puts the clock behind it. That happens on the phone, without uploading the photo.</p>
            <p>Pick a clock and see it move. This is a simplified preview of the real editor.</p>
          </div>
          <LockDemo />
        </div>
      </section>

      <section class="band tint">
        <div class="wrap">
          <h2>What else is inside</h2>
          <div class="feats">
            {FEATURES.map(([Icon, h, p]) => <div key={h}><Icon size={26} /><h3>{h}</h3><p>{p}</p></div>)}
          </div>
          <p class="fine">Some features depend on the hardware. Each phone’s release notes say what applies to it.</p>
        </div>
      </section>

      <section class="band">
        <div class="wrap">
          <div class="head"><h2>In the latest builds</h2><a class="more" href={link('/changelog/')}>All release notes <I.Arrow size={18} /></a></div>
          <div class="latest">{devices.filter((d) => d.build).map((d) => <Latest key={d.codename} d={d} />)}</div>
        </div>
      </section>

      <section class="band tint">
        <div class="wrap">
          <h2>From download to daily use</h2>
          <ol class="path">
            {STEPS.map(([h, p, cta, href]) => (
              <li key={h}><h3>{h}</h3><p>{p}</p><a class="more" href={link(href)}>{cta} <I.Arrow size={18} /></a></li>
            ))}
          </ol>
        </div>
      </section>

      <section class="band blue">
        <div class="wrap builders">
          <div>
            <h2>Build it, port it, improve it</h2>
            <p class="lede">The source is public, and the guides cover the whole way from an empty folder to an official release.</p>
          </div>
          <div>{BUILDERS.map(([h, p, href]) => <a key={h} href={link(href)}><b>{h}</b><span>{p}</span><I.Arrow size={20} /></a>)}</div>
        </div>
      </section>
    </>
  );
}

export const homeMeta = {
  title: 'ZeroOne OS: an Android 17 ROM',
  description: 'ZeroOne OS is a free, open-source Android 17 ROM based on LineageOS. Choose your phone to find its latest build, install guide and release notes.',
  nav: 'home',
};
