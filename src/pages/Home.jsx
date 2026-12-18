import { Wordmark } from '../components/Wordmark.jsx';
import { useState } from 'preact/hooks';
import { link, SPONSOR } from '../site.js';
import { useDevicesFleet } from '../hooks.js';
import * as I from '../components/Icons.jsx';

const MODULES = [
  {
    id: 'lockstudio',
    name: 'Zero Lock Studio',
    tag: 'AGSL · U2-Net AI',
    headline: 'Customize your lock screen',
    summary: 'Pick a clock style and preview it before applying it. Zero Lock Studio can separate the subject in your wallpaper on the device to create a depth effect.',
    specs: ['Clock styles', 'AGSL effects', 'On-device wallpaper depth', 'Live preview'],
    screen: 'lock',
  },
  {
    id: 'serene',
    name: 'Serene Editorial UI',
    tag: 'SystemUI · Hub · Settings',
    headline: 'Quick Settings and system apps',
    summary: 'Adjust the Quick Settings layout and use separate panels for notifications and controls. The updated look also appears in Settings and ZeroOne Hub.',
    specs: ['Split notification shade', 'Background blur', 'Dynamic Island', 'Updated Settings'],
    screen: 'shade',
  },
  {
    id: 'launcher',
    name: 'Launcher & floating windows',
    tag: 'ZeroLauncher · Shell',
    headline: 'Organize apps and switch between them',
    summary: 'Resize folders on the home screen and minimize floating windows to the recent apps list.',
    specs: ['Resizable folders', 'App shortcuts', 'Floating windows', 'Minimize to Recents'],
    screen: 'launcher',
  },
  {
    id: 'media',
    name: 'ZeroDolby & Display',
    tag: 'Audio · HDR · Color',
    headline: 'Adjust audio and display settings',
    summary: 'ZeroDolby offers equalizer profiles. Dolby Vision and Bluetooth codecs such as aptX Lossless and LHDC 5.0 depend on device and accessory support.',
    specs: ['Equalizer profiles', 'Dolby Vision on supported devices', 'aptX Lossless & LHDC 5.0 on supported hardware'],
    screen: 'audio',
  },
  {
    id: 'engine',
    name: 'ZeroEngine & Cloax',
    tag: 'Performance · Privacy',
    headline: 'App profiles and privacy controls',
    summary: 'ZeroEngine lets you set performance profiles for individual apps where supported. Cloax can lock or hide apps and restrict access to controls while the phone is locked.',
    specs: ['Per-app profiles', 'App Lock', 'Hidden apps', 'Lock-screen controls'],
    screen: 'engine',
  },
];

const PILLARS = [
  [I.Layers, 'Lock screen and system UI', 'Use Zero Lock Studio to pick a clock and preview wallpaper depth effects. Adjust fonts, icon packs, and Quick Settings, including separate panels for notifications and controls.'],
  [I.Star, 'ZeroOne Hub', 'Find customization options, boot animations, system tools, and your device’s changelog in one place.'],
  [I.Apps, 'Launcher and multitasking', 'Resize folders in Zero Launcher, minimize floating windows to Recents, and use Dual Apps to run a second copy of a supported app.'],
  [I.Shield, 'Cloax and privacy controls', 'Use a private space, lock or hide apps, and restrict access to Quick Settings and power controls while the phone is locked.'],
  [I.Smartphone, 'Built-in apps', 'ZeroOne includes its own Phone, Messages, Contacts, and Gallery apps. Official builds also include the Play Store and Google Play services.'],
  [I.Cpu, 'Performance and device controls', 'Set per-app performance profiles in ZeroEngine. Refresh-rate options, charging controls, Quick Tap, and face unlock depend on the device.'],
  [I.Headphones, 'Audio and display', 'Tune equalizer profiles with ZeroDolby. Dolby Vision, aptX Lossless, and LHDC depend on the device and connected hardware.'],
  [I.Refresh, 'System updates', 'Check for updates with System Updater. On devices with A/B updates, the new build installs to the inactive slot and takes effect after a restart.'],
];

const CYCLE = [
  ['Security Bulletin', 'The project follows Android security patches as part of its release cycle.'],
  ['Upstream Rebase', 'The project brings in changes from LineageOS 24.0.'],
  ['Device Verification', 'Maintainers are expected to test builds on their device before publishing them.'],
  ['Rolling A/B OTA', 'The System Updater reads the official release feed in ZeroOne-OS/OTA.'],
];

const INVOLVE = [
  [I.Smartphone, 'Maintainership', 'Bring up a device', 'Start with a working LineageOS device tree and follow the porting checklist.', 'Device bring-up guide', '/wiki/device-bringup/'],
  [I.Code, 'Engineering', 'Send a pull request', <>Submit fixes, feature ports, and upstream improvements against <code>zero-17</code>.</>, 'Contributing guide', '/wiki/contributing/'],
  [I.Bug, 'Quality', 'Report a bug', 'Include the device, build date, steps to reproduce the issue, and a log if you have one.', 'Bug report guide', '/wiki/bug-reports/'],
  [I.Heart, 'Sponsorship', 'Support the project', 'Help cover build servers, download hosting, and test devices.', 'GitHub Sponsors', SPONSOR],
];

function StageMockup({ mod, wallpaper }) {
  return (
    <div class={`stage-phone${wallpaper ? ' stage-phone-wallpaper' : ''}`} aria-hidden="true">
      {wallpaper && <img class="stage-wallpaper" src={wallpaper} alt="" fetchPriority="high" />}
      <div class="stage-notch" />
      <div class="stage-status">
        <span>09:41</span>
        <span class="stage-indicators"><i /><i /><i /></span>
      </div>

      {mod?.screen === 'lock' && (
        <div class="sc sc-lock">
          <div class="sc-date">FRIDAY · 18 DEC · ZEROONE STUDIO</div>
          <div class="sc-clock-glass">09:41</div>
          <div class="sc-depth-layer">
            <span class="sc-chip">U2-Net Depth Active</span>
            <span class="sc-chip">Liquid Glass AGSL</span>
          </div>
          <div class="sc-notif">
            <b>ZeroOne OS 17</b>
            <span>System up to date · Release-keys</span>
          </div>
        </div>
      )}

      {mod?.screen === 'shade' && (
        <div class="sc sc-shade">
          <div class="sc-island"><span class="sc-dot" /><span>Dynamic Island · DPI-Locked</span></div>
          <div class="sc-qs-grid">
            <div class="sc-qs on"><b>Wi-Fi 7</b><span>Connected</span></div>
            <div class="sc-qs on"><b>Bluetooth</b><span>LHDC 5.0</span></div>
            <div class="sc-qs"><b>Dolby Vision</b><span>D65 Calibrated</span></div>
            <div class="sc-qs"><b>ZeroDolby</b><span>Studio</span></div>
          </div>
          <div class="sc-slider"><span style="width:74%" /></div>
          <div class="sc-mini-row">
            <i class="on" /><i /><i class="on" /><i /><i />
          </div>
        </div>
      )}

      {mod?.screen === 'launcher' && (
        <div class="sc sc-launcher">
          <div class="sc-folder">
            <div class="sc-folder-grid">
              <i /><i /><i /><i /><i /><i />
            </div>
            <span>Expandable Folder · 3×2</span>
          </div>
          <div class="sc-float">
            <div class="sc-float-bar">
              <span>120Hz Freeform</span>
              <span class="sc-float-ctrl"><i /><i /></span>
            </div>
            <div class="sc-float-body">
              <div class="sc-line w70" />
              <div class="sc-line w45" />
            </div>
          </div>
          <div class="sc-dock"><i /><i /><i /><i /></div>
        </div>
      )}

      {mod?.screen === 'audio' && (
        <div class="sc sc-audio">
          <div class="sc-hero-card">
            <span class="sc-eyebrow">ZERODOLBY LAB</span>
            <b>Adaptive Studio</b>
            <div class="sc-bars">
              <i style="height:36%" /><i style="height:68%" /><i style="height:92%" />
              <i style="height:54%" /><i style="height:82%" /><i style="height:46%" />
              <i style="height:74%" /><i style="height:58%" />
            </div>
          </div>
          <div class="sc-row-pill"><span>Dolby Vision</span><b>Enabled · D65</b></div>
          <div class="sc-row-pill"><span>Bluetooth Codec</span><b>aptX Lossless</b></div>
        </div>
      )}

      {mod?.screen === 'engine' && (
        <div class="sc sc-engine">
          <div class="sc-hero-card">
            <span class="sc-eyebrow">ZEROENGINE</span>
            <b>Balanced · Thermal Guard</b>
            <div class="sc-meter"><span style="width:62%" /></div>
          </div>
          <div class="sc-row-pill"><span>Cloax Vault</span><b>Protected</b></div>
          <div class="sc-row-pill"><span>Lockscreen QS</span><b>Locked</b></div>
          <div class="sc-row-pill"><span>Integrity</span><b>Verified</b></div>
        </div>
      )}

      <div class="stage-home-bar" />
    </div>
  );
}

const Eyebrow = ({ children }) => (
  <p class="eyebrow">
    <span>{children}</span>
  </p>
);

export function Home() {
  const { devices } = useDevicesFleet();
  const [activeMod, setActiveMod] = useState(0);
  const mod = MODULES[activeMod] || MODULES[0];
  const latest = devices[0]?.build;

  return (
    <>
      <section class="hero">
        <div class="wrap">
          <div class="hero-inner">
            <div class="hero-copy">
              <p class="hero-release">Android 17 · Open source</p>
              <h1><Wordmark alt="ZeroOne OS" /></h1>
              <p class="hero-tagline">Android 17, built on LineageOS</p>
              <p class="lede hero-lede">ZeroOne OS adds lock-screen customization, audio controls, and its own system apps. Features vary by device.</p>
              <div class="btns hero-btns">
                <a class="btn primary" href={link('/download/')}>Find your device <I.Arrow size={18} /></a>
                <a class="btn" href={link('/wiki/build/')}>Build from source</a>
              </div>
            </div>

            <div class="hero-art">
              <div class="hero-orbit" aria-hidden="true" />
              <StageMockup wallpaper={link('/assets/brand/hero-mascot.webp')} />
            </div>
          </div>

          <dl class="hero-metrics">
            <div><dt>Android 17</dt><dd>LineageOS 24.0 base</dd></div>
            <div><dt>{devices.length} official devices</dt><dd>Over-the-air updates</dd></div>
            <div><dt>{latest?.isoDate || 'Monthly'}</dt><dd>Latest official build</dd></div>
          </dl>
        </div>
      </section>

      <section class="section" id="devices">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow>Supported devices</Eyebrow>
              <h2 class="h2">Find your device.</h2>
            </div>
            <p class="lede">See the latest official build for your device, then download the ROM and verify its checksum.</p>
          </div>

          <div class="fleet-grid rv">
            {devices.map((d) => (
              <a class="fleet-card" key={d.codename} href={link(`/download/?device=${encodeURIComponent(d.codename)}`)}>
                <div class="fleet-top">
                  <I.Smartphone size={25} />
                  <span class="status-badge"><i />Official</span>
                  <span class="fleet-code">{d.codename}</span>
                </div>
                <h3>{d.name}</h3>
                <p class="fleet-sub">{d.chipset}</p>
                <div class="fleet-meta">
                  <div><span>Maintainer</span><b>@{d.maintainer}</b></div>
                  <div><span>Latest Build</span><b>{d.build?.tag || 'Rolling'}</b></div>
                  <div><span>Size</span><b>{d.build?.size || '—'}</b></div>
                </div>
                <span class="fleet-cta">Download &amp; verify <I.Arrow size={14} /></span>
              </a>
            ))}

            <a class="fleet-card fleet-open" href={link('/wiki/device-bringup/')}>
              <div class="fleet-top">
                <I.Code size={25} />
                <span class="status-badge open">Open</span>
                <span class="fleet-code">your-device</span>
              </div>
              <h3>Bring ZeroOne to your device</h3>
              <p class="fleet-sub">Have a working LineageOS 24.0 device tree? Start with the porting guide.</p>
              <div class="fleet-meta">
                <div><span>Branch</span><b>zero-17</b></div>
                <div><span>OTA Feed</span><b>Automated</b></div>
                <div><span>Base</span><b>LineageOS 24.0</b></div>
              </div>
              <span class="fleet-cta">Read bring-up guide <I.Arrow size={14} /></span>
            </a>
          </div>
        </div>
      </section>

      <section class="section experience">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow>Experience</Eyebrow>
              <h2 class="h2">Try the feature previews</h2>
            </div>
            <p class="lede">Select a feature to see what it does. These are mockups of the interface.</p>
          </div>

          <div class="stage rv">
            <div class="stage-nav" role="tablist" aria-label="ZeroOne OS subsystems">
              {MODULES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeMod}
                  class={`stage-tab${idx === activeMod ? ' active' : ''}`}
                  onClick={() => setActiveMod(idx)}
                >
                  <span class="stage-tab-body">
                    <b>{m.name}</b>
                    <span>{m.tag}</span>
                  </span>
                </button>
              ))}
            </div>

            <div class="stage-preview">
              <div class="stage-center">
                <StageMockup mod={mod} />
              </div>

              <div class="stage-detail">
                <h3>{mod.headline}</h3>
                <p>{mod.summary}</p>
                <ul class="stage-specs">
                  {mod.specs.map((s) => <li key={s}><I.Check size={14} /><span>{s}</span></li>)}
                </ul>
                <div class="stage-foot">
                  <a class="text-link" href={link('/download/')}>Get ZeroOne OS 17 <I.Arrow size={14} /></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow>Architecture</Eyebrow>
              <h2 class="h2" id="features">What’s in ZeroOne OS</h2>
            </div>
            <p class="lede">Check your device’s release notes for hardware-specific features.</p>
          </div>
          <div class="fgrid rv">
            {PILLARS.map(([Icon, h, p]) => (
              <div class="fcard" key={h}>
                <span class="ficon-box"><Icon size={20} /></span>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="rv" style="max-width:720px;margin-bottom:48px">
            <Eyebrow>Release Cadence</Eyebrow>
            <h2 class="h2">How updates are released</h2>
          </div>
          <ol class="cycle rv">
            {CYCLE.map(([h, p], i) => (
              <li key={h}>
                <span class="cycle-n">0{i + 1}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section class="section">
        <div class="wrap split">
          <div class="rv">
            <Eyebrow>Open Source</Eyebrow>
            <h2 class="h2">Build from source</h2>
            <p class="lede" style="margin-top:18px">Start with the public manifest and a compatible device tree. The build guide covers prerequisites and device-specific setup.</p>
            <div class="btns" style="margin-top:28px">
              <a class="btn primary" href={link('/wiki/build/')}>Build Guide</a>
              <a class="btn" href={link('/wiki/repositories/')}>Repository Map</a>
            </div>
          </div>
          <div class="term rv" aria-label="Example ZeroOne build workflow">
            <div class="term-bar"><i /><i /><i /><span>~/zeroone-17</span></div>
            <pre>
<span class="c"># 1. Initialize and sync the ZeroOne OS 17 manifest</span>{'\n'}
<span class="p">$ </span>repo init -u https://github.com/ZeroOne-OS/android -b zero-17 --git-lfs{'\n'}
<span class="p">$ </span>repo sync -c -j$(nproc) --no-tags --no-clone-bundle{'\n\n'}
<span class="c"># 2. Build after adding your device tree</span>{'\n'}
<span class="p">$ </span>source build/envsetup.sh{'\n'}
<span class="p">$ </span>lunch lineage_&lt;codename&gt;-cp2a-userdebug{'\n'}
<span class="p">$ </span>m zeroone{'\n\n'}
<span class="ok">Package Complete:</span> out/target/product/&lt;codename&gt;/{'\n'}
{'  '}ZeroOne-v17-{latest?.tag || 'YYYYMMDD'}-&lt;codename&gt;-UNOFFICIAL.zip
            </pre>
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow>Community</Eyebrow>
              <h2 class="h2">Help with ZeroOne OS</h2>
            </div>
            <p class="lede">Report an issue, send a code change, or help maintain a device.</p>
          </div>
          <div class="igrid rv">
            {INVOLVE.map(([Icon, k, h, p, cta, href]) => (
              <a class="icard" key={h} href={link(href)} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener' : undefined}>
                <span class="icard-k"><Icon size={16} />{k}</span>
                <h3>{h}</h3>
                <p>{p}</p>
                <span class="icard-cta">{cta} <I.Arrow size={14} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section class="cta">
        <div class="cta-box rv">
          <h2 class="display">Get ZeroOne OS<span class="dot">.</span></h2>
          <p class="lede">Find an official build for your device and check the installation steps before flashing.</p>
          <div class="btns">
            <a class="btn primary" href={link('/download/')}>Open Download Hub<I.Download size={15} /></a>
            <a class="btn" href={link('/wiki/install/')}>Installation Guide</a>
          </div>
        </div>
      </section>
    </>
  );
}

export const homeMeta = {
  title: 'ZeroOne OS — Android 17 ROM',
  description: 'ZeroOne OS is an Android 17 ROM based on LineageOS 24.0. Find downloads, installation guides, and instructions for building from source.',
  nav: 'home',
};
