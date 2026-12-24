/* Onglets « Contenu » et « Textes et images » : tout ce que le site affiche. */
window.MLT_contentTab = async (mode) => {
  const form = $("edit");
  form.textContent = ""; $("list").textContent = "";
  const { data: row, error } = await sb.from("site_content").select("data").eq("id", 1).maybeSingle();
  if (error) return say(error.message);
  const saved = { data: {}, texts: {}, images: {}, ...row?.data };
  const NAMES = { owner: "Mes coordonnées (e-mail)", city: "Ville", phone: "Téléphone", whatsapp: "WhatsApp (chiffres avec indicatif)", expertises: "Expertises", experience: "Expérience", socials: "Réseaux", open: "Disponibilité", contact: "Contact", marquee: "Bandeau des technologies", icon: "Icône (nom ou image à envoyer)", title: "Titre", summary: "Description", services: "Services (un par ligne)", intro: "Introduction", heading: "Titre", email: "E-mail", url: "Lien", label: "Nom", name: "Nom", visible: "Visible", image: "Image", photo: "Photo", logo: "Logo", lead: "Texte" };
  const picker = (parent, done) => {
    const f = el("input", "", parent);
    f.type = "file"; f.accept = "image/png,image/jpeg,image/webp";
    f.onchange = async () => {
      try { say("Envoi de l’image…"); done(await upload(f.files[0])); say("Image ajoutée. Pensez à enregistrer."); }
      catch (e) { say(e.message); }
    };
  };
  const field = (obj, key, parent) => {
    const value = obj[key], label = NAMES[key] || key;
    const list = Array.isArray(value), strings = list && value.every((v) => typeof v === "string");
    if (value && typeof value === "object" && !strings) {
      const box = el("details", "", parent);
      el("summary", list ? `${label} (${value.length})` : value.title || value.label || value.name || label, box);
      Object.keys(value).forEach((k) => {
        field(value, k, box);
        if (!list) return;
        const del = el("button", "Retirer cet élément", box.lastChild);
        del.type = "button";
        del.onclick = () => { value.splice(k, 1); draw(); };
      });
      if (list && value.length) {
        const add = el("button", "Ajouter un élément", box);
        add.type = "button";
        add.onclick = () => {
          const copy = structuredClone(value[0]);
          Object.keys(copy).forEach((k) => typeof copy[k] === "string" && (copy[k] = ""));
          if ("id" in copy) copy.id = crypto.randomUUID();
          value.push(copy); draw();
        };
      }
      return;
    }
    if (key === "id") return;
    const wrap = el("label", label, parent);
    const long = strings || String(value).length > 50;
    const i = el(long ? "textarea" : "input", "", wrap);
    if (typeof value === "boolean") { i.type = "checkbox"; i.checked = value; }
    else i.value = strings ? value.join("\n") : value ?? "";
    i.oninput = () => (obj[key] = typeof value === "boolean" ? i.checked : strings ? i.value.split("\n").filter((l) => l.trim()) : typeof value === "number" ? Number(i.value) : i.value);
    if (/^(image|photo|logo|src|cutout|icon)$/i.test(key)) picker(wrap, (url) => { i.value = url; obj[key] = url; });
  };

  const priv = await sb.from("site_private").select("data").eq("id", 1).maybeSingle();
  if (priv.error) return say(priv.error.message);
  let content, nodes;
  if (mode === "data") {
    content = structuredClone({ ...MLT_DATA, ...saved.data, owner: { ...MLT_DATA.owner, ...priv.data?.data } });
    delete content.projects; delete content.testimonials;
  } else {
    const page = new DOMParser().parseFromString(await (await fetch("index.html", { cache: "no-store" })).text(), "text/html");
    nodes = page.querySelectorAll("[data-edit], [data-img]");
  }
  function draw() {
    form.textContent = "";
    if (mode === "data") Object.keys(content).forEach((k) => field(content, k, form));
    else {
      const seen = new Set();
      nodes.forEach((node) => {
        const img = node.dataset.img, key = img || node.dataset.edit;
        if (seen.has(key)) return;
        seen.add(key);
        if (img) {
          const wrap = el("label", `Photo principale`, form);
          picker(wrap, (url) => (saved.images[key] = url));
          return;
        }
        const original = node.textContent.trim();
        const i = el("textarea", "", el("label", original.slice(0, 40), form));
        i.value = saved.texts[key] ?? original;
        i.oninput = () => (i.value === original ? delete saved.texts[key] : (saved.texts[key] = i.value));
      });
    }
    el("button", "Enregistrer tout", form);
  }
  draw();
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (mode === "data") {
      const { owner, ...rest } = content;
      saved.data = rest;
      const own = await sb.from("site_private").upsert({ id: 1, data: owner });
      if (own.error) return say(own.error.message);
    }
    delete saved.data.owner;
    const res = await sb.from("site_content").upsert({ id: 1, data: saved });
    say(res.error ? res.error.message : "Enregistré. Rechargez le site pour voir les changements.");
  };
};

/* Coordonnées : un seul formulaire pour le site, le bouton d'appel et l'e-mail. */
window.MLT_profileTab = async () => {
  const form = $("edit");
  form.textContent = "";
  const [pub, priv] = await Promise.all(["site_content", "site_private"].map((t) => sb.from(t).select("data").eq("id", 1).maybeSingle()));
  if (pub.error || priv.error) return say((pub.error || priv.error).message);
  const saved = { data: {}, texts: {}, images: {}, ...pub.data?.data };
  const contact = { ...MLT_DATA.contact, ...saved.data.contact };
  const socials = structuredClone(saved.data.socials || MLT_DATA.socials);
  const owner = { ...priv.data?.data };
  const inputs = {};
  const add = (key, label, value, type = "text") => {
    const i = el("input", "", el("label", label, form));
    i.type = type; i.value = value || ""; inputs[key] = i;
  };
  add("phone", "Téléphone (affiché sur le site, avec +224…)", contact.phone || owner.phone, "tel");
  add("whatsapp", "Numéro WhatsApp (avec indicatif)", owner.whatsapp, "tel");
  add("city", "Ville", owner.city);
  add("email", "E-mail public", /exemple/.test(contact.email) ? "" : contact.email, "email");
  socials.filter((s) => s.id !== "whatsapp").forEach((s) => add(s.id, `Lien ${s.label}`, /\.com\/?$/.test(s.url) ? "" : s.url, "url"));
  el("button", "Enregistrer", form, "main");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const v = (k) => inputs[k]?.value.trim() || "";
    const digits = v("whatsapp").replace(/\D/g, "");
    socials.forEach((s) => {
      const url = s.id === "whatsapp" ? (digits ? `https://wa.me/${digits}` : "") : inputs[s.id] ? v(s.id) : s.url;
      s.url = url; s.visible = !!url;
    });
    saved.data.contact = { ...contact, phone: v("phone"), email: v("email") };
    saved.data.socials = socials;
    const a = await sb.from("site_content").upsert({ id: 1, data: saved });
    const b = await sb.from("site_private").upsert({ id: 1, data: { city: v("city"), phone: v("phone"), whatsapp: digits } });
    say(a.error || b.error ? (a.error || b.error).message : "Coordonnées enregistrées.");
  };
};
