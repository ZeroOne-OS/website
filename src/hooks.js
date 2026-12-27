import { useEffect, useState } from 'preact/hooks';
import { OTA_RAW } from './site.js';
import { DEVICE_EXTRA } from './devices.js';
import { latestBuild, parseChangelog, withSource } from './ota.js';
import { commandsOf, copy } from './components/Code.jsx';
import snapshot from './data/ota.json';

const withExtra = (d) => ({ ...d, ...DEVICE_EXTRA[d.codename] });

/** Devices known when the site was built. The live feed replaces them in the browser. */
export const DEVICES = snapshot.devices.map(withExtra);

const store = { devices: DEVICES, selected: '', full: {}, started: false };
const subs = new Set();
const set = (patch) => { Object.assign(store, patch); subs.forEach((f) => f({})); };

const json = (url) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));

/** Read the live feed once per page view. Anything that fails keeps the snapshot. */
async function start() {
  if (store.started) return;
  store.started = true;
  let saved = '';
  try { saved = localStorage.getItem('zo-device') || ''; } catch { /* storage blocked */ }
  const asked = new URLSearchParams(location.search).get('device')?.toLowerCase();
  set({ selected: asked || saved });
  try {
    const info = await json(`${OTA_RAW}/info/device-info.json`);
    const known = new Map(store.devices.map((d) => [d.codename, d]));
    const devices = await Promise.all(Object.entries(info).map(async ([codename, meta]) => {
      const old = known.get(codename) || { files: [], changelog: [], build: null };
      const build = await json(`${OTA_RAW}/${codename}.json`).then(latestBuild).catch(() => null);
      return withExtra({ ...old, codename, name: meta.name || codename, maintainer: meta.maintainer || '', build: build || old.build });
    }));
    if (devices.length) set({ devices: devices.sort((a, b) => (b.build?.datetime || 0) - (a.build?.datetime || 0)) });
  } catch { /* offline: keep the snapshot */ }
}

/** Remember the visitor's phone, so guides and notes open on it. */
export function selectDevice(codename) {
  try { localStorage.setItem('zo-device', codename); } catch { /* storage blocked */ }
  set({ selected: codename });
}

/** { devices, device }: every official device, and the one the visitor picked (or undefined). */
export function useFleet() {
  const [, tick] = useState({});
  useEffect(() => { subs.add(tick); start(); return () => subs.delete(tick); }, []);
  return { devices: store.devices, device: store.devices.find((d) => d.codename === store.selected) };
}

/** All release notes of a device: the snapshot first, then the full file. */
export function useChangelog(device) {
  const code = device?.codename;
  const [, tick] = useState({});
  useEffect(() => {
    if (!code || store.full[code]) return undefined;
    let on = true;
    const notes = (name) => fetch(`${OTA_RAW}/changelog/${name}.md`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((md) => parseChangelog(md));
    Promise.all([notes(code), notes('source')])
      .then(([own, source]) => { const c = withSource(own, source); if (c.length) { store.full[code] = c; if (on) tick({}); } })
      .catch(() => {});
    return () => { on = false; };
  }, [code]);
  return store.full[code] || device?.changelog || [];
}

/** Add a title bar with a Copy button to code blocks in HTML set with dangerouslySetInnerHTML. */
export function useCodeCopy(ref, key) {
  useEffect(() => {
    ref.current?.querySelectorAll('.code').forEach((box) => {
      if (box.querySelector('.cbtn')) return;
      const pre = box.querySelector('pre');
      const b = document.createElement('button');
      b.className = 'cbtn';
      b.type = 'button';
      b.textContent = 'Copy';
      b.addEventListener('click', async () => {
        if (!(await copy(commandsOf(pre.innerText)))) return;
        b.textContent = 'Copied';
        setTimeout(() => { b.textContent = 'Copy'; }, 1400);
      });
      box.appendChild(b);
    });
  }, [key]);
}
