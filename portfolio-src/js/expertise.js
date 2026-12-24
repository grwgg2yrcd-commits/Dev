/* Expertises : tout est visible, sans accordéon. Chaque domaine apparaît une fois au défilement. */
(() => {
  const section = document.querySelector("[data-expertise]");
  const host = document.querySelector("[data-xlist]");
  const data = window.MLT_DATA.expertises || [];
  if (!data.length) { section.hidden = true; return; }
  const el = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
  host.className = "xv";
  const rows = data.map((d) => {
    const row = el("article", "xv__row", host);
    el("span", "", el("h3", "", row), d.title);
    const body = el("div", "xv__body", row);
    el("p", "", body, d.summary);
    const list = el("ul", "", body);
    (d.services || []).forEach((s) => el("li", "", list, s));
    return row;
  });
  const actions = el("div", "xv__actions", host);
  el("a", "xv__cta", actions, "Demander une prestation").href = "#contact";
  el("a", "xv__link", actions, "Voir les réalisations").href = "#projets";

  if (!("IntersectionObserver" in window)) { [section, ...rows].forEach((n) => n.classList.add("is-in")); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  [section.querySelector(".sec-title"), ...rows].forEach((n) => io.observe(n));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { section.classList.add("is-in"); o.disconnect(); } }).observe(section);
})();
