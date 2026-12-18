import { useEffect, useMemo, useState } from 'preact/hooks';
import { link, OTA_REPO } from '../site.js';
import { useDevicesFleet, useDeviceChangelog } from '../hooks.js';
import { Code, CopyButton, Note } from '../components/Code.jsx';
import * as I from '../components/Icons.jsx';

function renderInlineMarkdown(text) {
  const parts = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) parts.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    else parts.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Download() {
  const { devices, liveLoaded } = useDevicesFleet();
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState(devices[0]?.codename || 'onyx');

  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      const fromUrl = (params.get('device') || location.hash.replace(/^#/, '')).trim().toLowerCase();
      if (fromUrl && devices.some((d) => d.codename.toLowerCase() === fromUrl)) {
        setSelectedCode(fromUrl);
      }
    } catch { /* ignore */ }
  }, [devices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter((d) =>
      `${d.name} ${d.codename} ${d.maintainer} ${d.chipset}`.toLowerCase().includes(q)
    );
  }, [devices, query]);

  const current = devices.find((d) => d.codename === selectedCode) || filtered[0] || devices[0];
  const b = current?.build;
  const changelog = useDeviceChangelog(current?.codename);

  const selectDevice = (code) => {
    setSelectedCode(code);
    try {
      const u = new URL(location.href);
      u.searchParams.set('device', code);
      history.replaceState(null, '', u.pathname + u.search);
    } catch { /* ignore */ }
  };

  return (
    <>
      <section class="page-head">
        <div class="wrap">
          <p class="eyebrow">ZeroOne OS 17</p>
          <h1>Download ZeroOne OS</h1>
          <p class="lede">
            Select your device to see its latest build, release notes, and checksum.
          </p>
        </div>
      </section>

      <section class="wrap dl-hub">
        <aside class="device-picker" aria-labelledby="device-picker-title">
          <h2 id="device-picker-title">Select your device</h2>
          <div class="dl-toolbar">
            <label class="dl-search">
              <I.Search size={15} />
              <span class="sr">Search devices</span>
              <input
                type="search"
                value={query}
                placeholder="Search devices"
                onInput={(e) => setQuery(e.currentTarget.value)}
              />
            </label>
            <div class="dl-count">
              <span class={`live-dot${liveLoaded ? ' on' : ''}`} />
              <span>{devices.length} official {devices.length === 1 ? 'device' : 'devices'} · {liveLoaded ? 'OTA feed loaded' : 'Showing saved build info'}</span>
            </div>
          </div>

          <div class="device-pills" role="group" aria-label="Supported devices">
            {filtered.length ? filtered.map((d) => {
              const active = d.codename === current?.codename;
              return (
                <button
                  key={d.codename}
                  type="button"
                  aria-pressed={active}
                  class={`dev-tab${active ? ' active' : ''}`}
                  onClick={() => selectDevice(d.codename)}
                >
                  <span class="dev-tab-top">
                    <b>{d.name}</b>
                    <code>{d.codename}</code>
                  </span>
                  <span class="dev-tab-meta">@{d.maintainer} · {d.build?.tag || 'Official'}</span>
                </button>
              );
            }) : (
              <div class="dev-empty">
                No official device matches “{query.trim()}”. <a href={link('/wiki/device-bringup/')}>Want to bring ZeroOne to your device?</a>
              </div>
            )}
          </div>
        </aside>

        <div class="download-details">
          {current && !b && (
            <div class="card"><h2>{current.name}</h2><p class="muted">No build is available for this device yet.</p></div>
          )}

          {current && b && (
            <div class="dl">
              <div class="card card-main">
                <div class="card-head-row">
                  <span class="status">{b.type}</span>
                  <span class="mirror-tag">{b.mirror}</span>
                </div>
                <h2>{current.name}</h2>
                <p class="sub">{current.codename} · {current.chipset} · Maintained by @{current.maintainer}</p>

                <div class="dl-metrics">
                  <div><span>Build</span><b>{b.tag || 'Latest'}</b></div>
                  <div><span>Released</span><b>{b.date}</b></div>
                  <div><span>Base</span><b>{b.version}</b></div>
                  <div><span>Size</span><b>{b.size}</b></div>
                </div>

                <div class="btns">
                  <a class="btn primary" href={b.url} target="_blank" rel="noopener">Download ROM ({b.size})<I.Download size={15} /></a>
                  {b.folder && (
                    <a class="btn" href={b.folder} target="_blank" rel="noopener">Release files<I.External /></a>
                  )}
                  <a class="btn" href={current.changelogUrl} target="_blank" rel="noopener">Full Changelog<I.External /></a>
                </div>

                <div class="sha-panel">
                  <div class="sha-row">
                    <span class="sha-k">FILE</span>
                    <code>{b.filename}</code>
                  </div>
                  <div class="sha-row">
                    <span class="sha-k">SHA-256</span>
                    <code>{b.sha}</code>
                    <CopyButton text={b.sha} />
                  </div>
                </div>

                <p class="muted small">{current.notes} <a href={`${OTA_REPO}/blob/zero-17/${current.codename}.json`} target="_blank" rel="noopener">Raw OTA JSON</a></p>
              </div>

              <div class="card">
                <h2 class="card-h">Before you flash</h2>
                <p class="sub">Clean install checklist</p>
                <ol class="steps">
                  <li><strong>Unlocked bootloader</strong>Unlocking wipes user data. Back up anything important first.</li>
                  <li><strong>Android platform-tools</strong>Use current <code>adb</code> and <code>fastboot</code> binaries from Google.</li>
                  <li><strong>Verify the archive</strong>Match the SHA-256 checksum before flashing or sideloading.</li>
                </ol>
                <div class="btns" style="margin-top:8px">
                  <a class="btn sm" href={link('/wiki/install/')}>Install Guide</a>
                  <a class="btn sm" href={link('/wiki/ota/')}>OTA Docs</a>
                </div>
              </div>
            </div>
          )}

          <Note><p><strong>ZeroOne Recovery or built-in Updater recommended.</strong> Installing via OrangeFox (Ofox) also works, as long as you do not switch slots or change partitions mid-flash.</p></Note>
          <Note info><p><strong>Already running ZeroOne OS 17?</strong> Open <strong>Settings → System → System updates</strong>. Use the updater to download and install a newer build for the same device.</p></Note>

          {changelog && (
            <div class="cl-box">
              <div class="cl-head">
                <div>
                  <p class="eyebrow" style="margin-bottom:6px"><b>Changelog</b><span>{current.codename}</span></p>
                  <h2>{changelog.heading}</h2>
                </div>
                <a class="text-link" href={current.changelogUrl} target="_blank" rel="noopener">View on GitHub <I.Arrow size={14} /></a>
              </div>
              <div class="cl-cols">
                {changelog.groups.map((g) => (
                  <div class="cl-group" key={g.title}>
                    <h3>{g.title}</h3>
                    <ul>
                      {g.items.map((item, idx) => <li key={idx}>{renderInlineMarkdown(item)}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {b && (
            <div class="verify">
              <h2>Verify your download</h2>
              <p>Check the SHA-256 of <code>{b.filename}</code> locally before flashing.</p>
              <div class="verify-grid">
                <Code title="Linux / macOS">{`$ sha256sum ${b.filename}`}</Code>
                <Code title="Windows (PowerShell)" plain>{`Get-FileHash .\\${b.filename} -Algorithm SHA256`}</Code>
              </div>
            </div>
          )}

          <div class="bringup-banner">
            <div>
              <h3>Don't see your device?</h3>
              <p class="muted">If you have a working LineageOS 24.0 device tree, see what you need to build ZeroOne for it.</p>
            </div>
            <div class="btns">
              <a class="btn primary sm" href={link('/wiki/device-bringup/')}>Device Bring-Up</a>
              <a class="btn sm" href={link('/wiki/maintainers/')}>Maintainership</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export const downloadMeta = {
  title: 'Devices & Download',
  description: 'Find official ZeroOne OS 17 downloads, SHA-256 checksums, and release notes by device.',
  nav: 'download',
};
