/* Charge projets et témoignages depuis Supabase, puis lance les deux sections. */
(async () => {
  const c = window.MLT_CONFIG, d = window.MLT_DATA;
  const get = async (q) => {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/${q}`, { headers: { apikey: c.supabaseAnonKey }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  try {
    const rows = await get("projects?select=*&order=featured.desc,position.asc");
    d.projects = rows.map((p) => ({ ...p, image: p.image_url, mobile: p.mobile_url, alt: p.title }));
  } catch (e) { console.warn("Projets indisponibles", e); }
  try {
    const rows = await get("testimonials?select=*&published=is.true&order=created_at.desc&limit=5");
    d.testimonials = rows;
    d.ratings = await get("testimonials?select=rating&published=is.true&rating=not.is.null");
  } catch (e) { console.warn("Témoignages indisponibles", e); }
  ["projects", "testimonials"].forEach((n) => { const s = document.createElement("script"); s.src = `js/${n}.js`; document.body.appendChild(s); });
})();
