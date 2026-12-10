// Site-wide constants and the link helper.

export const BASE = import.meta.env.BASE_URL; // "/website/"
export const SITE_URL = 'https://zeroone-os.github.io/website';
export const GITHUB = 'https://github.com/ZeroOne-OS';
export const TELEGRAM = 'https://t.me/onlydev_group';
export const SPONSOR = 'https://github.com/sponsors/fakhrads';

/** Turn a site path ("/wiki/build/") into a link under the base path. */
export const link = (path) => (path.startsWith('/') && !path.startsWith('//') ? BASE + path.slice(1) : path);

/** Strip the base path from location.pathname and normalise the trailing slash. */
export function routeOf(pathname) {
  let p = pathname.startsWith(BASE) ? '/' + pathname.slice(BASE.length) : pathname;
  p = p.replace(/index\.html$/, '');
  if (!p.endsWith('/') && !p.endsWith('.html')) p += '/';
  return p;
}
