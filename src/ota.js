// Pure helpers for the OTA feed. Used in the browser and by scripts/fetch-ota.js, so no imports.

/** Build date (YYYYMMDD) from a ROM file name. */
export const tagOf = (filename = '') => filename.match(/-(\d{8})-/)?.[1] || '';

/** "20261219" or "2026-12-19" -> "19 December 2026". */
export function longDate(tag = '') {
  const d = tag.replace(/-/g, '');
  if (!/^\d{8}$/.test(d)) return '';
  return new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6)))
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export const fileSize = (bytes) => (bytes ? `${(bytes / 1024 ** 3).toFixed(2)}\u00a0GB` : '');

/** Newest entry of <device>.json, or null. */
export function latestBuild(json) {
  const b = [...(json?.response || [])].sort((x, y) => (y.datetime || 0) - (x.datetime || 0))[0];
  if (!b?.filename || !/^https:\/\//.test(b.url || '')) return null;
  const { datetime = 0, filename, id = '', romtype = '', size = 0, url, version = '17' } = b;
  return { datetime, filename, id, romtype, size, url, version };
}

/** The folder a build was uploaded to. */
export function folderOf(url = '') {
  return url.replace(/\/download$/, '').replace(/[^/]+$/, '');
}

/** SHA256SUMS -> [{ name, sha }]. */
export function parseSums(text = '') {
  return [...text.matchAll(/^([0-9a-f]{64}) [ *](\S+)$/gm)].map(([, sha, name]) => ({ name, sha }));
}

/**
 * Release notes -> [{ date, note, groups: [{ title, known, items: [{ title, text }] }] }].
 * Format: "## YYYY-MM-DD", "### Group", "- **Title**: text".
 */
export function parseChangelog(md = '', limit = Infinity) {
  const out = [];
  let rel, group, item;
  for (const raw of md.split(/\r?\n/)) {
    const ln = raw.trim();
    const h = ln.match(/^## (\d{4}-\d{2}-\d{2})/);
    if (h) {
      if (out.length >= limit) break;
      out.push(rel = { date: h[1], note: '', groups: [] });
      group = item = null;
    } else if (!rel || !ln) {
      item = null;
    } else if (ln.startsWith('### ')) {
      const title = ln.slice(4).replace(/`/g, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
      rel.groups.push(group = { title, known: /^known issues/i.test(title), items: [] });
      item = null;
    } else if (/^[-*] /.test(ln)) {
      if (!group) rel.groups.push(group = { title: 'Changes', known: false, items: [] });
      const t = ln.slice(2).trim();
      const m = t.match(/^\*\*(.+?)\*\*\s*:?\s*(.*)$/);
      group.items.push(item = m && m[2] ? { title: m[1].replace(/:$/, ''), text: m[2] } : { title: '', text: t });
    } else if (item) item.text += ` ${ln}`;
    else if (!group) rel.note = ln.replace(/^\*+|\*+$/g, '');
  }
  return out.map((r) => ({ ...r, groups: r.groups.filter((g) => g.items.length) })).filter((r) => r.groups.length);
}

/**
 * The notes of a phone together with the ones for every phone (changelog/source.md). A phone can
 * get a build later than the source changed, so those go with its first notes from that day on.
 */
export function withSource(device = [], source = []) {
  const out = device.map((r) => ({ ...r, groups: [...r.groups] }));
  // Oldest first: every one goes in front, so the newest ends up on top
  for (const s of [...source].reverse()) {
    const groups = s.groups.map((g) => ({ ...g, source: true }));
    const to = out.filter((r) => r.date >= s.date).at(-1);
    if (to) to.groups.unshift(...groups);
    else out.unshift({ ...s, groups });
  }
  return out;
}

/** Split the notes around a build: what it contains, and what is written for the next one. */
export function notesFor(changelog = [], build) {
  const tag = tagOf(build?.filename);
  const num = (r) => r.date.replace(/-/g, '');
  const current = changelog.find((r) => !tag || num(r) <= tag) || null;
  const next = tag ? changelog.filter((r) => num(r) > tag) : [];
  const known = [...next, current].filter(Boolean).flatMap((r) => r.groups).find((g) => g.known)?.items || [];
  return { current, next, known };
}

const FLASH_ORDER = ['boot', 'dtbo', 'init_boot', 'vendor_boot', 'vendor_kernel_boot', 'recovery', 'vbmeta', 'vbmeta_system'];
const rank = (p) => (FLASH_ORDER.indexOf(p) + 1 || 5.5);

/**
 * What a first install needs, worked out from the files in the release folder. If the feed already
 * lists a newer build than the file list we know, the names are moved to the new build date.
 */
export function installPlan(device) {
  const { build, files = [] } = device || {};
  if (!build) return null;
  const tag = tagOf(build.filename);
  const zip = files.find((f) => f.name.endsWith('.zip'));
  const same = zip?.name === build.filename;
  const old = tagOf(zip?.name);
  const move = (f) => (same ? f : { name: f.name.replace(old, tag), sha: '' });
  const usable = same || (old && tag);
  const images = !usable ? [] : files
    .map((f) => ({ ...move(f), part: f.name.match(/^([a-z_]+)-\d{8}\.img$/)?.[1] }))
    .filter((f) => f.part)
    .sort((a, b) => rank(a.part) - rank(b.part));
  // Root files carry a version in their name, so they are only offered for the exact build.
  const root = same && files.map((f) => ({ ...f, part: f.name.match(/^(init_boot|boot)-ksu.*\.img$/)?.[1] })).find((f) => f.part);
  const folder = folderOf(build.url);
  return {
    zip: { name: build.filename, sha: build.id },
    images,
    rootImage: root || null,
    folder,
    page: files.length ? `${folder}index.html` : folder,
  };
}

export const flashCommand = ({ part, name }) => (/^vbmeta/.test(part)
  ? `fastboot flash --disable-verity --disable-verification ${part} ${name}`
  : `fastboot flash ${part} ${name}`);
