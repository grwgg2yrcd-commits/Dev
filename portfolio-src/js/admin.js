const sb = supabase.createClient(MLT_CONFIG.supabaseUrl, MLT_CONFIG.supabaseAnonKey);
const $ = (id) => document.getElementById(id);
let timer;
const say = (t) => { $("status").textContent = t; clearTimeout(timer); timer = setTimeout(() => ($("status").textContent = ""), 6000); };
const el = (tag, text, parent, cls) => { const e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls; parent.appendChild(e); return e; };
const button = (text, parent, click, cls) => { const b = el("button", text, parent, cls); b.type = "button"; b.onclick = () => click(b); return b; };
const TABLES = {
  projects: ["Projets", "title", [["title","Nom du projet","text"],["category","Type (ex. Gestion d'école)","text"],["description","Présentation","area"],["context","Contexte et besoin","area"],["objectives","Objectifs (un par ligne)","area"],["achievements","Réalisations (une par ligne)","area"],["features","Fonctionnalités (une par ligne)","area"],["gallery","Captures complémentaires","files"],["image_url","Image principale","file"],["mobile_url","Image mobile","file"],["url","URL réelle du site (https://…)","url"],["tech","Technologies","text"],["featured","Mis en avant","checkbox"],["position","Ordre d'affichage","number"],["published","Publié","checkbox"]]],
  testimonials: ["Témoignages", "full_name", [["full_name","Nom du client","text"],["profession","Profession","text"],["service","Service","text"],["message","Témoignage","area"],["avatar_url","Avatar","file"],["testimonial_date","Date","date"],["rating","Note (1 à 5)","number"],["admin_reply","Ma réponse (vider pour la supprimer)","area"],["published","Publié","checkbox"]]],
  contact_messages: ["Messages", "name", []],
};
const VIEWS = [
  ["home", "Accueil", "Vue d’ensemble", "M3 11l9-8 9 8v10H3z"],
  ["projects", "Projets", "Projets", "M3 6h18v13H3zM3 10h18"],
  ["stats", "Stats", "Statistiques", "M4 20V10M10 20V4M16 20v-7M22 20H2"],
  ["contact_messages", "Messages", "Messages", "M3 5h18v14H3zM3 6l9 7 9-7"],
  ["testimonials", "Avis", "Témoignages", "M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z"],
  ["media", "Médias", "Médiathèque", "M3 4h18v16H3zM3 17l5-5 5 5 3-3 5 5"],
  ["profile", "Contact", "Mes coordonnées", "M5 4h4l2 5-2 1a11 11 0 005 5l1-2 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"],
  ["data", "Contenu", "Contenu du site", "M4 6h16M4 12h16M4 18h10"],
  ["texts", "Textes", "Textes et images", "M5 5h14M12 5v14"],
];
const FILTERS = {
  projects: [["Publiés", (r) => r.published], ["Brouillons", (r) => !r.published]],
  contact_messages: [["Non lus", (r) => r.status === "new"], ["Lus", (r) => r.status === "read"], ["Archivés", (r) => r.status === "archived"]],
  testimonials: [["En attente", (r) => !r.published && !r.refused], ["Publiés", (r) => r.published], ["Refusés", (r) => r.refused]],
};
let table = "home", current = null, rows = [], filter = 0, query = "";

async function fetchRows(name) {
  const { data, error } = await sb.from(name).select("*");
  if (error) { say(error.message); return []; }
  return data.sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || String(b.created_at).localeCompare(String(a.created_at)));
}
async function change(name, row, values, done = "Enregistré") {
  const { error } = await sb.from(name).update(values).eq("id", row.id);
  say(error ? error.message : done);
  if (!error) show(table);
}

async function show(view) {
  if (view !== table) { filter = 0; query = ""; }
  table = view;
  [...$("tabs").children].forEach((b) => b.setAttribute("aria-current", b.dataset.view === view));
  $("title").textContent = VIEWS.find((v) => v[0] === view)?.[2];
  $("tools").textContent = $("list").textContent = $("edit").textContent = "";
  $("new").hidden = !["projects", "testimonials"].includes(view);
  $("edit").hidden = !["data", "texts", "profile"].includes(view);
  $("edit").onsubmit = submit;
  if (view === "data" || view === "texts") return MLT_contentTab(view);
  if (view === "home") return home();
  if (view === "profile") return MLT_profileTab();
  if (view === "stats") return MLT_statsTab();
  if (view === "media") return MLT_mediaTab();
  rows = await fetchRows(view);
  if (table !== view) return;
  const search = el("input", "", $("tools"));
  search.type = "search"; search.placeholder = "Rechercher…"; search.value = query;
  search.setAttribute("aria-label", "Rechercher");
  search.oninput = () => { query = search.value; list(); };
  FILTERS[view].forEach(([label, test], i) => button(`${label} (${rows.filter(test).length})`, $("tools"), () => { filter = i; show(view); }, "chip").setAttribute("aria-pressed", i === filter));
  list();
}

function list() {
  $("list").textContent = "";
  const found = rows.filter(FILTERS[table][filter][1]).filter((r) => JSON.stringify([r.title, r.name, r.full_name, r.email, r.message]).toLowerCase().includes(query.toLowerCase()));
  found.forEach((r) => card(table, r, $("list")));
  if (!found.length) el("p", "Rien à afficher ici.", $("list"));
}

function card(name, row, parent) {
  const a = el("article", "", parent, "row");
  if (row.image_url) el("img", "", a, "thumb").src = row.image_url;
  el("strong", row[TABLES[name][1]], a);
  if (row.email) el("p", row.email, a);
  if (row.rating) el("p", "★".repeat(row.rating), a);
  if (row.message) el("p", row.message, a);
  if (row.created_at) el("small", new Date(row.created_at).toLocaleString("fr-FR"), a);
  if (row.admin_reply) el("p", "Ma réponse : " + row.admin_reply, a);
  const bar = el("div", "", a);
  const reply = (label, initial, send) => button(label, bar, (b) => {
    b.hidden = true;
    const box = el("textarea", "", a);
    box.value = initial; box.rows = 4; box.setAttribute("aria-label", "Votre réponse"); box.focus();
    button("Envoyer", a, async (s) => { s.disabled = true; await send(box.value.trim()); s.disabled = false; }, "main");
  });
  if (name === "contact_messages") {
    reply("Répondre par e-mail", "", async (text) => {
      if (text.length < 2) return say("Écrivez votre réponse.");
      say("Envoi…");
      const { error } = await sb.functions.invoke("repondre", { body: { id: row.id, reply: text } });
      say(error ? "Échec de l’envoi. Vérifiez la fonction « repondre » et ses secrets." : "E-mail envoyé à " + row.email);
      if (!error) show(table);
    });
    if (row.status === "new") button("Marquer comme lu", bar, () => change(name, row, { status: "read" }));
    button(row.status === "archived" ? "Désarchiver" : "Archiver", bar, () => change(name, row, { status: row.status === "archived" ? "read" : "archived" }));
  }
  if (name === "testimonials") {
    if (!row.published) button("Publier", bar, () => change(name, row, { published: true, refused: false }, "Avis publié"), "main");
    else button("Dépublier", bar, () => change(name, row, { published: false }));
    if (!row.refused && !row.published) button("Refuser", bar, () => change(name, row, { refused: true }, "Avis refusé"));
    reply("Répondre", row.admin_reply || "", (text) => change(name, row, { admin_reply: text || null }, "Réponse enregistrée"));
  }
  if (name !== "contact_messages") button("Modifier", bar, () => edit(name, row));
  button("Supprimer", bar, async (b) => {
    if (b.textContent !== "Confirmer la suppression") return (b.textContent = "Confirmer la suppression");
    const { error } = await sb.from(name).delete().eq("id", row.id);
    say(error ? error.message : "Supprimé"); show(table);
  });
}

async function home() {
  const [projects, messages, reviews] = await Promise.all(["projects", "contact_messages", "testimonials"].map(fetchRows));
  if (table !== "home") return;
  const unread = messages.filter(FILTERS.contact_messages[0][1]), pending = reviews.filter(FILTERS.testimonials[0][1]);
  const stats = el("div", "", $("list"), "stats");
  [[unread.length, "Messages non lus"], [pending.length, "Avis à valider"], [projects.filter((p) => p.published).length, "Projets publiés"]].forEach(([n, l]) => {
    const s = el("div", "", stats, "stat"); el("b", n, s); s.append(l);
  });
  button("+ Nouveau projet", $("list"), async () => { await show("projects"); edit("projects", null); }, "main");
  [["Derniers messages", "contact_messages", unread], ["Avis en attente", "testimonials", pending]].forEach(([title, name, items]) => {
    el("h2", title, $("list"));
    items.slice(0, 3).forEach((r) => card(name, r, $("list")));
    if (!items.length) el("p", "Rien de nouveau.", $("list"));
  });
}

function edit(name, row) {
  table = name; current = row;
  const f = $("edit"), fields = TABLES[name][2].filter(([k]) => k !== "published");
  f.textContent = ""; f.hidden = false; $("list").textContent = $("tools").textContent = ""; $("new").hidden = true;
  $("title").textContent = row ? "Modifier" : "Ajouter";
  fields.forEach(([key, label, type]) => {
    const wrap = el("label", label, f);
    const i = el(type === "area" ? "textarea" : "input", "", wrap);
    i.name = key;
    if (type === "area") i.rows = 4; else i.type = type === "files" ? "file" : type;
    if (type === "checkbox") i.checked = !!row?.[key];
    else if (type !== "file" && type !== "files") i.value = row?.[key] ?? "";
    if (type === "file" || type === "files") {
      i.accept = "image/png,image/jpeg,image/webp";
      i.multiple = type === "files";
      i.kept = type === "files" ? [...(row?.[key] || [])] : [];
      const box = el("div", "", wrap);
      const preview = () => {
        box.textContent = "";
        const fresh = (i.ready || []).map((r) => r.url);
        const old = type === "files" ? i.kept : fresh.length ? [] : [row?.[key]].filter(Boolean);
        old.concat(fresh).forEach((src) => {
          el("img", "", box, "preview").src = src;
          if (i.kept.includes(src)) button("Retirer", box, () => { i.kept = i.kept.filter((u) => u !== src); preview(); });
        });
      };
      i.onchange = async () => {
        i.ready = [];
        for (const file of i.files) { const r = await prepare(file); if (r) i.ready.push(r); }
        preview();
      };
      preview();
    }
    i.required = ["title", "full_name", "message"].includes(key);
  });
  if (name === "projects") {
    el("button", "Publier", f, "main").value = "publish";
    el("button", "Enregistrer le brouillon", f).value = "draft";
    button("Aperçu", f, () => {
      const p = {};
      fields.forEach(([key, , type]) => {
        const i = f.elements[key];
        if (type === "files") p[key] = [...i.kept, ...(i.ready || []).map((r) => r.url)];
        else if (type === "file") p[key] = i.ready?.[0]?.url || current?.[key];
        else p[key] = i.value;
      });
      MLT_openProject(p);
    });
  } else el("button", "Enregistrer", f, "main");
  button("Annuler", f, () => show(name));
  scrollTo(0, 0);
}

async function submit(e) {
  e.preventDefault();
  const values = {}, sender = e.submitter;
  if (table === "projects") values.published = sender?.value !== "draft";
  if (sender) sender.disabled = true;
  try {
    say("Enregistrement…");
    for (const [key, , type] of TABLES[table][2]) {
      const i = e.target.elements[key];
      if (!i) continue;
      if (type === "files") {
        values[key] = [...i.kept];
        for (const r of i.ready || []) values[key].push(await upload(r));
      }
      else if (type === "file") {
        if (i.ready?.[0]) values[key] = await upload(i.ready[0]);
        else if (key === "image_url" && !current) throw new Error("Ajoutez l’image principale.");
      }
      else values[key] = type === "checkbox" ? i.checked : type === "number" ? (i.value === "" ? (key === "position" ? 0 : null) : Number(i.value)) : i.value.trim() || null;
    }
    const { error } = await (current ? sb.from(table).update(values).eq("id", current.id) : sb.from(table).insert(values));
    if (error) throw error;
    say("Enregistré"); show(table);
  } catch (err) { say(err.message); if (sender) sender.disabled = false; }
}

async function start() {
  const { data } = await sb.rpc("is_admin");
  if (!data) { await sb.auth.signOut(); return say("Ce compte n’est pas administrateur (ou installation.sql n’est pas exécuté)."); }
  try { localStorage.setItem("mlt-admin", "1"); } catch (_) {}
  $("login").hidden = true; $("app").hidden = false;
  $("tabs").textContent = "";
  VIEWS.forEach(([view, label, , path]) => {
    const b = button("", $("tabs"), () => show(view));
    b.dataset.view = view;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}`;
  });
  button("Quitter", $("tabs"), async () => { await sb.auth.signOut(); location.reload(); }).insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6M15 8l4 4-4 4M8 12h11"/></svg>');
  $("new").onclick = () => edit(table, null);
  show("home");
}
$("login").onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await sb.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
  error ? say("E-mail ou mot de passe incorrect.") : start();
};
sb.auth.getSession().then(({ data }) => data.session && start());
