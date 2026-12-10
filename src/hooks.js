import { useEffect, useState } from 'preact/hooks';
import { commandsOf, copy } from './components/Code.jsx';

/** The last build written into the pages, used until the OTA feed answers. */
export const STATIC_BUILD = {
  device: 'onyx',
  tag: '20261209',
  date: '9 December 2026',
  type: 'OFFICIAL',
  version: 'Android 17',
  size: '4.41 GB',
  filename: 'ZeroOne-v17-20261209-onyx-OFFICIAL-bfcdce4f4b.zip',
  sha: 'bfcdce4f4baab1497209de226f30d11392d6c10a5de652a0f356a5b6e3b4c87f',
  url: 'https://sourceforge.net/projects/fakhrads-builds/files/onyx/ZeroOne/17/20261209/ZeroOne-v17-20261209-onyx-OFFICIAL-bfcdce4f4b.zip/download',
  folder: 'https://sourceforge.net/projects/fakhrads-builds/files/onyx/ZeroOne/17/20261209/',
};

/** Latest build, read from the same OTA file the Updater app reads. */
export function useLatestBuild(device = 'onyx') {
  const [build, setBuild] = useState(STATIC_BUILD);
  useEffect(() => {
    let live = true;
    fetch(`https://raw.githubusercontent.com/ZeroOne-OS/OTA/zero-17/${device}.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        const b = (j.response || []).sort((x, y) => y.datetime - x.datetime)[0];
        if (!b || !live) return;
        const date = new Date(b.datetime * 1000);
        setBuild({
          device,
          tag: b.filename.match(/-(\d{8})-/)?.[1] || '',
          date: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
          type: b.romtype,
          version: 'Android ' + b.version,
          size: (b.size / 1024 ** 3).toFixed(2) + ' GB',
          filename: b.filename,
          sha: b.id,
          url: b.url,
          folder: b.url.replace(/[^/]+\/download$/, ''),
        });
      })
      .catch(() => { /* keep the static values */ });
    return () => { live = false; };
  }, [device]);
  return build;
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
        b.textContent = 'Copied'; b.classList.add('done');
        setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1400);
      });
      box.appendChild(b);
    });
  }, [key]);
}
