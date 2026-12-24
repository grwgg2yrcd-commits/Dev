/* ==========================================================
   MODULE 7 — OUVERT AUX MISSIONS FREELANCE
   - textes et réseaux lus dans MLT_DATA (open, socials)
   - pastille qui glisse sous le lien survolé ou ciblé au clavier
   ========================================================== */
(() => {
  const section = document.querySelector("[data-open]");
  const listEl = document.querySelector("[data-open-list]");
  if (!section || !listEl) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const copy = (window.MLT_DATA && window.MLT_DATA.open) || {};
  const socials = (window.MLT_SOCIALS && window.MLT_SOCIALS.list) || [];
  const safeUrl = (window.MLT_SOCIALS && window.MLT_SOCIALS.safeUrl) || ((u) => u);

  /* ---------- Textes ---------- */
  const set = (key, value) => {
    const node = section.querySelector(`[data-open="${key}"]`);
    if (node && value) node.textContent = value;
  };
  set("titleTop", copy.titleTop);
  set("titleBottom", copy.titleBottom);
  set("lead", copy.lead);

  if (!socials.length) {
    listEl.closest(".open__nav").hidden = true;
  }

  /* ---------- Pastille ---------- */
  const pill = document.createElement("li");
  pill.className = "open__pill";
  pill.setAttribute("aria-hidden", "true");
  const badge = document.createElement("span");
  badge.className = "open__badge";
  const arrow = document.createElementNS(NS, "svg");
  arrow.setAttribute("viewBox", "0 0 24 24");
  arrow.setAttribute("aria-hidden", "true");
  const ap = document.createElementNS(NS, "path");
  ap.setAttribute("d", "M7 17L17 7M9 7h8v8");
  arrow.appendChild(ap);
  badge.appendChild(arrow);
  pill.appendChild(badge);
  listEl.appendChild(pill);

  /* ---------- Lignes ---------- */
  const rows = socials.map((s, i) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "open__row";
    a.href = safeUrl(s.url);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.setProperty("--n", String(i));
    const ico = window.MLT_ICONS.icon(s.icon, "ico");
    const label = document.createElement("span");
    label.textContent = s.label;
    a.appendChild(ico);
    a.appendChild(label);

    // flèche visible sur écrans tactiles
    const ta = document.createElementNS(NS, "svg");
    ta.setAttribute("viewBox", "0 0 24 24");
    ta.setAttribute("class", "open__arrow");
    ta.setAttribute("aria-hidden", "true");
    const tp = document.createElementNS(NS, "path");
    tp.setAttribute("d", "M7 17L17 7M9 7h8v8");
    ta.appendChild(tp);
    a.appendChild(ta);

    li.appendChild(a);
    listEl.insertBefore(li, pill);
    return a;
  });

  /* ---------- Déplacement de la pastille ---------- */
  let current = -1;
  let movingTimer = null;

  function moveTo(index, instant) {
    const row = rows[index];
    if (!row) return;
    const top = row.parentElement.offsetTop;
    if (instant) pill.classList.add("no-anim");
    pill.style.setProperty("--pill-y", `${top}px`);
    pill.style.setProperty("--row-h", `${row.offsetHeight}px`);
    if (instant) {
      void pill.offsetHeight;
      pill.classList.remove("no-anim");
    } else if (current !== -1 && index !== current) {
      pill.classList.add("is-moving");
      clearTimeout(movingTimer);
      movingTimer = setTimeout(() => pill.classList.remove("is-moving"), 300);
    }
    rows.forEach((r, i) => r.classList.toggle("is-current", i === index));
    pill.classList.add("is-on");
    listEl.classList.add("is-hover");
    current = index;
  }

  rows.forEach((row, i) => {
    row.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      moveTo(i, current === -1);
    });
    row.addEventListener("focus", () => moveTo(i, current === -1));
  });
  listEl.addEventListener("pointerleave", () => {
    listEl.classList.remove("is-hover");
  });
  window.addEventListener("resize", () => { if (current !== -1) moveTo(current, true); });

  /* ---------- Entrée ---------- */
  function intro() {
    section.classList.add("is-in");
    setTimeout(() => section.classList.add("is-ready"), 2200);
  }
  if (!("IntersectionObserver" in window) || reduceMotion) {
    section.classList.add("is-in", "is-ready");
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          requestAnimationFrame(() => requestAnimationFrame(intro));
        }
      });
    }, { threshold: 0.3 });
    io.observe(section);
  }
})();
