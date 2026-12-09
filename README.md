<p align="center"><img src="src/assets/img/zeroone-icon-512.png" width="96" alt="ZeroOne OS"></p>

# ZeroOne OS website

The website and wiki of [ZeroOne OS](https://github.com/ZeroOne-OS), served at
**https://zeroone-os.github.io/website/**.

Plain HTML and CSS, built by one Python script with no dependencies. No framework, no npm, no
tracking.

## Run it locally

```sh
python3 tools/build.py --serve      # http://localhost:8000
```

Python 3.9 or newer. Edit a file in `src/`, run the command again, reload the browser.

## Layout

```
src/
├── layout.html          header, footer and <head> shared by every page
├── pages/               one HTML fragment per page; the path is the URL
│   ├── index.html       /
│   ├── download.html    /download/
│   └── wiki/build.html  /wiki/build/
└── assets/              css/site.css, js/site.js, img/
tools/build.py           wraps pages in the layout, builds the wiki sidebar and writes _site/
```

Each page starts with a header comment:

```html
<!--
title: Build ZeroOne OS
description: One line for search engines and link previews.
layout: wiki        (wiki pages only: adds the sidebar and "On this page")
nav: wiki           (highlights a top navigation item)
order: 40           (position in the wiki sidebar)
group: Build        (wiki sidebar group)
short: Build        (optional shorter sidebar label)
-->
```

Write links from the site root (`/wiki/build/`). The build rewrites them to relative paths, so
the site works under `/website/` on GitHub Pages and on `localhost`.

### Wiki conventions

- `<h2 id="...">` and `<h3 id="...">` headings get anchor links and appear in "On this page".
- Commands go in `<div class="code" data-title="Terminal"><pre>...</pre></div>`. Start each
  command with `<span class="p">$ </span>`: the Copy button copies the commands without the
  prompt and without their output.
- `<div class="note">` is a warning, `<div class="note info">` a tip.

## Publishing

Every push to `main` builds and deploys the site with GitHub Actions
(`.github/workflows/pages.yml`). Pull requests are built but not deployed.

## License

Code: [Apache 2.0](LICENSE). Written content: CC BY-SA 4.0. The ZeroOne name and logo are not
covered by either license.
