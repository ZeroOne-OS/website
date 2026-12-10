import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';

const CREDITS = [
  ['LineageOS', 'the Android 17 (LineageOS 24.0) base system, Settings, recovery and build system'],
  ['AOSP', 'the Android Open Source Project'],
  ['AxionOS', 'the foundations of Cloax private space, App Lock, Dual Apps and the Dynamic Bar, and the font pack'],
  ['LMODroid', 'freeform windows and the lock screen clock styles'],
  ['Paranoid Android', 'Paranoid Sense face unlock'],
  ['Kieron Quinn', 'Smartspacer'],
  ['TheParasiteProject', 'Columbus Quick Tap'],
  ['CodeLinaro (CLO)', 'BoostFramework, the QTI perf HAL, and the kernel and audio HAL bring-up'],
  ['DerpFest', 'the CLO framework port, PropImitationHooks, keybox attestation and the Updater base'],
  ['Infinity X', 'Play Integrity alignment and the Zero Launcher base'],
  ['PixelOS', 'Pixel GMS integration'],
  ['LunarisAOSP / Ghosuto', 'Dolby Atmos and Sound Lab integration'],
  ['AdarshGrewal', 'the onyx device tree, vendor, kernel and NotGameTurbo'],
  ['Zarathos30', 'MCA device tree contributions'],
  ['unmoved21', 'Dolby audio bring-up'],
  ['Sachin Pawar & romgharti', 'the Leica Camera port and bring-up'],
  ['PropImitationHooks & Keystore2 authors', 'Adithya R, Jyotiraditya Panda, basamaryan, bheatleyyy, Abhay Singh Gill, aswin7469, Simão Gomes Viana, Akash Srivastava, XiaoTong6666, uwu-gl, kenway214, tejas101k, NurKeinNeid, WilliamSado, felix and contributors'],
  ['Xiaomi / HyperOS', 'sensor policies and the dual-ALS arbitration logic'],
];

const PRINCIPLES = [
  ['Upstream first', 'ZeroOne rebases on LineageOS and keeps its own changes small, so security fixes land quickly.'],
  ['Credit every port', 'Code from other projects keeps its original author in the git history, and the project is named below.'],
  ["Fix, don't disable", 'A vendor feature that misbehaves gets its root cause fixed instead of being turned off.'],
  ['Nothing phones home', "ZeroOne's own code collects no analytics. The privacy policy lists every network request the system makes."],
];

export function About() {
  return (
    <>
      <section class="page-head">
        <div class="wrap">
          <p class="eyebrow"><b>About</b> ZeroOne OS</p>
          <h1>Zero clutter. One system<span class="dot">.</span></h1>
          <p class="lede">ZeroOne OS started as one maintainer's daily driver for the POCO F7. It is now a full Android 17 distribution, built in the open on top of LineageOS.</p>
        </div>
      </section>

      <div class="wrap">
        <div class="about-grid">
          <div class="prose">
            <h2>What ZeroOne is</h2>
            <p>ZeroOne OS is an aftermarket Android distribution. It takes <strong>LineageOS 24.0</strong> (Android 17) as its base and adds a small set of features ported from other open-source projects, plus its own core apps. The goal is a system that feels finished: fast, consistent and quiet. No ads, no telemetry, no store of add-ons to manage.</p>
            <p>ZeroOne follows a <strong>rolling release</strong>. The version stays at 17 for the whole Android release, and each build is identified by its date. Monthly builds bring the Android security bulletin, LineageOS upstream changes and the device firmware.</p>
          </div>
          <aside class="about-card">
            <p class="foot-h">Maintainer</p>
            <p class="about-name">Fakhri Adi Saputra</p>
            <p class="muted">Maintains ZeroOne, the POCO F7 device tree, kernel and audio stack.</p>
            <div class="btns"><a class="btn sm" href="https://github.com/fakhrads">@fakhrads</a><a class="btn sm" href={SPONSOR}>Sponsor</a></div>
          </aside>
        </div>

        <h2 class="h3 about-h">Principles</h2>
        <div class="rule-grid">
          {PRINCIPLES.map(([h, p]) => <div class="rule" key={h}><b>{h}</b><p>{h === 'Nothing phones home' ? <>ZeroOne's own code collects no analytics. The <a href={link('/privacy/')}>privacy policy</a> lists every network request the system makes.</> : p}</p></div>)}
        </div>

        <h2 class="h3 about-h" id="credits">Credits</h2>
        <p class="muted" style="margin:-8px 0 20px">ZeroOne stands on the work of these projects and people.</p>
        <dl class="credits">
          {CREDITS.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}
        </dl>

        <div class="about-foot">
          <div>
            <h2 class="h3">Support the project</h2>
            <p class="muted">Test devices, build servers and time all cost money. If ZeroOne is useful to you, you can support it through <a href={SPONSOR}>GitHub Sponsors</a> (worldwide) or <a href="https://sociabuzz.com/fakhrads">SociaBuzz</a> (Indonesia: QRIS and e-wallets).</p>
          </div>
          <div>
            <h2 class="h3">Contact</h2>
            <ul class="plain">
              <li>Community and announcements: <a href={TELEGRAM}>Telegram</a></li>
              <li>Bug reports: <a href="https://bugs.fakhrads.dev">bugs.fakhrads.dev</a> (<a href={link('/wiki/bug-reports/')}>how to report</a>)</li>
              <li>Source code: <a href={GITHUB}>github.com/ZeroOne-OS</a></li>
              <li>Contributing: <a href={link('/wiki/contributing/')}>the contributing guide</a></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export const aboutMeta = {
  title: 'About',
  description: 'Who makes ZeroOne OS, what it is built on, and the projects and people it credits.',
  nav: 'about',
};
