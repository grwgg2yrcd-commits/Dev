/* Applique le contenu enregistré dans l'administration, puis lance le site. */
(async () => {
  const c = window.MLT_CONFIG;
  try {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/site_content?select=data&id=eq.1`, { headers: { apikey: c.supabaseAnonKey }, signal: AbortSignal.timeout(4000) });
    const saved = r.ok ? (await r.json())[0]?.data : null;
    if (saved) {
      Object.assign(window.MLT_DATA, saved.data);
      Object.entries(saved.texts || {}).forEach(([k, v]) => document.querySelectorAll(`[data-edit="${k}"]`).forEach((n) => (n.textContent = v)));
      Object.entries(saved.images || {}).forEach(([k, v]) => document.querySelectorAll(`[data-img="${k}"]`).forEach((n) => (n.src = v)));
    }
  } catch (e) { console.warn("Contenu par défaut", e); }
  const d = window.MLT_DATA;
  (d.socials || []).forEach((s) => /^https:\/\/(www\.)?(wa\.me|github|linkedin|instagram)(\.com)?\/?$/.test(s.url) && (s.visible = false));
  if (d.contact && /exemple\./.test(d.contact.email || "")) d.contact.email = "";
  if (!d.contact?.email) document.querySelectorAll('a[href*="exemple."]').forEach((a) => a.remove());
  const phone = String(d.contact?.phone || "").replace(/[^+\d]/g, "");
  if (phone) {
    const a = document.createElement("a");
    a.className = "tel"; a.href = `tel:${phone}`; a.setAttribute("aria-label", "M’appeler");
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>';
    document.body.appendChild(a);
  }
  window.__mltContent = true;
  document.dispatchEvent(new Event("mlt:content"));
  const files = ["icons", "socials", "hero", "menu", "expertise", "experience", "detail", "remote", "open", "contact", "smooth", "motion", "progress", "cursor"];
  files.forEach((name, i) => {
    const s = document.createElement("script");
    s.src = `js/${name}.js`;
    s.async = false;
    if (i === files.length - 1) s.onload = () => document.readyState === "complete" && dispatchEvent(new Event("load"));
    document.body.appendChild(s);
  });
})();
