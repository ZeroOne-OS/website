import { link } from '../site.js';
import { useLatestBuild } from '../hooks.js';
import { Code, CopyButton, Note } from '../components/Code.jsx';
import { Download as DownloadIcon } from '../components/Icons.jsx';

export function Download() {
  const b = useLatestBuild('onyx');
  return (
    <>
      <section class="page-head">
        <div class="wrap">
          <p class="eyebrow"><b>v17</b> Rolling release</p>
          <h1>Download<span class="dot">.</span></h1>
          <p class="lede">ZeroOne OS is a rolling release of version 17, so the build date is the version. The details below come from the same OTA feed the Updater app reads.</p>
        </div>
      </section>

      <section class="wrap">
        <div class="dl">
          <div class="card card-main">
            <span class="status">Official · Active</span>
            <h2>POCO F7</h2>
            <p class="sub">onyx · Snapdragon 8s Gen 4 (SM8735) · Maintained by Fakhri Adi Saputra</p>
            <dl class="spec">
              <dt>Build</dt><dd>{b.tag} · {b.type}</dd>
              <dt>Released</dt><dd>{b.date}</dd>
              <dt>Base</dt><dd>{b.version} · LineageOS 24.0</dd>
              <dt>Size</dt><dd>{b.size}</dd>
              <dt>File</dt><dd><code>{b.filename}</code></dd>
              <dt>SHA-256</dt><dd><code>{b.sha}</code><CopyButton text={b.sha} /></dd>
            </dl>
            <div class="btns">
              <a class="btn primary" href={b.url}>Download ROM<DownloadIcon size={15} /></a>
              <a class="btn" href={b.folder}>Images &amp; checksums</a>
            </div>
            <p class="muted small">The build folder also has the boot, dtbo, init_boot, vendor_boot and recovery images for a first install, and a <code>SHA256SUMS</code> file. <a href="https://sourceforge.net/projects/fakhrads-builds/files/onyx/ZeroOne/17/">All builds</a> · <a href="https://github.com/ZeroOne-OS/OTA/blob/zero-17/changelog/onyx.md">Changelog</a></p>
          </div>

          <div class="card">
            <h2 class="card-h">Before you flash</h2>
            <p class="sub">What you need</p>
            <ol class="steps">
              <li><strong>Unlocked bootloader</strong>Unlocking erases the phone. Back up first.</li>
              <li><strong>A PC with platform-tools</strong>The latest <code>adb</code> and <code>fastboot</code> from Google.</li>
              <li><strong>Nothing else</strong>HyperOS 4 Global firmware and Google apps are already in the zip.</li>
            </ol>
            <a class="btn" href={link('/wiki/install/')}>Read the install guide</a>
          </div>
        </div>

        <Note><p><strong>Use only ZeroOne Recovery or the built-in Updater.</strong> OrangeFox and other custom recoveries skip firmware partitions and change OTA/AVB metadata. That can hard-brick the phone into EDL.</p></Note>
        <Note info><p><strong>Already on ZeroOne?</strong> Open Settings → System → System updates. New builds download and install in the background, and your data is kept.</p></Note>

        <div class="verify">
          <h2>Check the download</h2>
          <p>Compare the SHA-256 of the file you downloaded with the one above before you flash it.</p>
          <div class="verify-grid">
            <Code title="Linux / macOS">{`$ sha256sum ${b.filename}`}</Code>
            <Code title="Windows (PowerShell)" plain>{`Get-FileHash ${b.filename}`}</Code>
          </div>
        </div>
      </section>
    </>
  );
}

export const downloadMeta = {
  title: 'Download',
  description: 'Download the latest ZeroOne OS build for the POCO F7 (onyx), with the file details, checksum and installation steps.',
  nav: 'download',
};
