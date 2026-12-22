import { link, GITHUB, TELEGRAM, SPONSOR } from '../site.js';
import { useFleet } from '../hooks.js';
import { deviceUrl } from '../components/Device.jsx';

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
  const { devices } = useFleet();
  return (
    <>
      <section class="page tint">
        <div class="wrap">
          <h1>About ZeroOne OS</h1>
          <p class="lede">ZeroOne OS is an Android 17 ROM based on LineageOS 24.0. Each phone has a maintainer who builds, tests and publishes its updates.</p>
          <p>Builds are named by date. The project aims for at least one update a month, with security patches, LineageOS changes and fixes for each phone.</p>
        </div>
      </section>
      <div class="wrap stack">
        <section>
          <h2>The people behind it</h2>
          <ul class="team">
            <li><b>Fakhri Adi Saputra</b><span>Creator and project lead</span><a href="https://github.com/fakhrads">@fakhrads</a></li>
            {devices.map((d) => <li key={d.codename}><b>{d.name}</b><span>Maintained by @{d.maintainer}</span><a href={deviceUrl(d)}>Download</a></li>)}
            <li><b>Your phone</b><span>Not on the list yet</span><a href={link('/wiki/maintainers/')}>Become a maintainer</a></li>
          </ul>
        </section>
        <section>
          <h2>How we work</h2>
          <dl class="defs">{PRINCIPLES.map(([h, p]) => <div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}</dl>
        </section>
        <section>
          <h2>Get in touch</h2>
          <ul class="team">
            <li><b>Community and news</b><span>Questions, help and announcements</span><a href={TELEGRAM}>Telegram group</a></li>
            <li><b>Bug reports</b><span><a href={link('/wiki/bug-reports/')}>How to write a good one</a></span><a href="https://bugs.fakhrads.dev">bugs.fakhrads.dev</a></li>
            <li><b>Source code</b><span>Every public repository</span><a href={GITHUB}>github.com/ZeroOne-OS</a></li>
          </ul>
        </section>
        <section id="support">
          <h2>Support the project</h2>
          <p>Donations pay for build servers, download hosting and test devices.</p>
          <div class="btns"><a class="btn" href={SPONSOR}>GitHub Sponsors</a><a class="btn quiet" href="https://sociabuzz.com/fakhrads">SociaBuzz (Indonesia, QRIS)</a></div>
        </section>
        <section id="credits">
          <h2>Credits</h2>
          <p>ZeroOne stands on the open-source work of these projects and people.</p>
          <dl class="defs">{CREDITS.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}</dl>
        </section>
      </div>
    </>
  );
}

export const aboutMeta = {
  title: 'About',
  description: 'About ZeroOne OS, how the project works, its device maintainers, and open-source credits.',
  nav: 'about',
};
