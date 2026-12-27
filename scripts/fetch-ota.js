// Saves a snapshot of the OTA feed in src/data/ota.json, so prerendered pages carry real builds.
// Runs before every build. If the feed can't be read, the committed snapshot stays in place.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { folderOf, latestBuild, parseChangelog, parseSums, withSource } from '../src/ota.js';

const RAW = 'https://raw.githubusercontent.com/ZeroOne-OS/OTA/zero-17';
const file = fileURLToPath(new URL('../src/data/ota.json', import.meta.url));

async function get(url, optional = false) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (r.ok) return r.text();
  if (optional && r.status === 404) return '';
  throw new Error(`${r.status} ${url}`);
}

try {
  const before = new Map(JSON.parse(readFileSync(file, 'utf8')).devices.map((d) => [d.codename, d]));
  const info = JSON.parse(await get(`${RAW}/info/device-info.json`));
  const source = parseChangelog(await get(`${RAW}/changelog/source.md`, true));
  const devices = await Promise.all(Object.entries(info).map(async ([codename, meta]) => {
    const feed = await get(`${RAW}/${codename}.json`, true);
    const build = feed ? latestBuild(JSON.parse(feed)) : null;
    const changelog = withSource(parseChangelog(await get(`${RAW}/changelog/${codename}.md`, true)), source).slice(0, 3);
    let files = [];
    if (build) {
      // A mirror that is down must not empty the page: keep the file list we had.
      files = await get(`${folderOf(build.url)}SHA256SUMS`, true).then(parseSums).catch(() => []);
      if (!files.length) files = before.get(codename)?.files || [];
    }
    return { codename, name: meta.name || codename, maintainer: meta.maintainer || '', build, files, changelog };
  }));
  if (!devices.length) throw new Error('device-info.json lists no devices');
  devices.sort((a, b) => (b.build?.datetime || 0) - (a.build?.datetime || 0));
  writeFileSync(file, `${JSON.stringify({ devices }, null, 1)}\n`);
  console.log(`OTA snapshot: ${devices.map((d) => `${d.codename} ${d.build?.filename || 'no build'} (${d.files.length} files)`).join(', ')}`);
} catch (e) {
  console.warn(`OTA feed not read (${e.message}); using the committed snapshot`);
}
