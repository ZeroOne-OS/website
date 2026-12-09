// ZeroOne OS website: menu, copy buttons, table of contents highlight, latest build.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add("js");

  // Header border once the page scrolls
  const top = $(".top");
  const onScroll = () => top && top.classList.toggle("scrolled", scrollY > 4);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const btn = $(".menu-btn"), nav = $("#nav");
  btn && btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });

  // Wiki sidebar on small screens
  const side = $(".side");
  if (side) {
    const b = document.createElement("button");
    b.className = "wiki-menu";
    b.setAttribute("aria-expanded", "false");
    const cur = $(".side a[aria-current]");
    b.innerHTML = `<span>${cur ? cur.textContent : "Wiki"}</span><span aria-hidden="true">Menu</span>`;
    b.addEventListener("click", () => b.setAttribute("aria-expanded", side.classList.toggle("open")));
    side.prepend(b);
  }

  // Copy buttons on code blocks (lines starting with "$ " copy without the prompt)
  const copyText = async (text, el) => {
    try {
      await navigator.clipboard.writeText(text);
      const old = el.textContent;
      el.textContent = "Copied";
      el.classList.add("done");
      setTimeout(() => { el.textContent = old; el.classList.remove("done"); }, 1400);
    } catch { /* clipboard blocked: leave the text selectable */ }
  };
  $$(".code").forEach(box => {
    const pre = $("pre", box);
    const b = document.createElement("button");
    b.className = "cbtn";
    b.type = "button";
    b.textContent = "Copy";
    b.addEventListener("click", () => {
      // Copy commands only: "$ " lines, plus the lines that continue them (after a trailing "\"
      // or indented, like the body of a for loop). Output lines are left out.
      const lines = pre.innerText.split("\n");
      const cmds = [];
      let inCmd = false, heredoc = null;
      for (const l of lines) {
        if (heredoc) { cmds.push(l); if (l.trim() === heredoc) heredoc = null; continue; }
        if (l.startsWith("$ ")) {
          cmds.push(l.slice(2)); inCmd = true;
          heredoc = (l.match(/<<-?\s*'?"?(\w+)/) || [])[1] || null;
        }
        else if (inCmd && l.trim() && (/^\s/.test(l) || cmds[cmds.length - 1].endsWith("\\"))) cmds.push(l);
        else inCmd = false;
      }
      copyText((cmds.length ? cmds : lines).join("\n").trim(), b);
    });
    box.appendChild(b);
  });
  $$("[data-copy]").forEach(b => b.addEventListener("click", () => copyText(b.dataset.copy, b)));

  // Highlight the current section in "On this page"
  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map(tocLinks.map(a => [decodeURIComponent(a.hash.slice(1)), a]));
    const seen = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
      const first = [...map.keys()].find(id => seen.has(id));
      if (first) tocLinks.forEach(a => a.classList.toggle("active", a === map.get(first)));
    }, { rootMargin: "-80px 0px -65% 0px" });
    map.forEach((_, id) => { const h = document.getElementById(id); h && io.observe(h); });
  }

  // Reveal on scroll
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(el => io.observe(el));
  } else {
    $$(".rv").forEach(el => el.classList.add("in"));
  }

  // Latest build, read from the same OTA file the Updater app reads
  const slots = $$("[data-latest]");
  if (slots.length) {
    const device = slots[0].closest("[data-device]")?.dataset.device || "onyx";
    const url = `https://raw.githubusercontent.com/ZeroOne-OS/OTA/zero-17/${device}.json`;
    fetch(url, { cache: "no-cache" })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => {
        const b = (j.response || []).sort((x, y) => y.datetime - x.datetime)[0];
        if (!b) return;
        const date = new Date(b.datetime * 1000);
        const fmt = {
          date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
          tag: b.filename.match(/-(\d{8})-/)?.[1] || "",
          filename: b.filename,
          size: (b.size / 1024 ** 3).toFixed(2) + " GB",
          sha: b.id,
          type: b.romtype,
          version: "Android " + b.version,
        };
        slots.forEach(el => {
          const k = el.dataset.latest;
          if (k === "url") el.href = b.url;
          else if (k === "folder") el.href = b.url.replace(/[^/]+\/download$/, "");
          else if (k === "sha-copy") el.dataset.copy = b.id;
          else if (fmt[k] !== undefined) el.textContent = fmt[k];
        });
      })
      .catch(() => { /* keep the static values written into the page */ });
  }
})();
