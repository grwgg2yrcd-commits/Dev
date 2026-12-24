/* ==========================================================
   DÉFILEMENT FLUIDE (souris / pavé tactile d'ordinateur)
   Glissement progressif de la molette, sans casser les ancres,
   le clavier, la barre de défilement ni les zones défilantes.
   Désactivé : mouvement réduit, écrans tactiles.
   ========================================================== */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const html = document.documentElement;
  html.classList.add("has-smooth");

  let target = window.scrollY;
  let current = target;
  let raf = 0;
  const EASE = 0.1;
  const maxScroll = () => Math.max(0, html.scrollHeight - window.innerHeight);
  const clamp = (v) => Math.min(Math.max(v, 0), maxScroll());

  function scrollableAncestor(node) {
    while (node && node !== document.body && node !== html) {
      if (node.nodeType === 1) {
        const oy = getComputedStyle(node).overflowY;
        if ((oy === "auto" || oy === "scroll") && node.scrollHeight > node.clientHeight + 1) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function onWheel(e) {
    if (e.ctrlKey || e.defaultPrevented || html.classList.contains("is-loading")) return;
    if (scrollableAncestor(e.target)) return;
    e.preventDefault();
    if (!raf) { current = window.scrollY; target = current; }
    const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight : 1;
    target = clamp(target + e.deltaY * unit);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    const diff = target - current;
    if (Math.abs(diff) < 0.5) {
      current = target;
      window.scrollTo(0, current);
      raf = 0;
      return;
    }
    current += diff * EASE;
    window.scrollTo(0, current);
    raf = requestAnimationFrame(tick);
  }

  // défilement venu d'ailleurs (clavier, ancre, barre latérale) : on se resynchronise
  window.addEventListener("scroll", () => {
    if (!raf) { current = target = window.scrollY; return; }
    if (Math.abs(window.scrollY - current) > 4) {
      cancelAnimationFrame(raf);
      raf = 0;
      current = target = window.scrollY;
    }
  }, { passive: true });

  window.addEventListener("resize", () => { target = clamp(target); });
  window.addEventListener("wheel", onWheel, { passive: false });
})();
