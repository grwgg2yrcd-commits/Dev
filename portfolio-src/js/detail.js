/* Contenu d'un projet : page publique (projet.html) et aperçu de l'administration. */
(() => {
  const el = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
window.MLT_renderProject = (p, art) => {
  if (p.image_url) { const c = el("img", "pd__cover", art); c.src = p.image_url; c.alt = `Couverture de ${p.title}`; }
  if (p.category) el("p", "pd__cat", art, p.category);
  el("h2", "", art, p.title);
  if (p.description) el("p", "pd__lead", art, p.description);
  if (/^https:\/\//i.test(p.url || "")) {
    const a = el("a", "pd__visit", art, "Visiter le site");
    a.href = p.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>');
  }
  const shot = (src, alt) => { const i = el("img", "pd__shot", art); i.src = src; i.alt = alt; i.loading = "lazy"; };
  [["context", "Le besoin"], ["objectives", "Objectifs"], ["achievements", "Réalisations"], ["features", "Fonctionnalités"], ["tech", "Technologies"]].forEach(([key, label]) => {
    const lines = String(p[key] || "").split(key === "tech" ? /[,\n]/ : /\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const sec = el("section", "", art);
    el("h3", "", sec, label);
    const box = el(lines.length > 1 ? "ul" : "div", "", sec);
    lines.forEach((l) => el(lines.length > 1 ? "li" : "p", "", box, l));
  });
  [p.mobile_url, ...(p.gallery || [])].filter(Boolean).forEach((src, i) => shot(src, `${p.title}, capture ${i + 1}`));

};
window.MLT_openProject = (p) => {
  const dlg = el("dialog", "pd", document.body);
  const back = el("button", "pd__back", dlg, "← Fermer l’aperçu");
  back.type = "button";
  back.onclick = () => dlg.close();
  dlg.onclose = () => dlg.remove();
  window.MLT_renderProject(p, el("article", "", dlg));
  dlg.showModal();
};
})();
