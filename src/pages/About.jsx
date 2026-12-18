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
  ['Upstream first', 'ZeroOne rebases cleanly on LineageOS 24.0 and keeps framework deltas tight so monthly security patches land rapidly.'],
  ['Multi-device by design', 'Device-specific behavior stays behind clean opt-in build flags and properties so shared repos remain universal.'],
  ['Fix, never blindly disable', 'When an OEM or platform subsystem misbehaves, we diagnose and fix the root cause instead of turning features off.'],
  ['Credit every port', 'Code adapted from upstream projects keeps original git authorship and explicit attribution below.'],
  ['Zero telemetry', "ZeroOne's own code collects no analytics or tracking. Every network request is documented in the privacy policy."],
  ['Daily-driver rigor', 'Every release is signed with release-keys, SELinux enforcing, and verified on real hardware before publishing.'],
];

export function About() {
  const { devices } = useDevicesFleet();

  return (
    <>
      <section class="page-head">
        <div class="wrap">
          <p class="eyebrow"><b>About</b><span>ZeroOne OS</span></p>
          <h1>Zero clutter.<br />One system<span class="dot">.</span></h1>
          <p class="lede">ZeroOne OS is an open-source multi-device Android 17 distribution built on LineageOS 24.0, engineered for calm design, flagship hardware fidelity, and dependable monthly updates.</p>
        </div>
      </section>

      <div class="wrap">
        <div class="about-grid">
          <div class="prose">
            <h2>What ZeroOne is</h2>
            <p>ZeroOne OS takes <strong>LineageOS 24.0</strong> (Android 17) as a rock-solid foundation and layers a cohesive experience on top: <strong>Zero Lock Studio</strong> with native AGSL shaders and local AI depth, <strong>Serene Editorial UI</strong> across SystemUI and system apps, <strong>Zero App Suite</strong>, <strong>ZeroDolby</strong>, <strong>ZeroEngine</strong>, and <strong>Cloax</strong> privacy controls.</p>
            <p>ZeroOne follows a <strong>rolling release</strong> model. The platform tracks Android 17 continuously while each build is identified by its date, shipping monthly security patches, upstream LineageOS improvements, and device updates over A/B OTA.</p>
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
              <p>{h === 'Zero telemetry' ? <>ZeroOne's own code collects no analytics or tracking. The <a href={link('/privacy/')}>privacy policy</a> lists every network request the system makes.</> : p}</p>
            </div>
          ))}
        </div>

        <h2 class="h3 about-h" id="credits">Credits &amp; Attribution</h2>
        <p class="muted" style="margin:-8px 0 20px">ZeroOne OS stands on the open-source work of these projects and contributors.</p>
        <dl class="credits">
          {CREDITS.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}
        </dl>

        <div class="about-foot">
          <div>
            <h2 class="h3">Support the project</h2>
            <p class="muted">Build servers, CDN mirrors, and test devices keep releases fast and dependable. You can support ZeroOne through <a href={SPONSOR} target="_blank" rel="noopener">GitHub Sponsors</a> (worldwide) or <a href="https://sociabuzz.com/fakhrads" target="_blank" rel="noopener">SociaBuzz</a> (Indonesia: QRIS &amp; e-wallets).</p>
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
