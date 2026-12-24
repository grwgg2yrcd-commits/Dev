/* Avis : liste publiée, réponses de l'auteur, dépôt d'un avis (soumis à validation). */
(() => {
  const section = document.querySelector("[data-clients]");
  const $ = (s, r = section) => r.querySelector(s);
  const cfg = window.MLT_CONFIG;
  const items = window.MLT_DATA.testimonials || [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
  const safe = (u) => /^(https:\/\/|data:image\/)/i.test(u || "");
  const host = $("[data-reviews]"), more = $("[data-rmore]");
  $("[data-cempty]").hidden = items.length > 0;

  const io = !reduce && "IntersectionObserver" in window && new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  const watch = (n) => (io ? io.observe(n) : n.classList.add("is-in"));

  function card(t, parent) {
      const art = el("article", "review", parent);
      const head = el("header", "", art);
      const av = el("span", "review__avatar", head);
      if (safe(t.avatar_url)) { const i = el("img", "", av); i.src = t.avatar_url; i.alt = ""; }
      else av.textContent = t.full_name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
      const who = el("div", "", head);
      el("h3", "", who, t.full_name);
      const date = new Date(t.testimonial_date || t.created_at);
      el("p", "", who, [t.profession, isNaN(date) ? "" : date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(", "));
      if (t.rating) {
        const stars = el("div", "review__stars", art);
        stars.setAttribute("role", "img");
        stars.setAttribute("aria-label", `Note : ${t.rating} sur 5`);
        for (let i = 0; i < 5; i++) el("span", "", stars, i < t.rating ? "★" : "☆").style.setProperty("--i", i);
      }
      const quote = el("blockquote", "", art);
      t.message.split(/(\s+)/).forEach((part, i) => {
        if (/^\s*$/.test(part)) quote.append(part);
        else el("span", "", quote, part).style.setProperty("--i", Math.min(i / 2, 30));
      });
      if (t.admin_reply) {
        const rep = el("div", "review__reply", art);
        const me = el("img", "", rep); me.src = "assets/img/mohamed-hero.webp"; me.alt = "";
        const txt = el("div", "", rep);
        el("strong", "", txt, "Réponse de Mohamed Lamine Touré");
        el("p", "", txt, t.admin_reply);
      }
      return art;
  }
  const main = items.slice(0, 4);
  main.forEach((t) => watch(card(t, host)));
  watch(section);

  const nav = $("[data-rnav]");
  nav.textContent = "";
  nav.hidden = main.length < 2;
  const stepW = () => host.firstElementChild.offsetWidth + 14;
  const dots = main.map((_, i) => {
    const d = el("button", "", nav);
    d.type = "button"; d.setAttribute("aria-label", `Avis ${i + 1}`);
    d.onclick = () => host.scrollTo({ left: i * stepW(), behavior: reduce ? "auto" : "smooth" });
    return d;
  });
  const mark = () => {
    const at = Math.round(host.scrollLeft / stepW());
    dots.forEach((d, i) => d.setAttribute("aria-current", i === at));
    [...host.children].forEach((c, i) => c.classList.toggle("is-side", i !== at));
  };
  if (main.length) { host.addEventListener("scroll", mark, { passive: true }); mark(); }

  const notes = (window.MLT_DATA.ratings || []).map((r) => r.rating).filter(Boolean);
  if (notes.length) {
    const avg = notes.reduce((x, y) => x + y, 0) / notes.length;
    const sum = document.createElement("div");
    sum.className = "rsum";
    host.before(sum);
    el("strong", "", sum, avg.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
    const right = el("div", "", sum);
    el("span", "rsum__stars", right, "★★★★★").style.setProperty("--p", `${avg * 20}%`);
    el("p", "", right, `sur 5, ${notes.length} avis`);
  }

  more.hidden = items.length <= 4;
  more.onclick = () => {
    const all = el("dialog", "rform rall", document.body);
    all.setAttribute("aria-label", "Tous les avis");
    const close = el("button", "rform__close", all, "×");
    close.type = "button"; close.setAttribute("aria-label", "Fermer");
    close.onclick = () => all.close();
    all.onclose = () => all.remove();
    el("h2", "", all, "Tous les avis");
    const list = el("div", "", all);
    const load = el("button", "btn", all, "Charger la suite");
    load.type = "button";
    let from = 0;
    load.onclick = async () => {
      load.disabled = true;
      try {
        const res = await fetch(`${cfg.supabaseUrl}/rest/v1/testimonials?select=*&published=is.true&order=created_at.desc&offset=${from}&limit=7`, { headers: { apikey: cfg.supabaseAnonKey } });
        if (!res.ok) throw new Error(res.status);
        const rows = await res.json();
        rows.slice(0, 6).forEach((t) => card(t, list).classList.add("is-in"));
        from += 6;
        load.hidden = rows.length <= 6;
        load.textContent = "Charger la suite";
      } catch (_) { load.textContent = "Échec du chargement. Réessayer"; }
      load.disabled = false;
    };
    all.showModal();
    load.click();
  };

  /* ---------- Formulaire ---------- */
  const dlg = el("dialog", "rform", document.body);
  dlg.setAttribute("aria-labelledby", "rform-title");
  dlg.innerHTML = `<form novalidate><button type="button" class="rform__close" aria-label="Fermer">×</button>
    <h2 id="rform-title">Votre avis</h2><p>Il sera publié après validation.</p>
    <div class="rknown"><span></span><strong></strong><button type="button" data-edit>Modifier</button><button type="button" data-forget>Ce n’est pas moi</button></div>
    <div class="rav"><button type="button" class="rav__pick" aria-label="Choisir une photo de profil"><img alt="" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/></svg><b aria-hidden="true">+</b></button><button type="button" class="rav__remove" hidden>Retirer la photo</button></div>
    <label>Nom ou nom affiché<input name="full_name" maxlength="80" autocomplete="name"></label>
    <label>Activité (facultatif)<input name="profession" maxlength="80"></label>
    <fieldset><legend>Votre note</legend><div class="rstars">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rating" id="r${n}" value="${n}"><label for="r${n}" title="${n} sur 5">★<span class="sr-only">${n} sur 5</span></label>`).join("")}</div><output class="rword"></output></fieldset>
    <label>Votre avis<textarea name="message" rows="4" maxlength="1000"></textarea></label>
    <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" hidden>
    <input name="website" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="rform__status" role="status"></p><button class="btn" type="submit">Envoyer mon avis</button></form>`;
  const form = $("form", dlg), status = $(".rform__status", dlg), send = $("[type=submit]", dlg);
  const KEY = "mlt-profil";
  const profile = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } };
  $("[data-rwrite]").onclick = () => {
    status.textContent = "";
    const p = profile();
    form.classList.toggle("is-known", !!p);
    if (p) {
      form.elements.full_name.value = p.full_name;
      form.elements.profession.value = p.profession || "";
      setAvatar(p.avatar || null);
      $(".rknown strong", dlg).textContent = p.full_name;
      const face = $(".rknown span", dlg);
      face.textContent = p.full_name.slice(0, 1).toUpperCase();
      face.style.backgroundImage = /^data:image\//.test(p.avatar || "") ? `url("${p.avatar}")` : "";
      face.classList.toggle("has-photo", !!face.style.backgroundImage);
    }
    dlg.showModal();
  };
  $("[data-edit]", dlg).onclick = () => form.classList.remove("is-known");
  $("[data-forget]", dlg).onclick = () => {
    try { localStorage.removeItem(KEY); } catch (_) {}
    form.reset(); setAvatar(null); form.classList.remove("is-known");
  };
  $(".rform__close", dlg).onclick = () => dlg.close();

  async function shrink(file) {
    const img = await createImageBitmap(file);
    const side = Math.min(img.width, img.height), c = document.createElement("canvas");
    c.width = c.height = 160;
    const g = c.getContext("2d");
    g.fillStyle = "#e8e5df";
    g.fillRect(0, 0, 160, 160);
    g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
    return c.toDataURL("image/jpeg", 0.8);
  }
  let avatar = null;
  const pick = $(".rav__pick", dlg), remove = $(".rav__remove", dlg), preview = $("img", pick);
  function setAvatar(url) {
    avatar = url;
    preview.hidden = remove.hidden = !url;
    if (url) preview.src = url; else { preview.removeAttribute("src"); form.elements.photo.value = ""; }
  }
  pick.onclick = () => form.elements.photo.click();
  remove.onclick = () => setAvatar(null);
  form.elements.photo.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { setAvatar(await shrink(file)); status.textContent = ""; }
    catch (_) { setAvatar(null); status.textContent = "Cette image ne peut pas être lue. Choisissez une photo JPG ou PNG."; }
  };
  const done = el("dialog", "rform rdone", document.body);
  done.setAttribute("aria-labelledby", "rdone-title");
  done.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" pathLength="1"/><path d="M24 41l11 11 22-23" pathLength="1"/></svg>
    <h2 id="rdone-title">Merci !</h2><span>En attente de validation</span><p>Votre avis est enregistré. Il sera visible après approbation.</p><button class="btn" type="button">Fermer</button>`;
  $("button", done).onclick = () => done.close();
  form.addEventListener("change", (e) => {
    if (e.target.name === "rating") status.textContent = "";
    if (e.target.name === "rating") $(".rword", dlg).textContent = ["", "Décevant", "Passable", "Bien", "Très bien", "Excellent"][e.target.value];
  });
  form.addEventListener("reset", () => ($(".rword", dlg).textContent = ""));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = form.elements;
    const body = { full_name: f.full_name.value.trim(), profession: f.profession.value.trim() || null, message: f.message.value.trim(), rating: Number(f.rating.value) || null };
    if (body.full_name.length < 2) return (status.textContent = "Indiquez votre nom (2 caractères minimum).");
    if (!body.rating) return (status.textContent = "Choisissez une note en touchant les étoiles.");
    if (body.message.length < 10) return (status.textContent = "Votre avis doit contenir au moins 10 caractères.");
    if (f.website.value) return dlg.close();
    if (Date.now() - (Number(sessionStorage.getItem("mlt-avis")) || 0) < 60000) return (status.textContent = "Patientez une minute avant un nouvel envoi.");
    send.disabled = true;
    send.classList.add("is-sending");
    status.textContent = "Envoi en cours…";
    try {
      if (avatar) body.avatar_url = avatar;
      const res = await fetch(`${cfg.supabaseUrl}/rest/v1/testimonials`, { method: "POST", headers: { apikey: cfg.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(res.status);
      sessionStorage.setItem("mlt-avis", Date.now());
      try { localStorage.setItem(KEY, JSON.stringify({ full_name: body.full_name, profession: body.profession, avatar })); } catch (_) {}
      form.reset();
      setAvatar(null);
      status.textContent = "";
      dlg.close();
      done.showModal();
    } catch (_) {
      status.textContent = "L’envoi a échoué. Vérifiez votre connexion ou essayez une autre photo.";
    }
    send.disabled = false;
    send.classList.remove("is-sending");
  };
})();
