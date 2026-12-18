import { useState } from 'preact/hooks';
import { link, SPONSOR } from '../site.js';
import { useDevicesFleet } from '../hooks.js';
import * as I from '../components/Icons.jsx';

const MODULES = [
  {
    id: 'lockstudio',
    idx: '01',
    name: 'Zero Lock Studio',
    tag: 'AGSL · U2-Net AI',
    headline: 'Native SystemUI clocks with on-device depth.',
    summary: '26 handcrafted clock styles rendered with real-time AGSL shaders directly inside Keyguard, paired with local U2-Net subject segmentation and Backdrop Art.',
    specs: ['26 Native Presets', 'Real-time AGSL Shaders', 'On-Device U2-Net Depth', '1:1 Live Preview'],
    screen: 'lock',
  },
  {
    id: 'serene',
    idx: '02',
    name: 'Serene Editorial UI',
    tag: 'SystemUI · Hub · Settings',
    headline: 'One calm visual language across the entire OS.',
    summary: 'Unified glass blur across Quick Settings and Dual Shade (up to 6 columns), DPI-consistent Dynamic Island, and editorial redesigns for Settings, About, and ZeroOne Hub.',
    specs: ['5/6-Col Dual Shade', 'Unified Glass Blur', 'DPI-Locked Island', 'Editorial Settings'],
    screen: 'shade',
  },
  {
    id: 'launcher',
    idx: '03',
    name: 'Launcher & 120Hz Freeform',
    tag: 'ZeroLauncher · Shell',
    headline: 'Fluid multitasking built for high-refresh panels.',
    summary: 'Expandable folders with precision drag-resize, multi-app icon stacking, and a redesigned 120Hz floating window frame with proper minimize-to-recents support.',
    specs: ['Expandable Folders', 'Multi-Drag Stack', '120Hz Floating Windows', 'Minimize to Recents'],
    screen: 'launcher',
  },
  {
    id: 'media',
    idx: '04',
    name: 'ZeroDolby & Display',
    tag: 'Audio · HDR · Color',
    headline: 'Studio-grade playback and accurate color control.',
    summary: 'System-wide ZeroDolby with custom EQ profiles, offloaded aptX Lossless and LHDC 5.0 Bluetooth encoding, plus a universal Display toggle for Dolby Vision.',
    specs: ['ZeroDolby Sound Lab', 'Universal DV Toggle', 'aptX Lossless & LHDC 5.0', 'DSP Offload'],
    screen: 'audio',
  },
  {
    id: 'engine',
    idx: '05',
    name: 'ZeroEngine & Cloax',
    tag: 'Performance · Privacy',
    headline: 'Granular tuning with uncompromising isolation.',
    summary: 'Per-app thermal and performance orchestration via ZeroEngine, paired with Cloax App Lock, hidden spaces, strict lockscreen lockdown, and Duck RKP Play Integrity.',
    specs: ['Per-App Profiles', 'Cloax App Lock', 'Strict Lockscreen Lock', 'Zero Telemetry'],
    screen: 'engine',
  },
];

const PILLARS = [
  [I.Apps, 'Zero App Suite', 'Phone, Messages, Contacts, and Gallery designed as one system. OTP copy, spam filtering, and private vaults run locally with no cloud account required.'],
  [I.Layers, 'Native Customization', 'Zero Lock Studio, fonts, icon packs, Dual Shade layout, and status bar controls built straight into the OS. No root or Magisk modules needed.'],
  [I.Headphones, 'Reference Audio & Display', 'ZeroDolby audio pipeline, DSP-offloaded aptX Lossless and LHDC 5.0, and universal hardware-aware Dolby Vision control where supported.'],
  [I.Shield, 'Privacy & Integrity', 'Cloax App Lock, hidden apps, strict lockscreen QS/power lockdown, and Play Integrity readiness. ZeroOne collects zero analytics or telemetry.'],
  [I.Cpu, 'Multi-Device Architecture', 'Clean, opt-in device flags keep shared ROM repositories universal so every maintainer can ship tailored hardware features without breaking upstream.'],
  [I.Refresh, 'Resilient A/B Updates', 'Rolling monthly builds track Android security bulletins and LineageOS 24.0 upstream, installing atomically to the inactive slot with automatic rollback.'],
];

const CYCLE = [
  ['Security Bulletin', 'Monthly Android 17 security patches merge cleanly at the start of every cycle.'],
  ['Upstream Rebase', 'Minimal, disciplined deltas over LineageOS 24.0 keep upstream syncs fast and conflict-free.'],
  ['Device Verification', 'Each official maintainer verifies hardware stability, SELinux enforcing, and OTA payloads on-device.'],
  ['Rolling A/B OTA', 'Signed release-keys builds publish to ZeroOne-OS/OTA and arrive seamlessly in System Updater.'],
];

const INVOLVE = [
  [I.Smartphone, 'Maintainership', 'Bring up a device', 'Port ZeroOne OS 17 to your device with clean opt-in flags and official OTA feeds.', 'Device bring-up guide', '/wiki/device-bringup/'],
  [I.Code, 'Engineering', 'Send a pull request', <>Submit fixes, feature ports, and upstream improvements against <code>zero-17</code>.</>, 'Contributing guide', '/wiki/contributing/'],
  [I.Bug, 'Quality', 'Report a bug', 'Reproducible steps and logcat captures turn edge cases into permanent fixes.', 'Bug report guide', '/wiki/bug-reports/'],
  [I.Heart, 'Sponsorship', 'Support the project', 'Build infrastructure, CDN bandwidth, and test hardware keep releases moving.', 'GitHub Sponsors', SPONSOR],
];

function StageMockup({ mod }) {
  return (
    <div class="stage-phone" aria-hidden="true">
      <div class="stage-notch" />
      <div class="stage-status">
        <span>09:41</span>
        <span class="stage-indicators"><i /><i /><i /></span>
      </div>

      {mod.screen === 'lock' && (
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

      {mod.screen === 'shade' && (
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

      {mod.screen === 'launcher' && (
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

      {mod.screen === 'audio' && (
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

      {mod.screen === 'engine' && (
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

const Eyebrow = ({ n, children, center }) => (
  <p class="eyebrow" style={center ? 'justify-content:center' : undefined}>
    {n && <b>{n}</b>}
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
        <div class="hero-grid" aria-hidden="true" />
        <div class="wrap hero-center">
          <a class="pill" href={link('/download/')}>
            <span class="pill-dot" />
            <span class="pill-tag">Android 17</span>
            <span>{devices.length} Official Devices · Monthly Rolling A/B OTA</span>
            <I.Arrow size={13} />
          </a>

          <h1 class="display">Android, engineered<br />without the noise<span class="dot">.</span></h1>
          <p class="lede hero-lede">
            ZeroOne OS is an open-source Android 17 distribution built on LineageOS 24.0. Built for daily drivers across supported devices with native AGSL lockscreen customization, Serene Editorial UI, Zero App Suite, and zero telemetry.
          </p>

          <div class="btns hero-btns">
            <a class="btn primary" href={link('/download/')}>Browse Supported Devices<I.Download size={15} /></a>
            <a class="btn" href={link('/wiki/build/')}>Build from Source</a>
          </div>

          <dl class="hero-metrics">
            <div><dt>Android 17</dt><dd>LineageOS 24.0 base</dd></div>
            <div><dt>{devices.length} Official</dt><dd>Active OTA devices</dd></div>
            <div><dt>{latest?.isoDate || 'Monthly'}</dt><dd>Latest fleet build</dd></div>
            <div><dt>Zero</dt><dd>Ads, bloat &amp; telemetry</dd></div>
          </dl>
        </div>
      </section>

      <section class="strip" aria-label="Architecture stack">
        <div class="wrap">
          <span class="strip-h">Core Stack</span>
          {['LineageOS 24.0', 'AOSP 17', 'Zero Lock Studio', 'ZeroDolby', 'ZeroEngine', 'Cloax Privacy', 'Pixel GMS'].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow n="01">Experience</Eyebrow>
              <h2 class="h2">Every layer refined, nothing tacked on.</h2>
            </div>
            <p class="lede">Switch between ZeroOne OS subsystems to explore how visuals, audio, multitasking, and privacy fit together natively.</p>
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
                  <span class="stage-idx">{m.idx}</span>
                  <span class="stage-tab-body">
                    <b>{m.name}</b>
                    <span>{m.tag}</span>
                  </span>
                </button>
              ))}
            </div>

            <div class="stage-center">
              <StageMockup mod={mod} />
            </div>

            <div class="stage-detail">
              <span class="stage-badge">{mod.tag}</span>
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
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow n="02">Architecture</Eyebrow>
              <h2 class="h2">Built for daily drivers, across every device.</h2>
            </div>
            <p class="lede">Clean upstream alignment, opt-in hardware flags, and complete end-to-end features that work out of the box.</p>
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

      <section class="section" id="devices">
        <div class="wrap">
          <div class="sec-head rv">
            <div>
              <Eyebrow n="03">Supported Fleet</Eyebrow>
              <h2 class="h2">Official devices, synced directly from OTA.</h2>
            </div>
            <p class="lede">Every official device listed in <code>ZeroOne-OS/OTA</code> appears here automatically with live build versions and checksums.</p>
          </div>

          <div class="fleet-grid rv">
            {devices.map((d) => (
              <a class="fleet-card" key={d.codename} href={link(`/download/?device=${encodeURIComponent(d.codename)}`)}>
                <div class="fleet-top">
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
                <span class="status-badge open">Open</span>
                <span class="fleet-code">your-device</span>
              </div>
              <h3>Bring ZeroOne to your device</h3>
              <p class="fleet-sub">Maintainership is open for any modern Android 17 / LineageOS 24.0 target with clean device trees.</p>
              <div class="fleet-meta">
                <div><span>Branch</span><b>zero-17</b></div>
                <div><span>OTA Feed</span><b>Automated</b></div>
                <div><span>Flags</span><b>Universal</b></div>
              </div>
              <span class="fleet-cta">Read bring-up guide <I.Arrow size={14} /></span>
            </a>
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="rv" style="max-width:720px;margin-bottom:48px">
            <Eyebrow n="04">Release Cadence</Eyebrow>
            <h2 class="h2">One rolling version, rebuilt cleanly every month.</h2>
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
            <Eyebrow n="05">Open Source</Eyebrow>
            <h2 class="h2">Read it. Build it. Ship it on any device.</h2>
            <p class="lede" style="margin-top:18px">Every ZeroOne repository lives in the open on GitHub with one working branch per release. Sync the manifest, configure your device tree, and compile a flashable zip.</p>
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
<span class="c"># 2. Build for any supported or custom target</span>{'\n'}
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
              <Eyebrow n="06">Community</Eyebrow>
              <h2 class="h2">Built in the open, strengthened by maintainers.</h2>
            </div>
            <p class="lede">Whether you maintain a device tree, fix framework bugs, or test monthly builds, every contribution matters.</p>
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
          <Eyebrow center>Ready to switch</Eyebrow>
          <h2 class="display">Zero clutter.<br />One system<span class="dot">.</span></h2>
          <p class="lede">Explore official builds with verified SHA-256 checksums, or bring ZeroOne OS 17 to your own hardware.</p>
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
  title: 'ZeroOne OS — Android 17, Engineered Without the Noise',
  description: 'ZeroOne OS is an open-source multi-device Android 17 distribution built on LineageOS 24.0, featuring Zero Lock Studio, Serene Editorial UI, ZeroDolby, ZeroEngine, and monthly A/B OTA updates.',
  nav: 'home',
};
