/* ==========================================================
   Anneau de survol : apparaît autour du pointeur sur les
   liens et boutons (ordinateur uniquement).
   ========================================================== */
(() => {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const ring = document.querySelector(".cursor-ring");
  if (!ring) return;

  let x = 0, y = 0, tx = 0, ty = 0, seen = false, running = false;

  function loop() {
    x += (tx - x) * 0.24;
    y += (ty - y) * 0.24;
    ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) {
      requestAnimationFrame(loop);
    } else {
      running = false;
    }
  }

  window.addEventListener("pointermove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (!seen) { x = tx; y = ty; seen = true; }
    const hit = e.target.closest && e.target.closest("a, button, [data-cursor]");
    ring.classList.toggle("is-on", !!hit);
    ring.classList.toggle("is-light", !!(e.target.closest && e.target.closest(".menu__panel, .menu-toggle")));
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });

  document.addEventListener("mouseleave", () => ring.classList.remove("is-on"));
  window.addEventListener("scroll", () => ring.classList.remove("is-on"), { passive: true });
})();
