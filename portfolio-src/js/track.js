/* Mesure d'audience anonyme : ni nom, ni e-mail, ni adresse IP enregistrés par ce script. */
(() => {
  const c = window.MLT_CONFIG, ua = navigator.userAgent;
  if (navigator.webdriver || /bot|crawl|spider|preview|lighthouse/i.test(ua) || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  if (["localhost", "127.0.0.1"].includes(location.hostname) && !window.MLT_TRACK_LOCAL) return;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  if (read("mlt-admin")) return; // tes propres visites ne comptent pas
  let visitor = read("mlt-v");
  if (!visitor) write("mlt-v", (visitor = crypto.randomUUID()));
  const session = () => {
    const s = read("mlt-s"), now = Date.now();
    const id = s && now - s.at < 30 * 60000 ? s.id : crypto.randomUUID();
    write("mlt-s", { id, at: now });
    return id;
  };
  const device = /iPad|Tablet/i.test(ua) ? "Tablette" : /Mobi|Android|iPhone/i.test(ua) ? "Téléphone" : "Ordinateur";
  const browser = [["Edg/", "Edge"], ["OPR/", "Opera"], ["SamsungBrowser", "Samsung"], ["Firefox", "Firefox"], ["Chrome", "Chrome"], ["Safari", "Safari"]].find(([k]) => ua.includes(k))?.[1] || "Autre";
  let source = null;
  try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) source = h; } catch (_) {}
  const send = (type, label) => fetch(`${c.supabaseUrl}/rest/v1/events`, {
    method: "POST", keepalive: true,
    headers: { apikey: c.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ visitor, session: session(), type, label: (label || "").slice(0, 100) || null, path: (location.pathname + location.search).slice(0, 200), source, device, browser }),
  }).catch(() => {});
  setTimeout(() => send("vue", document.title), 1500);
  addEventListener("click", (e) => {
    const t = e.target.closest?.("a, button");
    if (!t) return;
    const href = t.getAttribute("href") || "";
    const type = href.startsWith("tel:") ? "appel" : href.startsWith("mailto:") ? "email" : /wa\.me|whatsapp/.test(href) ? "whatsapp"
      : /github|linkedin|instagram|facebook|tiktok/.test(href) ? "social" : t.matches(".pd__visit") ? "site" : "clic";
    const label = t.matches(".pd__visit") ? document.title : t.getAttribute("aria-label") || (t.querySelector(".btn__label > span") || t).textContent.trim().replace(/\s+/g, " ");
    if (label) send(type, label);
  }, true);
})();
