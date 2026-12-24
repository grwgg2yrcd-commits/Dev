/* ==========================================================
   MODULE 2 — MENU
   - le bouton suit la page puis se fixe en haut à droite
   - ouverture / fermeture, clavier, clic à l'extérieur
   - pastille qui glisse sous le lien survolé
   ========================================================== */
(() => {
  const menu = document.querySelector("[data-menu]");
  if (!menu) return;

  const toggle = menu.querySelector(".menu-toggle");
  const panel = menu.querySelector(".menu__panel");
  const pill = menu.querySelector(".menu__pill");
  const links = [...menu.querySelectorAll(".menu__link")];
  const anchor = document.querySelector("[data-menu-anchor]");

  const STICKY_TOP = 26;
  const stickyRight = () => (window.innerWidth <= 860 ? 16 : 28);

  let heroTop = STICKY_TOP;
  let heroRight = stickyRight();
  let isOpen = false;
  let current = 0;
  let movingTimer = null;
  let ticking = false;

  /* ---------- Position du bouton ---------- */
  function measure() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    heroTop = r.top + window.scrollY;
    heroRight = document.documentElement.clientWidth - r.right;
  }

  function place() {
    ticking = false;
    const y = Math.max(STICKY_TOP, heroTop - window.scrollY);
    const travel = Math.max(1, heroTop - STICKY_TOP);
    const t = Math.min(1, window.scrollY / travel);
    const right = heroRight + (stickyRight() - heroRight) * t;
    menu.style.transform = `translate3d(${-right}px, ${y}px, 0)`;
    menu.classList.toggle("has-bg", window.scrollY > 24 || isOpen);
  }

  function requestPlace() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(place);
    }
  }

  /* ---------- Pastille ---------- */
  function movePill(index, instant) {
    const link = links[index];
    if (!link) return;
    if (instant) pill.classList.add("no-anim");
    pill.style.setProperty("--pill-y", `${link.offsetTop}px`);
    pill.style.height = `${link.offsetHeight}px`;
    if (instant) {
      void pill.offsetHeight;
      pill.classList.remove("no-anim");
    } else if (index !== current) {
      pill.classList.add("is-moving");
      clearTimeout(movingTimer);
      movingTimer = setTimeout(() => pill.classList.remove("is-moving"), 300);
    }
    current = index;
  }

  links.forEach((link, i) => {
    link.addEventListener("pointerenter", () => movePill(i));
    link.addEventListener("focus", () => movePill(i));
  });

  /* ---------- Ouverture / fermeture ---------- */
  function setOpen(value) {
    if (value === isOpen) return;
    isOpen = value;
    menu.classList.toggle("is-open", value);
    toggle.setAttribute("aria-expanded", String(value));
    toggle.setAttribute("aria-label", value ? "Fermer le menu" : "Ouvrir le menu");
    panel.inert = !value;
    place();
    if (value) {
      movePill(0, true);
      current = 0;
    } else {
      // après la fermeture, la pastille revient sur le premier lien
      setTimeout(() => {
        if (!isOpen) {
          movePill(0, true);
          current = 0;
        }
      }, 700);
    }
  }

  toggle.addEventListener("click", () => setOpen(!isOpen));

  document.addEventListener("pointerdown", (e) => {
    if (isOpen && !menu.contains(e.target)) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      setOpen(false);
      toggle.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      const i = (current + dir + links.length) % links.length;
      links[i].focus();
    }
  });

  /* ---------- Clic sur un lien : fermer + aller à la section ---------- */
  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.getElementById(link.dataset.target);
      setOpen(false);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${link.dataset.target}`);
      } else {
        // la section n'existe pas encore (modules suivants)
        e.preventDefault();
      }
    });
  });

  /* ---------- Écouteurs ---------- */
  window.addEventListener("scroll", requestPlace, { passive: true });
  window.addEventListener("resize", () => {
    measure();
    place();
    if (isOpen) movePill(current, true);
  });
  window.addEventListener("load", () => {
    measure();
    place();
  });

  measure();
  place();
})();
