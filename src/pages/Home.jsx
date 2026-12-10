import { link, SPONSOR } from '../site.js';
import { useLatestBuild } from '../hooks.js';
import * as I from '../components/Icons.jsx';

const FEATURES = [
  [I.Apps, 'Zero App Suite', 'Phone, Messages, Contacts and Gallery, designed together. OTP copy, spam filtering, private vaults and local voicemail all run on the device, no cloud account needed.'],
  [I.Star, 'Google apps included', "Pixel GMS is built in, so there is no separate package to flash. Play Integrity is kept in line, so banking and payment apps work."],
  [I.Headphones, 'Hi-res Bluetooth audio', 'aptX Adaptive, aptX Lossless and LHDC 5.0 are encoded on the DSP. Dolby Atmos works with every offloaded codec.'],
  [I.Lock, 'Privacy by default', 'Cloax gives you App Lock, hidden apps and sandboxed Dual Apps. ZeroOne itself collects no analytics or telemetry.'],
  [I.Sun, 'ZeroOne Hub', 'Fonts, icon packs, boot animations, status bar styles and system tweaks, all in one place. No root and no Magisk modules.'],
  [I.Refresh, "Updates that can't brick", "A/B OTA installs to the inactive slot while you keep using the phone. If the new build doesn't boot, the phone falls back to the old one."],
];

const CYCLE = [
  ['Security bulletin', 'The monthly Android security patch lands first.'],
  ['LineageOS rebase', "ZeroOne's own changes stay small, so upstream merges quickly."],
  ['Firmware included', 'HyperOS 4 firmware ships inside every zip.'],
  ['Over the air', 'The Updater installs it in the background. The build date is the version.'],
];

const PORTS = [
  ['Windows', 'Freeform windows and app sidebar', 'Open any app in a floating window, or keep a sidebar of apps one swipe away.', 'LMODroid'],
  ['Unlock', 'Face unlock on any device', 'Paranoid Sense runs on the device, alongside the fingerprint sensor.', 'Paranoid Android'],
  ['Gestures', 'Quick Tap', 'Double-tap the back of the phone to take a screenshot, toggle the flashlight or open an app.', 'TheParasiteProject'],
  ['Home', 'Smartspacer', 'A glanceable "At a Glance" you can customise with your own targets.', 'Kieron Quinn'],
  ['Audio', 'Dolby Atmos and Sound Lab', 'System-wide Dolby with a media-only volume leveler.', 'LunarisAOSP'],
];

const INVOLVE = [
  [I.Code, 'Code', 'Send a pull request', <>Fixes, ports and device work against <code>zero-17</code>.</>, 'Contributing guide', '/wiki/contributing/'],
  [I.Globe, 'Language', 'Translate the apps', 'Strings for ZeroOne Hub, Phone, Messages, Contacts and Gallery.', 'How to translate', '/wiki/contributing/#translations'],
  [I.Bug, 'Testing', 'Report a bug', 'Good logs turn a complaint into a fix.', 'Bug report guide', '/wiki/bug-reports/'],
  [I.Heart, 'Support', 'Sponsor the project', 'Test devices and build servers cost money.', 'GitHub Sponsors', SPONSOR],
];

function Phone() {
  return (
    <div class="phone" aria-hidden="true">
      <div class="screen">
        <div class="clock"><div class="t">09:41</div><div class="d">Thursday, 10 December</div></div>
        <div class="glance"><span>At a Glance</span><b>Partly cloudy · 28°</b></div>
        <div class="tiles">
          <div class="tile on"><b>Wi-Fi</b><span>Home</span></div>
          <div class="tile"><b>Bluetooth</b><span>aptX Lossless</span></div>
          <div class="tile"><b>Dolby Atmos</b><span>Music</span></div>
          <div class="tile on"><b>Dark theme</b><span>Pure black</span></div>
          <div class="tile wide"><span class="glyph" /><div><b>ZeroOne 17</b><span>System is up to date</span></div></div>
        </div>
        <div class="dock"><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}

const Eyebrow = ({ n, children, center }) => (
  <p class="eyebrow" style={center ? 'justify-content:center' : undefined}>{n && <b>{n}</b>}{children}</p>
);

export function Home() {
  const build = useLatestBuild();
  return (
    <>
      <section class="hero">
        <div class="hero-glow" aria-hidden="true" />
        <div class="hero-grid" aria-hidden="true" />
        <div class="wrap">
          <div>
            <a class="pill" href={link('/download/')}><span class="pill-tag">New</span>Build {build.tag} · {build.date}<I.Arrow size={13} /></a>
            <h1 class="display">Android,<br />without the noise<span class="dot">.</span></h1>
            <p class="lede">ZeroOne OS is an open-source Android 17 distribution built on LineageOS. It ships its own Phone, Messages, Contacts and Gallery, comes with Google apps already installed, and updates over the air every month.</p>
            <div class="btns">
              <a class="btn primary" href={link('/download/')}>Download for POCO F7<I.Download size={15} /></a>
              <a class="btn" href={link('/wiki/build/')}>Build from source</a>
            </div>
            <dl class="hero-stats">
              <div><dt>Android 17</dt><dd>LineageOS 24.0 base</dd></div>
              <div><dt>2026-12-01</dt><dd>Security patch</dd></div>
              <div><dt>A/B OTA</dt><dd>Seamless updates</dd></div>
            </dl>
          </div>
          <Phone />
        </div>
      </section>

      <section class="strip" aria-label="Built on">
        <div class="wrap">
          <span class="strip-h">Built on</span>
          {['LineageOS 24.0', 'AOSP', 'CodeLinaro', 'Pixel GMS', 'Dolby Atmos', 'Paranoid Sense'].map((t) => <span key={t}>{t}</span>)}
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <div class="sec-head rv">
            <div><Eyebrow n="01">What you get</Eyebrow><h2 class="h2">An OS that stays out of your way.</h2></div>
            <p class="lede">LineageOS gives us a clean, stable base. ZeroOne adds the features people actually use and keeps out anything that phones home.</p>
          </div>
          <div class="fgrid rv">
            {FEATURES.map(([Icon, h, p]) => (
              <div class="fcard" key={h}><Icon size={30} class="ficon" /><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="wrap">
          <div class="rv" style="max-width:720px;margin-bottom:56px">
            <Eyebrow n="02">Release cycle</Eyebrow>
            <h2 class="h2">One version, rebuilt every month.</h2>
          </div>
          <ol class="cycle rv">
            {CYCLE.map(([h, p], i) => <li key={h}><span class="cycle-n">Step {i + 1}</span><h3>{h}</h3><p>{p}</p></li>)}
          </ol>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <div class="rv" style="max-width:720px;margin-bottom:48px">
            <Eyebrow n="03">Built in</Eyebrow>
            <h2 class="h2">Features from the community, ported with credit.</h2>
          </div>
          <div class="rows rv">
            {PORTS.map(([k, h, p, tag]) => (
              <div class="row" key={h}><span class="k">{k}</span><div><h3>{h}</h3><p>{p}</p></div><span class="tag">{tag}</span></div>
            ))}
          </div>
          <p class="rows-more rv"><a href={link('/about/#credits')}>See every project ZeroOne credits<I.Arrow size={14} /></a></p>
        </div>
      </section>

      <section class="section">
        <div class="wrap split">
          <div class="rv">
            <Eyebrow n="04">Open source</Eyebrow>
            <h2 class="h2">Read it. Build it. Ship it on your device.</h2>
            <p class="lede" style="margin-top:20px">Every ZeroOne fork is on GitHub, one branch per repository. The wiki takes you from a clean Linux machine to a flashable zip, then shows how to bring ZeroOne up on your own device.</p>
            <div class="btns" style="margin-top:32px">
              <a class="btn primary" href={link('/wiki/build/')}>Read the build guide</a>
              <a class="btn" href={link('/wiki/repositories/')}>Repository map</a>
            </div>
          </div>
          <div class="term rv" aria-label="Example build session">
            <div class="term-bar"><i /><i /><i /><span>~/zeroone</span></div>
            <pre><span class="c"># one-time: fetch the source (about 120 GB)</span>{'\n'}
<span class="p">$ </span>repo init -u https://github.com/ZeroOne-OS/android -b zero-17 --git-lfs{'\n'}
<span class="p">$ </span>repo sync -c -j8 --no-tags --no-clone-bundle{'\n\n'}
<span class="c"># every build</span>{'\n'}
<span class="p">$ </span>source build/envsetup.sh{'\n'}
<span class="p">$ </span>lunch lineage_&lt;device&gt;-cp2a-userdebug{'\n'}
<span class="p">$ </span>m zeroone{'\n\n'}
<span class="ok">Package Complete:</span> out/target/product/&lt;device&gt;/{'\n'}
{'  '}ZeroOne-v17-{build.tag}-&lt;device&gt;-UNOFFICIAL.zip</pre>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <div class="sec-head rv">
            <div><Eyebrow n="05">Get involved</Eyebrow><h2 class="h2">Made by one maintainer. Better with you.</h2></div>
            <p class="lede">ZeroOne is open to fixes, ports, translations and good bug reports from anyone.</p>
          </div>
          <div class="igrid rv">
            {INVOLVE.map(([Icon, k, h, p, cta, href]) => (
              <a class="icard" key={h} href={link(href)}>
                <span class="icard-k"><Icon size={18} />{k}</span>
                <h3>{h}</h3><p>{p}</p>
                <span class="icard-cta">{cta}<I.Arrow size={14} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section class="cta">
        <div class="cta-box rv">
          <Eyebrow center>Officially supported</Eyebrow>
          <h2 class="display">POCO F7<span class="dot">.</span></h2>
          <p class="lede">Snapdragon 8s Gen 4 (onyx). HyperOS 4 firmware is included in every build, so updating takes one step.</p>
          <div class="btns">
            <a class="btn primary" href={link('/download/')}>Get the latest build</a>
            <a class="btn" href={link('/wiki/install/')}>Installation guide</a>
          </div>
          <p class="cta-more">Have another device? <a href={link('/wiki/device-bringup/')}>Bring ZeroOne up on it</a>.</p>
        </div>
      </section>
    </>
  );
}

export const homeMeta = {
  title: 'ZeroOne OS: Android 17, made quiet',
  description: 'ZeroOne OS is an open-source Android 17 distribution built on LineageOS 24.0, with its own core apps, monthly security patches and OTA updates.',
  nav: 'home',
};
