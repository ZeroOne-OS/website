<p align="center"><img src="public/assets/brand/app-icon.png" width="96" alt="ZeroOne OS"></p>

# ZeroOne OS website

The website and wiki of [ZeroOne OS](https://github.com/ZeroOne-OS), served at
**https://zeroone-os.github.io/website/**.

A small [Preact](https://preactjs.com) app built with [Vite](https://vite.dev). Every page is
prerendered to static HTML, so the site works without JavaScript and search engines see the full
text; Preact then hydrates the page for search, the phone picker, copy buttons and live build
details. No tracking, and fonts are served from the site.

## Run it locally

```sh
npm install
npm run dev        # http://localhost:5173/
```

Node.js 20 or newer. `npm run build` writes the static site to `dist/`, and `npm run preview`
serves it.

## Layout

```
index.html                 HTML template: <head> and the #app root
src/
├── main.jsx               client entry: loads the page's chunk and hydrates it
├── entry-server.jsx       renders one URL to HTML and <head> tags (used by the prerender)
├── app.jsx                routes: which URL loads which page
├── site.js                base path, link() helper, external URLs
├── ota.js                 reads the OTA feed formats: builds, checksums, release notes, install plan
├── hooks.js               live devices and notes, the picked phone, copy buttons for HTML pages
├── devices.js             brands and series, optional extras per device (chipset, firmware in the ROM)
├── data/ota.json          snapshot of the OTA feed, refreshed by every build
├── features.js            every feature, for the home page, /features/ and the search
├── scroll.js              scroll engine: the wheel glide and the home page scenes
├── components/            Layout, Search, SearchDialog, Block, Device, Code, Icons
├── pages/                 Home, Features, Download, Changelog, About, NotFound, Guides (the overview),
│   │                      Article (the shell of guides and legal pages), Install, Contributing
│   └── home/              the scenes of the home page
├── content/
│   ├── wiki/*.html        guides as HTML fragments; the file name is the URL
│   └── legal/*.html       terms, privacy, licenses
└── styles/                site.css for the whole site, home.css for the scenes
public/assets/brand/       wordmarks, mascot, icons and the link preview (copied as is)
scripts/guides-plugin.js   turns src/content/ into the guide list, the articles and the search index
scripts/fetch-ota.js       writes src/data/ota.json (runs before the build)
scripts/prerender.js       writes dist/<route>/index.html, 404.html, sitemap.xml, robots.txt
```

### Devices

There is no device list to edit here. A device appears once
[ZeroOne-OS/OTA](https://github.com/ZeroOne-OS/OTA) has it in `info/device-info.json`, with its
`<codename>.json` and `changelog/<codename>.md`. What changed on every phone is read from
`changelog/source.md`. The download page, the release notes and the
install guide are made from those files, and from `SHA256SUMS` in the release folder: the
partition images listed there become the fastboot commands. Add the chipset, and the firmware if
the ROM zip carries it, in `src/devices.js`.

The download page starts with a search field and the brands. Each brand with phones has its own page
(`/download/xiaomi/`) with the phones by series. Brand and series come from the device name in the feed,
matched against `BRANDS` in `src/devices.js`; names split by ` / ` are listed separately.

The site rebuilds every six hours, and pages also read the live feed in the browser.

### Features and scenes

`src/features.js` lists what ZeroOne can do. Add a feature there and it shows up on `/features/`
and in the search. Set the third value to `true` when it needs certain hardware. Features for a
single phone belong in its release notes.

The counts and names on the page come from the release notes, so keep them in step with those.

The home page is a row of scenes in `src/pages/home/`. A scene is a tall section with a sticky
stage. `useScene()` from `src/scroll.js` calls its draw function with the scroll position, counted
in screens, and the function writes transforms. In `Story.jsx`, `BEATS` holds the text of each step
and when it is visible, and `WIPES` the background colors. With reduced motion, or without
JavaScript, the `.motion` class is missing and the same text is shown as ordinary sections.

### Keeping it fast

- Every page is its own chunk. The prerender reads Vite's manifest and links the styles and scripts
  of exactly that page, preloads the two main fonts, and asks the browser to prefetch a page when the
  pointer rests on its link.
- Articles are in the HTML only. The browser gets titles and headings; the words for the search load
  when it opens.
- Scenes write styles through `put()`, `attr()`, `flag()` and `text()` from `src/scroll.js`, which
  skip values that did not change. Move things with transforms and opacity. The color wipes are solid
  boxes turned to the angle of the slash (`slab()` and `bar()` in `Story.jsx`), not clip paths.
- [Lenis](https://github.com/darkroomengineering/lenis) smooths the mouse wheel. Touch screens and
  reduced motion keep the browser's own scrolling.

### Page width

The header, every page and the footer share one frame: `--shell` (maximum width), `--gut` (margin) and
`--side` (the lists beside a page) at the top of `site.css`. Use `.wrap` and they line up.

### Wiki pages

Most wiki pages are HTML files in `src/content/wiki/`. Each starts with a header comment, then an
`<h1>` and a `<p class="lede">`, which move to the page head:

```html
<!--
title: Build ZeroOne OS
description: One line for search engines and link previews.
order: 40           (position in the wiki sidebar)
group: Build        (wiki sidebar group)
short: Build        (optional shorter sidebar label)
-->
```

A new file shows up in the sidebar, the pager, the search and the sitemap by itself. Add it to the
overview in `src/pages/Guides.jsx` too.

- Write links from the site root (`/wiki/build/`). They are rewritten to the base path.
- `<h2 id="...">` and `<h3 id="...">` headings get anchor links, appear in "On this page" and
  are searchable.
- Commands go in `<div class="code" data-title="Terminal"><pre>...</pre></div>`. Start each
  command with `<span class="p">$ </span>`: the Copy button copies the commands without the
  prompt and without their output.
- `<div class="note">` is a warning, `<div class="note info">` a tip.

The install guide and the Contributing page are Preact components (`src/pages/Install.jsx`,
`src/pages/Contributing.jsx`); their title, sidebar entry and headings are in the `.meta.js` files next
to them.

### Base path

GitHub Pages serves the site from `/website/`. Vite's `base` comes from `BASE_PATH`, so a build
for a custom domain is `BASE_PATH=/ npm run build`. In components, wrap internal links in
`link('/path/')`.

## Publishing

Every push to `main` builds and deploys the site with GitHub Actions
(`.github/workflows/pages.yml`). Pull requests are built but not deployed.

## License

Code: [Apache 2.0](LICENSE). Written content: CC BY-SA 4.0. The ZeroOne name and logo are not
covered by either license.
