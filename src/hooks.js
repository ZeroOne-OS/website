import { useEffect, useState } from 'preact/hooks';
import { OTA_RAW, OTA_REPO } from './site.js';
import { commandsOf, copy } from './components/Code.jsx';

/** Optional metadata enrichment for known official devices (OTA JSON remains source of truth). */
const DEVICE_META = {
  onyx: {
    chipset: 'Snapdragon 8s Gen 4 (SM8735)',
    brand: 'POCO',
    notes: 'HyperOS 4 Global firmware and Pixel GMS are included in every build.',
  },
  garnet: {
    chipset: 'Snapdragon 7s Gen 2 (SM7435)',
    brand: 'Redmi / POCO',
    notes: 'Official ZeroOne OS 17 rolling build maintained by Jotanh.',
  },
};

/** Static SSR snapshot used for instant first paint until live OTA JSON responds. */
export const STATIC_DEVICES = [
  {
    codename: 'onyx',
    name: 'POCO F7',
    maintainer: 'fakhrads',
    chipset: DEVICE_META.onyx.chipset,
    brand: DEVICE_META.onyx.brand,
    notes: DEVICE_META.onyx.notes,
    changelogUrl: `${OTA_REPO}/blob/zero-17/changelog/onyx.md`,
    build: {
      device: 'onyx',
      datetime: 1797566347,
      tag: '20261218',
      isoDate: '2026-12-18',
      date: '18 December 2026',
      type: 'OFFICIAL',
      version: 'Android 17',
      size: '4.41 GB',
      filename: 'ZeroOne-v17-20261218-onyx-OFFICIAL-602c4f5edb.zip',
      sha: '602c4f5edb726c7de0e4baff14fe882b8ee5842240bf6e03aedd6c10725b6c75',
      url: 'https://cdn.fakhrads.dev/onyx/17/20261218/ZeroOne-v17-20261218-onyx-OFFICIAL-602c4f5edb.zip',
      folder: 'https://cdn.fakhrads.dev/onyx/17/20261218/index.html',
      mirror: 'Cloudflare R2',
    },
  },
  {
    codename: 'garnet',
    name: 'Redmi Note 13 Pro 5G / POCO X6 5G',
    maintainer: 'Jotanh',
    chipset: DEVICE_META.garnet.chipset,
    brand: DEVICE_META.garnet.brand,
    notes: DEVICE_META.garnet.notes,
    changelogUrl: `${OTA_REPO}/blob/zero-17/changelog/garnet.md`,
    build: {
      device: 'garnet',
      datetime: 1797151106,
      tag: '20261213',
      isoDate: '2026-12-13',
      date: '13 December 2026',
      type: 'OFFICIAL',
      version: 'Android 17',
      size: '2.92 GB',
      filename: 'ZeroOne-v17-20261213-garnet-OFFICIAL.zip',
      sha: 'a2264f59688cc4b2253d0547be6dd698836549f089fb525171b512020bb833b5',
      url: 'https://sourceforge.net/projects/jotanh-downloadhub/files/ZeroOne/garnet/ZeroOne-v17-20261213-garnet-OFFICIAL.zip/download',
      folder: 'https://sourceforge.net/projects/jotanh-downloadhub/files/ZeroOne/garnet/',
      mirror: 'SourceForge',
    },
  },
];

function inferMirror(url = '') {
  if (url.includes('cdn.fakhrads.dev') || url.includes('r2.dev')) return 'Cloudflare R2';
  if (url.includes('sourceforge.net')) return 'SourceForge';
  if (url.includes('github.com')) return 'GitHub Releases';
  try {
    return new URL(url).hostname;
  } catch {
    return 'Direct Mirror';
  }
}

function inferFolder(url = '') {
  if (!url) return '';
  if (url.includes('sourceforge.net') && url.endsWith('/download')) {
    return url.replace(/[^/]+\/download$/, '');
  }
  if (url.includes('cdn.fakhrads.dev')) {
    return url.replace(/[^/]+$/, 'index.html');
  }
  return url.replace(/[^/]+$/, '');
}

function normalizeBuild(codename, b) {
  if (!b) return null;
  const tag = b.filename?.match(/-(\d{8})-/)?.[1] || '';
  const isoDate = tag.length === 8 ? `${tag.slice(0, 4)}-${tag.slice(4, 6)}-${tag.slice(6, 8)}` : '';
  const dt = new Date((b.datetime || 0) * 1000);
  const date = Number.isFinite(dt.getTime()) && b.datetime
    ? dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : isoDate;
  return {
    device: codename,
    datetime: b.datetime || 0,
    tag,
    isoDate,
    date,
    type: b.romtype || 'OFFICIAL',
    version: `Android ${b.version || '17'}`,
    size: b.size ? `${(b.size / 1024 ** 3).toFixed(2)} GB` : '—',
    filename: b.filename || '',
    sha: b.id || '',
    url: b.url || '',
    folder: inferFolder(b.url || ''),
    mirror: inferMirror(b.url || ''),
  };
}

/**
 * Auto-discovers every official device from ZeroOne-OS/OTA/zero-17/info/device-info.json
 * and hydrates each device's latest build from <codename>.json.
 */
export function useDevicesFleet() {
  const [devices, setDevices] = useState(STATIC_DEVICES);
  const [liveLoaded, setLiveLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const staticMap = new Map(STATIC_DEVICES.map((d) => [d.codename, d]));

    fetch(`${OTA_RAW}/info/device-info.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(async (info) => {
        const entries = Object.entries(info || {});
        if (!entries.length || !active) return;

        const hydrated = await Promise.all(entries.map(async ([codename, meta]) => {
          const fallback = staticMap.get(codename);
          const extra = DEVICE_META[codename] || {};
          let build = fallback?.build || null;
          try {
            const res = await fetch(`${OTA_RAW}/${codename}.json`, { cache: 'no-cache' });
            if (res.ok) {
              const j = await res.json();
              const latest = (j.response || []).sort((a, b) => (b.datetime || 0) - (a.datetime || 0))[0];
              if (latest) build = normalizeBuild(codename, latest);
            }
          } catch {
            /* keep fallback build if offline */
          }
          return {
            codename,
            name: meta?.name || fallback?.name || codename,
            maintainer: meta?.maintainer || fallback?.maintainer || 'Community',
            chipset: extra.chipset || 'Official Android 17 Target',
            brand: extra.brand || 'Official',
            notes: extra.notes || `Official ZeroOne OS 17 rolling build maintained by ${meta?.maintainer || 'the ZeroOne community'}.`,
            changelogUrl: `${OTA_REPO}/blob/zero-17/changelog/${codename}.md`,
            build,
          };
        }));

        if (!active) return;
        hydrated.sort((a, b) => (b.build?.datetime || 0) - (a.build?.datetime || 0));
        setDevices(hydrated);
        setLiveLoaded(true);
      })
      .catch(() => { /* keep static fallback */ });

    return () => { active = false; };
  }, []);

  return { devices, liveLoaded };
}

/** Fetches the latest release section from changelog/<codename>.md (gracefully returns null if missing). */
export function useDeviceChangelog(codename) {
  const [sections, setSections] = useState(null);

  useEffect(() => {
    if (!codename) return;
    let active = true;
    setSections(null);

    fetch(`${OTA_RAW}/changelog/${codename}.md`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((md) => {
        if (!active || !md) return;
        const lines = md.split(/\r?\n/);
        let heading = '';
        const groups = [];
        let curGroup = null;
        let started = false;

        for (const raw of lines) {
          const ln = raw.trim();
          if (ln.startsWith('## ')) {
            if (started) break;
            heading = ln.slice(3).trim();
            started = true;
            continue;
          }
          if (!started || !ln) continue;
          if (ln.startsWith('### ')) {
            curGroup = { title: ln.slice(4).trim(), items: [] };
            groups.push(curGroup);
          } else if (ln.startsWith('- ')) {
            if (!curGroup) {
              curGroup = { title: 'Highlights', items: [] };
              groups.push(curGroup);
            }
            curGroup.items.push(ln.slice(2).trim());
          }
        }
        if (groups.some((g) => g.items.length > 0)) {
          setSections({ heading, groups });
        }
      })
      .catch(() => {});

    return () => { active = false; };
  }, [codename]);

  return sections;
}

/** Backwards-compatible hook for components reading a single device's latest build. */
export function useLatestBuild(device = 'onyx') {
  const { devices } = useDevicesFleet();
  return devices.find((d) => d.codename === device)?.build || STATIC_DEVICES[0].build;
}

/** Add Copy buttons to the code blocks inside HTML written with dangerouslySetInnerHTML. */
export function useCodeCopy(ref, key) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll('.code').forEach((box) => {
      if (box.querySelector('.cbtn')) return;
      const pre = box.querySelector('pre');
      const b = document.createElement('button');
      b.className = 'cbtn';
      b.type = 'button';
      b.textContent = 'Copy';
      b.addEventListener('click', async () => {
        if (!(await copy(commandsOf(pre.innerText)))) return;
        b.textContent = 'Copied';
        b.classList.add('done');
        setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1400);
      });
      box.appendChild(b);
    });
  }, [key]);
}
