// Site-wide constants and URL helpers.

export const BASE = import.meta.env.BASE_URL || '/';
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://zeroone-os.github.io').replace(/\/$/, '');
export const REPO_URL = (import.meta.env.VITE_REPO_URL || 'https://github.com/ZeroOne-OS/zeroone-os.github.io').replace(/\/$/, '');
export const GITHUB = 'https://github.com/ZeroOne-OS';
export const OTA_REPO = 'https://github.com/ZeroOne-OS/OTA';
export const OTA_RAW = 'https://raw.githubusercontent.com/ZeroOne-OS/OTA/zero-17';
export const TELEGRAM = 'https://t.me/zerooneos_chats';
export const SPONSOR = 'https://github.com/sponsors/fakhrads';

/** Turn a site path ("/wiki/build/") into a link under the active base path. */
export const link = (path) => {
  if (!path) return BASE;
  if (path.startsWith('/') && !path.startsWith('//')) return BASE + path.slice(1);
  return path;
};

/** Strip the base path from location.pathname and normalise the trailing slash. */
export function routeOf(pathname) {
  let p = pathname;
  if (BASE !== '/' && p.startsWith(BASE)) p = '/' + p.slice(BASE.length);
  else if (BASE !== '/' && p === BASE.slice(0, -1)) p = '/';
  p = p.replace(/index\.html$/, '');
  if (!p.endsWith('/') && !p.endsWith('.html')) p += '/';
  return p;
}
