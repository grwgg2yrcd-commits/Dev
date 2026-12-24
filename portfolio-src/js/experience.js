/* ==========================================================
   MODULE 5 — MON EXPÉRIENCE
   Tout est lu dans MLT_DATA.experience :
   titre, texte, nombre d'années, parcours, photo.
   Les textes sont insérés avec textContent (aucun HTML injecté).
   ========================================================== */
(() => {
  const section = document.querySelector("[data-experience]");
  if (!section) return;

  const data = (window.MLT_DATA && window.MLT_DATA.experience) || null;
  if (!data) {
    section.hidden = true;
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel) => section.querySelector(sel);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null && text !== "") n.textContent = text;
    return n;
  };

  /* ---------- Textes ---------- */
  const heading = $('[data-exp="heading"]');
  const intro = $('[data-exp="intro"]');
  if (heading && data.heading) heading.textContent = data.heading;
  if (intro) {
    if (data.intro) intro.textContent = data.intro;
    else intro.hidden = true;
  }

  /* ---------- Parcours ---------- */
  const rolesHost = $("[data-exp-roles]");
  const roles = Array.isArray(data.roles) ? data.roles : [];
  function initials(text) {
    return (text || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
  }
  if (rolesHost) {
    if (!roles.length) {
      rolesHost.hidden = true;
    } else {
      roles.forEach((r) => {
        const row = el("div", "exp-role");
        const logo = el("div", "exp-role__logo");
        if (r.logo) {
          const img = new Image();
          img.src = r.logo;
          img.alt = "";
          img.loading = "lazy";
          logo.appendChild(img);
        } else {
          logo.textContent = initials(r.organization || r.role);
          logo.setAttribute("aria-hidden", "true");
        }
        const text = el("div", "exp-role__text");
        text.appendChild(el("h3", "exp-role__title", r.role));
        const meta = [r.organization, r.place].filter(Boolean).join(" · ");
        const line = [meta, r.period].filter(Boolean).join(" — ");
        if (line) text.appendChild(el("p", "exp-role__meta", line));
        if (r.description) text.appendChild(el("p", "exp-role__desc", r.description));
        row.appendChild(logo);
        row.appendChild(text);
        rolesHost.appendChild(row);
      });
    }
  }

  /* ---------- Compteur ---------- */
  const counter = $("[data-exp-counter]");
  const num = $("[data-exp-num]");
  const plus = $("[data-exp-plus]");
  const label = $("[data-exp-label]");
  const years = Number(data.years);
  const hasYears = Number.isFinite(years) && years >= 0;
  if (counter) {
    if (!hasYears) {
      counter.hidden = true;
    } else {
      if (label) label.textContent = data.yearsLabel || "ans";
      if (plus) plus.hidden = data.yearsPlus === false;
      counter.setAttribute(
        "aria-label",
        `${years}${data.yearsPlus === false ? "" : "+"} ${data.yearsLabel || "ans"} d'expérience`
      );
      num.textContent = reduceMotion ? String(years) : "0";
    }
  }

  function countUp(duration) {
    if (!hasYears || reduceMotion) return;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      num.textContent = String(Math.round(years * ease(p)));
      if (p < 1) requestAnimationFrame(tick);
      else num.textContent = String(years);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Photo ---------- */
  const figure = $("[data-exp-photo]") || section.querySelector("[data-exp-photo]");
  if (figure) {
    if (!data.photo) {
      figure.hidden = true;
    } else {
      figure.hidden = false;
      const img = figure.querySelector("img");
      img.src = data.photo;
      img.alt = data.photoAlt || "";
      // la silhouette de peinture suit la forme de la photo fournie
      const ink = figure.querySelector(".photo__ink");
      const mask = `url("${data.photo}"), var(--rough)`;
      ink.style.webkitMaskImage = mask;
      ink.style.maskImage = mask;
      // proportions réelles de l'image
      img.addEventListener("load", () => {
        if (img.naturalWidth && img.naturalHeight) {
          figure.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
        }
      }, { once: true });
    }
  }

  /* ---------- Entrée de la section ---------- */
  function intro_() {
    section.classList.add("is-in");
    setTimeout(() => countUp(1900), 900);
  }

  if (!("IntersectionObserver" in window) || reduceMotion) {
    section.classList.add("is-in");
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          requestAnimationFrame(() => requestAnimationFrame(intro_));
        }
      });
    }, { threshold: 0.3 });
    io.observe(section);
  }
})();
