#!/usr/bin/env python3
"""Build the ZeroOne OS website.

Pages live in src/pages as HTML fragments with a small header:

    <!--
    title: Build ZeroOne OS
    description: One line for search engines and link previews.
    layout: wiki            (page | wiki, default page)
    nav: wiki               (which top navigation item is active)
    order: 30               (wiki only: position in the sidebar)
    group: Build            (wiki only: sidebar group)
    -->
    <h1>...</h1>

The script wraps every page in src/layout.html, adds the wiki sidebar and the "on this page" list,
rewrites links that start with "/" so the site works under any base path (GitHub Pages serves it
from /website/), copies src/assets and writes everything to _site/.

    python3 tools/build.py            build into _site/
    python3 tools/build.py --serve    build, then serve _site/ on http://localhost:8000

Only the Python standard library is used.
"""

from __future__ import annotations

import argparse
import functools
import html
import http.server
import os
import re
import shutil
import sys
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
PAGES = SRC / "pages"
OUT = ROOT / "_site"
SITE_URL = "https://zeroone-os.github.io/website"

HEADER_RE = re.compile(r"\A\s*<!--(.*?)-->\s*", re.S)
HEADING_RE = re.compile(r'<h([23]) id="([^"]+)">(.*?)</h\1>', re.S)
TAG_RE = re.compile(r"<[^>]+>")


@dataclass
class Page:
    src: Path
    url: str  # "/", "/wiki/build/"
    out: Path
    meta: dict
    body: str
    headings: list = field(default_factory=list)

    @property
    def title(self) -> str:
        return self.meta.get("title", "ZeroOne OS")


def parse(src: Path) -> Page:
    text = src.read_text(encoding="utf-8")
    meta: dict = {}
    m = HEADER_RE.match(text)
    if m:
        for line in m.group(1).strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.split("  (")[0].strip()
        text = text[m.end():]
    rel = src.relative_to(PAGES).with_suffix("")
    parts = list(rel.parts)
    if parts[-1] == "index":
        parts = parts[:-1]
    url = "/" + "/".join(parts) + ("/" if parts else "")
    if rel.name == "404":
        url, out = "/404.html", OUT / "404.html"
    else:
        out = OUT.joinpath(*parts, "index.html")
    page = Page(src, url, out, meta, text)
    page.headings = [(int(l), i, TAG_RE.sub("", t).strip()) for l, i, t in HEADING_RE.findall(text)]
    return page


def rel_prefix(page: Page) -> str:
    """Path from the page's folder back to the site root ("", "../", "../../")."""
    if page.url == "/404.html":
        return "/website/"  # 404 is served for any path: use the absolute base
    depth = page.url.strip("/").count("/") + (1 if page.url != "/" else 0)
    return "../" * depth


def relink(markup: str, prefix: str) -> str:
    def fix(m: re.Match) -> str:
        attr, path = m.group(1), m.group(2)
        if path.startswith("//"):
            return m.group(0)
        target = path.lstrip("/")
        return f'{attr}="{prefix}{target}"' if target or prefix else f'{attr}="./"'
    return re.sub(r'\b(href|src)="(/[^"]*)"', fix, markup)


def wiki_sidebar(pages: list[Page], current: Page) -> str:
    wiki = sorted((p for p in pages if p.meta.get("layout") == "wiki"),
                  key=lambda p: int(p.meta.get("order", 999)))
    out, group = [], None
    for p in wiki:
        g = p.meta.get("group", "")
        if g != group:
            if group is not None:
                out.append("</ul>")
            out.append(f'<p class="side-group">{html.escape(g)}</p><ul>')
            group = g
        cur = ' aria-current="page"' if p is current else ""
        label = p.meta.get("short", p.title)
        out.append(f'<li><a href="{p.url}"{cur}>{html.escape(label)}</a></li>')
    out.append("</ul>")
    return "\n".join(out)


def wiki_pager(pages: list[Page], current: Page) -> str:
    wiki = sorted((p for p in pages if p.meta.get("layout") == "wiki"),
                  key=lambda p: int(p.meta.get("order", 999)))
    i = wiki.index(current)
    prev_p = wiki[i - 1] if i > 0 else None
    next_p = wiki[i + 1] if i + 1 < len(wiki) else None
    cells = []
    cells.append(f'<a class="pager-prev" href="{prev_p.url}"><span>Previous</span>{html.escape(prev_p.meta.get("short", prev_p.title))}</a>'
                 if prev_p else "<span></span>")
    cells.append(f'<a class="pager-next" href="{next_p.url}"><span>Next</span>{html.escape(next_p.meta.get("short", next_p.title))}</a>'
                 if next_p else "<span></span>")
    return '<nav class="pager" aria-label="Wiki pages">' + "".join(cells) + "</nav>"


def toc(page: Page) -> str:
    items = [f'<li class="l{lvl}"><a href="#{hid}">{html.escape(text)}</a></li>'
             for lvl, hid, text in page.headings]
    if len(items) < 2:
        return ""
    return '<nav class="toc" aria-label="On this page"><p>On this page</p><ul>' + "".join(items) + "</ul></nav>"


def render(page: Page, pages: list[Page], layout: str) -> str:
    body = page.body
    # Anchor links on wiki headings
    body = HEADING_RE.sub(lambda m: f'<h{m.group(1)} id="{m.group(2)}"><a class="anchor" href="#{m.group(2)}" aria-hidden="true">#</a>{m.group(3)}</h{m.group(1)}>', body)
    if page.meta.get("layout") == "wiki":
        edit = f"https://github.com/ZeroOne-OS/website/edit/main/src/pages/{page.src.relative_to(PAGES).as_posix()}"
        body = (
            '<div class="wiki">'
            f'<aside class="side" aria-label="Wiki"><div class="side-inner">{wiki_sidebar(pages, page)}</div></aside>'
            f'<article class="doc">{body}{wiki_pager(pages, page)}'
            f'<p class="edit"><a href="{edit}">Edit this page on GitHub</a></p></article>'
            f'<div class="toc-col">{toc(page)}</div>'
            "</div>"
        )
    nav = page.meta.get("nav", "")
    full_title = page.title if page.url == "/" else f"{page.title} · ZeroOne OS"
    out = (layout
           .replace("{{title}}", html.escape(full_title))
           .replace("{{description}}", html.escape(page.meta.get("description", "")))
           .replace("{{canonical}}", SITE_URL + (page.url if page.url != "/404.html" else "/"))
           .replace("{{body_class}}", page.meta.get("layout", "page"))
           .replace("{{content}}", body))
    for key in ("home", "download", "wiki", "about"):
        out = out.replace(f"{{{{nav_{key}}}}}", ' aria-current="page"' if nav == key else "")
    return relink(out, rel_prefix(page))


def build() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    layout = (SRC / "layout.html").read_text(encoding="utf-8")
    pages = [parse(p) for p in sorted(PAGES.rglob("*.html"))]
    for page in pages:
        page.out.parent.mkdir(parents=True, exist_ok=True)
        page.out.write_text(render(page, pages, layout), encoding="utf-8")
    shutil.copytree(SRC / "assets", OUT / "assets")
    (OUT / ".nojekyll").write_text("")
    urls = [p.url for p in pages if p.url != "/404.html"]
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE_URL}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")
    print(f"built {len(pages)} pages into {OUT.relative_to(ROOT)}/")


def serve(port: int) -> None:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as srv:
        print(f"serving http://localhost:{port}/  (Ctrl+C to stop)")
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--serve", action="store_true", help="serve _site/ after building")
    ap.add_argument("--port", type=int, default=8000)
    args = ap.parse_args()
    build()
    if args.serve:
        serve(args.port)
    sys.exit(0)
