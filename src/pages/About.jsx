import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';
import { useDevicesFleet } from '../hooks.js';

const CREDITS = [
  ['LineageOS', 'the Android 17 (LineageOS 24.0) base system, Settings, recovery, and build system'],
  ['AOSP', 'the Android Open Source Project'],
  ['AxionOS', 'foundations for Cloax private space, App Lock, Dual Apps, Dynamic Island, and font integration'],
  ['LMODroid', 'freeform windows foundation and lockscreen clock architecture'],
  ['Paranoid Android', 'Paranoid Sense face unlock'],
  ['Kieron Quinn', 'Smartspacer'],
  ['TheParasiteProject', 'Columbus Quick Tap'],
  ['CodeLinaro (CLO)', 'BoostFramework, QTI perf HAL, kernel, and audio HAL bring-up'],
  ['DerpFest', 'CLO framework port, PropImitationHooks, keybox attestation, and Updater base'],
  ['Infinity X', 'Play Integrity alignment and Zero Launcher base'],
  ['PixelOS', 'Pixel GMS integration'],
  ['LunarisAOSP / Ghosuto', 'ZeroDolby / Dolby Atmos audio pipeline inspiration'],
  ['U2-Net Authors', 'lightweight salient object segmentation model powering local Lock Studio depth'],
  ['AdarshGrewal', 'onyx device tree, vendor, kernel, and NotGameTurbo foundations'],
  ['Zarathos30', 'device tree contributions'],
  ['unmoved21', 'Dolby audio bring-up'],
  ['Sachin Pawar & romgharti', 'Leica Camera port and bring-up'],
  ['PropImitationHooks & Keystore2 authors', 'Adithya R, Jyotiraditya Panda, basamaryan, bheatleyyy, Abhay Singh Gill, aswin7469, Simão Gomes Viana, Akash Srivastava, XiaoTong6666, uwu-gl, kenway214, tejas101k, NurKeinNeid, WilliamSado, felix, and contributors'],
  ['Xiaomi / HyperOS', 'sensor policies and dual-ALS arbitration reference'],
];

const PRINCIPLES = [
  ['Upstream first', 'ZeroOne uses LineageOS 24.0 as its base and aims to keep changes to shared Android code small.'],
  ['Multi-device by design', 'Maintainers use build flags or properties to enable features that only some devices support.'],
  ['Fix the cause', 'When a feature breaks, investigate what caused it before changing or disabling it.'],
  ['Credit original authors', 'Keep the Git authorship when bringing in code from other projects.'],
  ['Test official releases', 'Maintainers are expected to test signed builds on the target device with SELinux enforcing.'],
];

export function About() {
  const { devices } = useDevicesFleet();

  return (
    <>
      <section class="page-head">
        <div class="wrap about-intro">
          <div>
            <p class="eyebrow">The project</p>
            <h1>About ZeroOne OS</h1>
            <p class="lede">ZeroOne OS is an Android 17 ROM based on LineageOS 24.0. Official maintainers build and publish updates for their devices.</p>
          </div>
          <aside class="about-card">
            <p class="foot-h">Project Lead</p>
            <p class="about-name">Fakhri Adi Saputra</p>
            <p class="muted">Creator of ZeroOne OS. Maintains core ROM architecture, Zero App Suite, and official onyx builds.</p>
            <div class="btns">
              <a class="btn sm primary" href="https://github.com/fakhrads" target="_blank" rel="noopener">@fakhrads</a>
              <a class="btn sm" href={SPONSOR} target="_blank" rel="noopener">Sponsor</a>
            </div>
          </aside>
        </div>
      </section>

      <div class="wrap">
        <div class="about-grid">
          <div class="prose">
            <h2>What ZeroOne adds</h2>
            <p>ZeroOne adds <strong>Zero Lock Studio</strong> for lock-screen customization, <strong>ZeroDolby</strong> for audio settings, <strong>ZeroEngine</strong> for performance profiles, and <strong>Cloax</strong> for privacy controls. It also includes its own Phone, Messages, Contacts, and Gallery apps. Hardware-dependent features vary by device.</p>
            <p>ZeroOne identifies releases by build date. The project aims to publish updates monthly, with security patches, LineageOS changes, and device fixes as they become available.</p>
          </div>
        </div>

        <h2 class="h3 about-h">Official Maintainers</h2>
        <div class="maint-grid">
          {devices.map((d) => (
            <a class="maint-card" key={d.codename} href={link(`/download/?device=${encodeURIComponent(d.codename)}`)}>
              <div class="maint-top">
                <b>@{d.maintainer}</b>
                <code>{d.codename}</code>
              </div>
              <span>{d.name}</span>
            </a>
          ))}
          <a class="maint-card maint-join" href={link('/wiki/maintainers/')}>
            <div class="maint-top">
              <b>Join the team</b>
              <code>apply</code>
            </div>
            <span>Maintain ZeroOne OS on your device</span>
          </a>
        </div>

        <h2 class="h3 about-h">Engineering Principles</h2>
        <div class="rule-grid">
          {PRINCIPLES.map(([h, p]) => (
            <div class="rule" key={h}>
              <b>{h}</b>
              <p>{p}</p>
            </div>
          ))}
        </div>

        <p class="muted">The <a href={link('/privacy/')}>privacy page</a> explains what connects to the internet, including Google services in official builds.</p>

        <h2 class="h3 about-h" id="credits">Credits &amp; Attribution</h2>
        <p class="muted" style="margin:-8px 0 20px">ZeroOne OS stands on the open-source work of these projects and contributors.</p>
        <dl class="credits">
          {CREDITS.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}
        </dl>

        <div class="about-foot">
          <div>
            <h2 class="h3">Support the project</h2>
            <p class="muted">Donations help cover build servers, download hosting, and test devices. You can donate through <a href={SPONSOR} target="_blank" rel="noopener">GitHub Sponsors</a> (worldwide) or <a href="https://sociabuzz.com/fakhrads" target="_blank" rel="noopener">SociaBuzz</a> (Indonesia: QRIS &amp; e-wallets).</p>
          </div>
          <div>
            <h2 class="h3">Contact &amp; Links</h2>
            <ul class="plain">
              <li>Community &amp; announcements: <a href={TELEGRAM} target="_blank" rel="noopener">Telegram (@onlydev_group)</a></li>
              <li>Bug reports: <a href="https://bugs.fakhrads.dev" target="_blank" rel="noopener">bugs.fakhrads.dev</a> (<a href={link('/wiki/bug-reports/')}>how to report</a>)</li>
              <li>Source code: <a href={GITHUB} target="_blank" rel="noopener">github.com/ZeroOne-OS</a></li>
              <li>Contributing: <a href={link('/wiki/contributing/')}>contributing guide</a></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export const aboutMeta = {
  title: 'About',
  description: 'About ZeroOne OS, our engineering principles, official device maintainers, and open-source credits.',
  nav: 'about',
};
