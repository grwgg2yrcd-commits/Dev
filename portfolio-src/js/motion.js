/* ==========================================================
   MOTION DESIGN
   1. titres animés lettre par lettre
   2. parallaxe douce (photos, formes de fond)
   3. aimants sur boutons et icônes
   4. bandeau défilant qui réagit à la vitesse de défilement
   ========================================================== */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------- 1. Titres lettre par lettre ---------- */
  function splitTitles() {
    const targets = document.querySelectorAll(
      ".hero__title .t-text, .sec-title .t-text, .open__title .t-text, .talk__title .t-text"
    );
    targets.forEach((node) => {
      if (node.classList.contains("is-split")) return;
      const text = node.textContent;
      if (!text.trim()) return;

      // lecteurs d'écran : le titre garde son texte entier
      const heading = node.closest("h1, h2");
      if (heading && !heading.querySelector(".sr-only") && !heading.hasAttribute("aria-label")) {
        heading.setAttribute("aria-label", heading.textContent.replace(/\s+/g, " ").trim());
      }
      node.setAttribute("aria-hidden", "true");

      const line = node.closest(".t-line");
      const lines = line && line.parentElement ? [...line.parentElement.querySelectorAll(":scope > .t-line")] : [];
      const idx = Math.max(0, lines.indexOf(line));
      const base = (node.closest(".hero__title") ? 0.1 : 0) + idx * 0.16;
      node.style.setProperty("--base", `${base}s`);

      node.textContent = "";
      let i = 0;
      text.split(" ").forEach((word, w, arr) => {
        const wrap = document.createElement("span");
        wrap.className = "w";
        [...word].forEach((ch) => {
          const c = document.createElement("span");
          c.className = "ch";
          c.style.setProperty("--c", String(i++));
          c.textContent = ch;
          wrap.appendChild(c);
        });
        node.appendChild(wrap);
        if (w < arr.length - 1) node.appendChild(document.createTextNode(" "));
      });
      node.classList.add("is-split");
    });
  }
  if (!reduce) splitTitles();

  /* ---------- 1b. Paragraphes : lignes qui montent l'une après l'autre ---------- */
  const LEADS = [
    [".hero__lead", 0.95],
    [".sec-lead", 0.45],
    [".exp-lead", 0.45],
    [".open__lead", 0.45],
    [".talk__lead", 0.6],
  ];
  function splitLines(el, delay) {
    const orig = el.dataset.orig || el.textContent.replace(/\s+/g, " ").trim();
    if (!orig) return;
    el.dataset.orig = orig;
    if (!el.getClientRects().length) return; // masqué : on découpera plus tard
    el.classList.remove("is-lines", "lines-ready");
    el.textContent = "";
    const words = orig.split(" ");
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      return s;
    });
    const lines = [];
    let top = null;
    spans.forEach((s, i) => {
      const t = s.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(words[i]);
    });
    el.textContent = "";
    lines.forEach((ws, i) => {
      const ln = document.createElement("span");
      ln.className = "ln";
      const inner = document.createElement("span");
      inner.className = "ln__in";
      inner.style.setProperty("--i", String(i));
      inner.textContent = ws.join(" ");
      ln.appendChild(inner);
      el.appendChild(ln);
    });
    el.style.setProperty("--ld", `${delay}s`);
    el.classList.add("is-lines");
    // déjà affiché (redimensionnement) : pas de nouvelle animation
    if (el.closest(".is-in")) el.classList.add("lines-ready");
  }
  function splitAllLines() {
    LEADS.forEach(([sel, delay]) => document.querySelectorAll(sel).forEach((el) => splitLines(el, delay)));
  }
  if (!reduce) {
    const run = () => splitAllLines();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
    let lastW = window.innerWidth;
    let t = 0;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t);
      t = setTimeout(run, 250);
    });
  }

  /* ---------- 2. Parallaxe ---------- */
  const PAR = [
    [".hero__sq--a", 0.2],
    [".hero__sq--b", 0.13],
    [".hero__stroke", -0.07],
    [".exp-photo", 0.07],
    [".talk__stroke", 0.09],
    [".sec-title .t-line--1", -0.05, "x"],
    [".sec-title .t-line--2", 0.05, "x"],
    [".open__title .t-line:nth-child(1)", -0.045, "x"],
    [".open__title .t-line:nth-child(2)", 0.045, "x"],
  ];
  const items = [];
  function measure() {
    items.length = 0;
    PAR.forEach(([sel, speed, axis]) => {
      document.querySelectorAll(sel).forEach((el) => {
        const prop = axis === "x" ? "--px" : "--py";
        el.style.setProperty(prop, "0px");
        const r = el.getBoundingClientRect();
        items.push({ el, speed, prop, center: r.top + window.scrollY + r.height / 2, h: r.height });
      });
    });
  }
  let dirty = true;
  function updateParallax() {
    const vh = window.innerHeight;
    const y = window.scrollY;
    items.forEach((it) => {
      const delta = y + vh / 2 - it.center;
      if (Math.abs(delta) > vh * 1.6 + it.h) return; // hors champ : on n'y touche pas
      it.el.style.setProperty(it.prop, `${(delta * it.speed).toFixed(1)}px`);
    });
  }

  /* ---------- 4. Bandeau des langages (pause au survol) ---------- */
  const langs = (window.MLT_DATA && window.MLT_DATA.marquee) || [];
  const rows = [...document.querySelectorAll("[data-marquee]")].map((row) => {
    const track = row.querySelector(".marquee__track");
    const dir = Number(row.dataset.marquee) || -1;
    if (!langs.length) { row.closest(".marquee").hidden = true; return null; }
    const build = () => {
      const group = document.createDocumentFragment();
      const icons = window.MLT_TECH_ICONS || {};
      langs.forEach((l) => {
        const d = icons[l.icon];
        const custom = /^https:/.test(l.icon);
        if (!d && !custom) return;
        const item = document.createElement("div");
        item.className = "lang";
        item.title = l.name;
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("class", "lang__ico");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
        item.appendChild(svg);
        if (custom) {
          const img = document.createElement("img");
          img.src = l.icon; img.alt = ""; img.className = "lang__ico";
          svg.replaceWith(img);
        }
        group.appendChild(item);
      });
      return group;
    };
    track.appendChild(build());
    let guard = 0;
    while (track.scrollWidth < window.innerWidth * 1.3 && guard++ < 6) track.appendChild(build());
    track.innerHTML += track.innerHTML; // deux moitiés identiques : la boucle est invisible
    [...track.querySelectorAll(".lang__ico")].forEach((ico, k) => ico.style.setProperty("--k", String(Math.min(k, 24))));
    const state = { row, track, dir, x: 0, half: track.scrollWidth / 2, speed: 1, hovered: false };
    if (dir > 0) state.x = -state.half;
    row.addEventListener("pointerenter", () => { state.hovered = true; });
    row.addEventListener("pointerleave", () => { state.hovered = false; });
    row.addEventListener("touchstart", () => { state.hovered = true; }, { passive: true });
    row.addEventListener("touchend", () => { setTimeout(() => { state.hovered = false; }, 1200); }, { passive: true });
    return state;
  }).filter(Boolean);

  let lastY = window.scrollY;
  let boost = 0;
  let last = performance.now();
  let marqueeVisible = true;
  const wrap = document.querySelector("[data-marquee-wrap]");
  if (wrap && "IntersectionObserver" in window) {
    new IntersectionObserver((e) => { marqueeVisible = e[0].isIntersecting; }, { rootMargin: "200px" }).observe(wrap);
    const reveal = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      reveal.disconnect();
      wrap.classList.add("is-in");
      setTimeout(() => wrap.classList.add("is-ready"), 2400);
    }, { threshold: 0.2 });
    if (reduce) wrap.classList.add("is-in", "is-ready"); else reveal.observe(wrap);
  } else if (wrap) wrap.classList.add("is-in", "is-ready");

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    const v = y - lastY;
    lastY = y;
    boost += (v * 0.35 - boost) * 0.1; // le défilement de la page accélère très légèrement

    if (dirty) { updateParallax(); dirty = false; }

    if (marqueeVisible && !reduce) {
      rows.forEach((r) => {
        r.speed += ((r.hovered ? 0 : 1) - r.speed) * 0.08; // ralentit en douceur jusqu'à l'arrêt
        if (r.hovered && r.speed < 0.004) r.speed = 0;
        r.half = r.track.scrollWidth / 2;
        r.x += (46 * r.dir + boost * r.dir) * r.speed * dt;
        if (r.x <= -r.half) r.x += r.half;
        if (r.x > 0) r.x -= r.half;
        r.track.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
      });
    }
    requestAnimationFrame(frame);
  }

  if (!reduce) {
    measure();
    window.addEventListener("scroll", () => { dirty = true; }, { passive: true });
    window.addEventListener("resize", () => { measure(); dirty = true; });
    window.addEventListener("load", () => { measure(); dirty = true; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
    // les mises en page changent après l'animation d'entrée : on re-mesure un peu plus tard
    setTimeout(() => { measure(); dirty = true; }, 3500);
    requestAnimationFrame(frame);
  }

  /* ---------- 3a. Remplissage des boutons depuis le pointeur ---------- */
  if (finePointer) {
    const setOrigin = (e) => {
      const b = e.target.closest && e.target.closest(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
      b.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
    };
    document.addEventListener("pointerover", setOrigin, { passive: true });
    document.addEventListener("pointerout", setOrigin, { passive: true });
  }

  /* ---------- 3. Aimants ---------- */
  if (finePointer && !reduce) {
    const SEL = ".btn, .parrow, .menu-toggle, .talk__logo, .talk__social a, .cthumb";
    let active = null;
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(SEL);
      if (active && active !== el) release(active);
      if (!el) { active = null; return; }
      active = el;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const k = el.classList.contains("cthumb") ? 0.04 : 0.28;
      const max = el.classList.contains("btn") ? 8 : 12;
      const x = Math.max(-max, Math.min(max, dx * k));
      const y = Math.max(-max, Math.min(max, dy * k));
      el.classList.remove("mag-off");
      el.classList.add("mag-on");
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    }, { passive: true });
    function release(el) {
      el.classList.remove("mag-on");
      el.classList.add("mag-off");
      el.style.translate = "0px 0px";
      setTimeout(() => el.classList.remove("mag-off"), 900);
    }
    document.addEventListener("pointerleave", () => { if (active) release(active); active = null; });
  }
})();
