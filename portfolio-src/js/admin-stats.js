/* Tableau de bord d'audience. */
window.MLT_statsTab = async (period = "7") => {
  const tools = $("tools"), list = $("list");
  tools.textContent = list.textContent = "";
  const day = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const back = (n) => { const x = day(Date.now()); x.setDate(x.getDate() - n); return x; };
  let from = period === "year" ? new Date(new Date().getFullYear(), 0, 1) : back(Number(period) - 1), to = new Date(Date.now() + 60000);
  if (Array.isArray(period)) { from = day(period[0] + "T00:00"); to = day(period[1] + "T00:00"); to.setDate(to.getDate() + 1); }
  [["1", "Aujourd’hui"], ["7", "7 jours"], ["30", "30 jours"], ["90", "90 jours"], ["year", "Cette année"]].forEach(([v, l]) =>
    button(l, tools, () => MLT_statsTab(v), "chip").setAttribute("aria-pressed", v === period));
  const custom = el("details", "", tools);
  el("summary", "Période personnalisée", custom);
  const inputs = ["Du", "Au"].map((l) => { const i = el("input", "", el("label", l, custom)); i.type = "date"; return i; });
  button("Afficher", custom, () => inputs[0].value && inputs[1].value && MLT_statsTab(inputs.map((i) => i.value)), "main");
  const { data: s, error } = await sb.rpc("stats", { d_from: from.toISOString(), d_to: to.toISOString() });
  if (error) return say(error.message);
  if (table !== "stats") return;
  list.textContent = "";
  const cards = el("div", "", list, "stats");
  [["vues", "Vues"], ["visiteurs", "Visiteurs uniques"], ["sessions", "Sessions"], ["recurrents", "Visiteurs revenus"]].forEach(([k, l]) => {
    const box = el("div", "", cards, "stat"); el("b", s[k], box); box.append(l);
  });
  if (!s.visiteurs) return el("p", "Aucune visite enregistrée sur cette période.", list);
  el("h2", "Vues par jour", list);
  const chart = el("div", "", list, "chart"), max = Math.max(1, ...s.jours.map((j) => j[1]));
  const info = el("small", "Touchez une barre pour voir le détail.", list);
  const seen = new Map(s.jours), series = [];
  for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    series.push([key, seen.get(key) || 0]);
  }
  series.forEach(([d, n]) => {
    const text = `${new Date(d).toLocaleDateString("fr-FR")} : ${n} vue(s)`;
    const b = button("", chart, () => (info.textContent = text));
    b.style.height = `${(n / max) * 100}%`;
    if (!n) b.style.opacity = 0.25; b.title = text; b.setAttribute("aria-label", text);
  });
  [["pages", "Pages les plus vues"], ["actions", "Clics"], ["sources", "Sources de trafic"], ["appareils", "Appareils"], ["navigateurs", "Navigateurs"]].forEach(([k, title]) => {
    el("h2", title, list);
    if (!s[k].length) return el("p", "Rien sur cette période.", list);
    const top = Math.max(...s[k].map((r) => r[1]));
    s[k].forEach(([name, n]) => {
      const row = el("div", "", list, "bar"); el("span", name, row); el("b", n, row);
      row.style.setProperty("--w", `${(n / top) * 100}%`);
    });
  });
};
