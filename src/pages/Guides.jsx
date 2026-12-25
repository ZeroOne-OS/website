import { link } from '../site.js';
import { useFleet } from '../hooks.js';
import { Block } from '../components/Block.jsx';
import { DeviceSwitch } from '../components/Device.jsx';
import { openSearch } from '../components/Search.jsx';
import * as I from '../components/Icons.jsx';

const USE = [
  [I.Bug, 'Report a bug', 'What to write, and how to take a log with or without a PC.', '/wiki/bug-reports/'],
  [I.Chat, 'Questions', 'Google apps, banking apps, root, firmware and updates.', '/wiki/faq/'],
  [I.Sparkle, 'What’s new', 'Changes and known issues in each build.', '/changelog/'],
  [I.Layers, 'Every feature', 'The full list, with a search field.', '/features/'],
];
const BUILD = [
  [I.Code, 'Build from source', 'Set up Linux, sync the source and build the ZIP.', '/wiki/build/'],
  [I.Warning, 'Fix a failed build', 'Common sync, memory, lunch and boot problems.', '/wiki/troubleshooting/'],
  [I.Shield, 'Sign your builds', 'Release keys, and why test keys are not for daily use.', '/wiki/signing/'],
  [I.Smartphone, 'Bring up a device', 'Start from a working LineageOS 24.2 device tree.', '/wiki/device-bringup/'],
];
const SHIP = [
  [I.Heart, 'Maintain a device', 'Apply, set up your repositories and ship official builds.', '/wiki/maintainers/'],
  [I.Refresh, 'Ship OTA updates', 'The feed format the Updater reads.', '/wiki/ota/'],
  [I.Branch, 'Contribute', 'Branches, commit style and pull requests.', '/wiki/contributing/'],
  [I.Folder, 'Repository map', 'Which repository holds what, and its branch.', '/wiki/repositories/'],
];
const FACTS = [
  ['Android version', <>17. Builds are told apart by date.</>],
  ['Base', <>Android 17 QPR2, LineageOS 24.2 (<code>lineage-24.2</code>)</>],
  ['Manifest', <><code>github.com/ZeroOne-OS/android</code>, branch <code>zero-17-q2</code></>],
  ['Build target', <><code>lineage_&lt;device&gt;-cp4a-&lt;variant&gt;</code>, built with <code>m zeroone</code></>],
  ['Output', <code>ZeroOne-v17-&lt;date&gt;-&lt;device&gt;-&lt;type&gt;.zip</code>],
  ['Device property', <code>ro.zeroone.device</code>],
];

const Rows = ({ items }) => (
  <div class="rows">{items.map(([Icon, h, d, href]) => <a key={h} href={link(href)}><Icon size={26} /><b>{h}</b><span>{d}</span><I.Arrow size={20} /></a>)}</div>
);

export function Page() {
  const { device } = useFleet();
  return (
    <>
      <section class="page tint">
        <div class="wrap get">
          <div>
            <h1>Guides</h1>
            <p class="lede">Everything about using ZeroOne on your phone, and about building it yourself.</p>
            <button type="button" class="field ask" onClick={openSearch}><I.Search size={20} /><span>Search every guide</span><kbd>/</kbd></button>
          </div>
          <div class="get-box">
            <p><b>Install or update</b><span>Pick your phone, and the guide shows its own files and commands.</span></p>
            <DeviceSwitch label="Your phone" device={device} />
            <a class="btn big" href={link(device ? `/wiki/install/?device=${device.codename}` : '/wiki/install/')}>Open the install guide <I.Arrow size={20} /></a>
          </div>
        </div>
      </section>
      <div class="wrap stack">
        <Block title="Use ZeroOne" id="users"><Rows items={USE} /></Block>
        <Block title="Build it yourself" id="developers"><Rows items={BUILD} /></Block>
        <Block title="Ship it to others" id="ship"><Rows items={SHIP} /></Block>
        <Block title="At a glance" id="at-a-glance"><dl class="facts">{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Block>
      </div>
    </>
  );
}

export const meta = {
  title: 'Guides',
  description: 'ZeroOne OS guides: installing, updating, reporting bugs, building from source and bringing ZeroOne to a new phone.',
  nav: 'wiki',
};
