<p align="center"><img src="public/assets/img/zeroone-icon-512.png" width="96" alt="ZeroOne OS"></p>

# ZeroOne OS website

The website and wiki of [ZeroOne OS](https://github.com/ZeroOne-OS), served at
**https://zeroone-os.github.io/website/**.

A small [Preact](https://preactjs.com) app built with [Vite](https://vite.dev). Every page is
prerendered to static HTML, so the site works without JavaScript and search engines see the full
text; Preact then hydrates the page for the menu, wiki search, copy buttons and the latest-build
details. No tracking.

## Run it locally

```sh
npm install
npm run dev        # http://localhost:5173/website/
```

Node.js 20 or newer. `npm run build` writes the static site to `dist/`, and `npm run preview`
serves it.

## Layout

```
index.html                 HTML template: <head> and the #app root
src/
├── main.jsx               client entry: hydrates the prerendered page
├── entry-server.jsx       renders one URL to HTML and <head> tags (used by the prerender)
├── app.jsx                routes: which URL shows which page
├── site.js                base path, link() helper, external URLs
├── content.js             loads src/content/ and builds the wiki index and search index
├── hooks.js               latest build from the OTA feed, copy buttons for HTML pages
├── components/            Layout (header, footer), Wiki (sidebar, search, toc, pager), Code, Icons
├── pages/                 Home, Download, About, Contributing, NotFound (Preact components)
├── content/
│   ├── wiki/*.html        wiki pages as HTML fragments; the file name is the URL
│   └── legal/*.html       terms, privacy, licenses
└── styles/site.css        the one stylesheet
public/assets/img/         logo, icons, social image (copied as is)
scripts/prerender.js       writes dist/<route>/index.html, 404.html, sitemap.xml, robots.txt
```

### Wiki pages

Most wiki pages are HTML files in `src/content/wiki/`. Each starts with a header comment:

```html
<!--
title: Build ZeroOne OS
description: One line for search engines and link previews.
order: 40           (position in the wiki sidebar)
group: Build        (wiki sidebar group)
short: Build        (optional shorter sidebar label)
-->
```

A new file shows up in the sidebar, the pager, the search and the sitemap by itself.

- Write links from the site root (`/wiki/build/`). They are rewritten to the base path.
- `<h2 id="...">` and `<h3 id="...">` headings get anchor links, appear in "On this page" and
  are searchable.
- Commands go in `<div class="code" data-title="Terminal"><pre>...</pre></div>`. Start each
  command with `<span class="p">$ </span>`: the Copy button copies the commands without the
  prompt and without their output.
- `<div class="note">` is a warning, `<div class="note info">` a tip.

The Contributing page is a Preact component (`src/pages/Contributing.jsx`); its sidebar entry and
headings are in `src/pages/contributing.meta.js`.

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
