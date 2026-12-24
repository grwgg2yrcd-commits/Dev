(async () => {
  const c = window.MLT_CONFIG, art = document.getElementById("projet");
  document.querySelector(".pd__back").onclick = (e) => {
    if (document.referrer.startsWith(location.origin) && history.length > 1) { e.preventDefault(); history.back(); }
  };
  const id = new URLSearchParams(location.search).get("id");
  try {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/projects?select=*&id=eq.${encodeURIComponent(id)}`, { headers: { apikey: c.supabaseAnonKey } });
    const p = r.ok && (await r.json())[0];
    art.textContent = p ? "" : "Ce projet n’est pas disponible.";
    if (!p) return;
    document.title = `${p.title}, Mohamed Lamine Touré`;
    window.MLT_renderProject(p, art);
  } catch (_) { art.textContent = "Impossible de charger le projet. Vérifiez votre connexion."; }
})();
