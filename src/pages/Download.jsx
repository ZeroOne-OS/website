import { useEffect } from 'preact/hooks';
import { link } from '../site.js';
import { DEVICES, useFleet, useChangelog, selectDevice } from '../hooks.js';
import { BrandCards, BUILT_BRANDS, brandUrl, DeviceCards, Inline, PhoneCards, Release } from '../components/Device.jsx';
import { brandsOf, namesOf } from '../devices.js';
import { Code, CopyButton } from '../components/Code.jsx';
import { fileSize, installPlan, longDate, notesFor, tagOf } from '../ota.js';
import { Block } from '../components/Block.jsx';
import * as I from '../components/Icons.jsx';

const PART = {
  boot: 'Kernel', dtbo: 'Device tree overlay', init_boot: 'First ramdisk', vendor_boot: 'Vendor ramdisk',
  recovery: 'ZeroOne Recovery', vbmeta: 'Verified Boot metadata',
};

const FileRow = ({ name, what, sha, folder }) => (
  <li>
    <a href={folder + name}><b>{name}</b><span>{what}</span></a>
    {sha && <CopyButton text={sha} label="Copy SHA-256" />}
  </li>
);

const Crumbs = ({ children }) => <nav class="crumbs" aria-label="Breadcrumb"><a href={link('/download/')}>All phones</a><span>{children}</span></nav>;

function DevicePage({ device }) {
  const { build } = device;
  const [{ id, brand }] = namesOf(device);
  const plan = installPlan(device);
  const { current, next, known } = notesFor(useChangelog(device), build);
  const guide = `/wiki/install/?device=${device.codename}`;
  if (!plan) {
    return <section class="page tint"><div class="wrap"><h1>{device.name}</h1><p class="lede">There is no public build for this phone yet.</p><a class="btn" href={link('/download/')}>All phones <I.Arrow size={18} /></a></div></section>;
  }
  return (
    <>
      <section class="page tint">
        <div class="wrap get">
          <div>
            <Crumbs><a href={brandUrl(id)}>{brand}</a></Crumbs>
            <h1>{device.name}</h1>
            <p class="lede">Codename <code>{device.codename}</code>{device.chipset && `, ${device.chipset}`}. Maintained by @{device.maintainer}.</p>
            <p>{device.firmware ? `Google apps and ${device.firmware} firmware are inside the ROM.` : 'Google apps are inside the ROM. Phone firmware is not.'}</p>
          </div>
          <div class="get-box">
            <p><b>{longDate(tagOf(build.filename))}</b><span>Android {build.version}, {build.romtype.toLowerCase()} build</span></p>
            <a class="btn big" href={build.url}><I.Download size={22} />Download ROM, {fileSize(build.size)}</a>
            <a class="btn quiet" href={plan.page}><I.Folder size={18} />Open the release folder</a>
          </div>
        </div>
      </section>

      <div class="wrap stack">
        {known.length > 0 && (
          <section class="alert">
            <h2><I.Warning size={22} />Known issues</h2>
            <ul>{known.map((k, i) => <li key={i}>{k.title && <b>{k.title}: </b>}<Inline text={k.text} /></li>)}</ul>
          </section>
        )}

        <Block title="How do you want to install it?">
          <div class="ways2">
            <div>
              <h3>I already run ZeroOne</h3>
              <p>You don’t need this page. Open <strong>Settings, System, System updates</strong> and tap Download, then Install. Apps and data are kept.</p>
              <a class="more" href={link('/wiki/install/#updating')}>More ways to update <I.Arrow size={18} /></a>
            </div>
            <div>
              <h3>I come from another ROM</h3>
              <p>This erases the phone. You need a PC, an unlocked bootloader{plan.images.length ? `, the ROM and ${plan.images.length} image files from the list below` : ' and the files in the release folder'}.</p>
              <a class="btn" href={link(guide)}>Install guide for this phone</a>
            </div>
          </div>
        </Block>

        <Block title="Files in this build" id="files">
          <ul class="files">
            <FileRow {...plan.zip} what="The ROM" folder={plan.folder} />
            {plan.images.map((f) => <FileRow key={f.name} {...f} what={PART[f.part] || 'Partition image'} folder={plan.folder} />)}
            {plan.rootImage && <FileRow {...plan.rootImage} what="Optional: root with KernelSU-Next" folder={plan.folder} />}
          </ul>
          <details class="notes">
            <summary><h3>Check a download on your PC</h3></summary>
            <p>Run this in the folder with the ROM and compare the result with its SHA-256.</p>
            <Code title="Linux">{`$ sha256sum ${plan.zip.name}`}</Code>
            <Code title="macOS">{`$ shasum -a 256 ${plan.zip.name}`}</Code>
            <Code title="Windows PowerShell" plain>{`Get-FileHash .\\${plan.zip.name} -Algorithm SHA256`}</Code>
          </details>
        </Block>

        {current && (
          <Block title="What’s in this build" aside={<a class="more" href={link(`/changelog/?device=${device.codename}`)}>Older builds <I.Arrow size={18} /></a>}>
            <Release release={{ ...current, groups: current.groups.filter((g) => !g.known) }} />
            {next.length > 0 && <p class="fine">Changes for the next build are already in the <a href={link(`/changelog/?device=${device.codename}`)}>release notes</a>.</p>}
          </Block>
        )}
      </div>
    </>
  );
}

/** /download/<codename>/ */
function DeviceDownload({ codename }) {
  const { devices } = useFleet();
  useEffect(() => { selectDevice(codename); }, [codename]);
  return <DevicePage device={devices.find((d) => d.codename === codename)} />;
}

/** Every phone of a brand, by series. */
const BrandPage = ({ brand }) => (
  <>
    <section class="page tint slim">
      <div class="wrap">
        <Crumbs><b aria-current="page">{brand.name}</b></Crumbs>
        <h1>{brand.name}</h1>
        <p class="lede">Pick the exact model. A build for another phone can stop yours from starting.</p>
      </div>
    </section>
    <div class="wrap stack">
      {brand.series.map((s) => <Block key={s.name} title={s.name}><PhoneCards phones={s.phones} heading="h3" /></Block>)}
      <NotSure />
    </div>
  </>
);

/** /download/<brand>/ */
function BrandDownload({ id }) {
  const { devices } = useFleet();
  const has = (b) => b.id === id && b.count;
  return <BrandPage brand={brandsOf(devices).find(has) || BUILT_BRANDS.find(has)} />;
}

const NotSure = () => (
  <Block title="Not sure which phone you have?">
    <p>Compare the codename, because phones with similar names can be different inside. Turn on USB debugging and run this on a PC:</p>
    <Code title="PC terminal">{'$ adb shell getprop ro.product.device'}</Code>
  </Block>
);

/** /download/, and /download/?device=x or ?brand=x for what was added after the site was built. */
function Download() {
  const { device, devices } = useFleet();
  const query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
  const asked = query.get('device');
  if (device && asked && device.codename === asked.toLowerCase()) return <DevicePage device={device} />;
  const late = brandsOf(devices).find((b) => b.count && b.id === query.get('brand') && !BUILT_BRANDS.some((x) => x.id === b.id));
  if (late) return <BrandPage brand={late} />;
  return (
    <>
      <section class="page tint">
        <div class="wrap">
          <h1>Choose your phone</h1>
          <p class="lede">Search for it, or start with the brand.</p>
          <DeviceCards><BrandCards /></DeviceCards>
        </div>
      </section>
      <div class="wrap stack">
        <NotSure />
        <Block title="Your phone isn’t here?"><div class="ways2">
          <div><h3>Start a port</h3><p>With a working LineageOS device tree for Android 17 QPR2, you can bring ZeroOne to it yourself.</p><a class="more" href={link('/wiki/device-bringup/')}>Bring up a device <I.Arrow size={18} /></a></div>
          <div><h3>Publish your builds</h3><p>Already have it running? Apply as a maintainer, and your builds are listed here and reach phones over the air.</p><a class="more" href={link('/wiki/maintainers/')}>Become a maintainer <I.Arrow size={18} /></a></div>
        </div></Block>
      </div>
    </>
  );
}

/** One module for the brands, the phones of a brand and every phone. */
export const Page = ({ codename, brand }) => {
  if (codename) return <DeviceDownload codename={codename} />;
  return brand ? <BrandDownload id={brand} /> : <Download />;
};

export const meta = ({ codename, brand }) => {
  const b = BUILT_BRANDS.find((x) => x.id === brand);
  if (b) {
    return {
      title: `Download for ${b.name} phones`,
      description: `Official ZeroOne OS builds for ${b.name} phones: ${b.series.flatMap((s) => s.phones.map((p) => p.name)).join(', ')}.`,
      nav: 'download',
    };
  }
  const d = DEVICES.find((x) => x.codename === codename);
  return d ? {
    title: `Download for ${d.name}`,
    description: `The latest official ZeroOne OS build for the ${d.name} (${d.codename}): ROM, partition images, checksums, known issues and release notes.`,
    nav: 'download',
  } : {
    title: 'Download',
    description: 'Find your phone by name or brand to download the latest official ZeroOne OS build, with its extra files, checksums and known issues.',
    nav: 'download',
  };
};
