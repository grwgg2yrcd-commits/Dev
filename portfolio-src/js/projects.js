/* Réalisations en mise en page éditoriale : grandes images, texte court, une page par projet. */
(() => {
  const section = document.querySelector("[data-projects]");
  const host = section.querySelector("[data-cases]");
  const items = window.MLT_DATA.projects || [];
  const el = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
  host.className = "works";
  if (!items.length) el("p", "", host, "Mes réalisations seront bientôt présentées ici.");
  const works = items.map((p) => {
    const a = el("a", "work", host);
    a.href = `projet.html?id=${encodeURIComponent(p.id)}`;
    const frame = el("span", "work__frame", a);
    const img = el("img", "", frame);
    img.src = p.image; img.alt = `Aperçu de ${p.title}`; img.loading = "lazy";
    const text = el("span", "work__text", a);
    el("strong", "", text, p.title);
    if (p.category) el("em", "", text, p.category);
    if (p.description) el("span", "work__desc", text, p.description);
    el("span", "work__more", text, "Voir le projet");
    return a;
  });
  const reveal = (n) => n.classList.add("is-in");
  if (!("IntersectionObserver" in window)) return [section, ...works].forEach(reveal);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  [section.querySelector(".sec-title"), ...works].forEach((n) => io.observe(n));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { reveal(section); o.disconnect(); } }).observe(section);
})();
