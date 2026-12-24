/* Préparation des images (recadrage, point focal) et médiathèque. */
const bucket = () => sb.storage.from("portfolio");

window.prepare = async (file) => {
  say("Préparation de l’image…");
  let img;
  try { img = await createImageBitmap(file); } catch (_) { say("Image illisible. Choisissez un JPG, PNG ou WebP."); return null; }
  const dlg = el("dialog", "", document.body, "editor");
  el("h2", "Ajuster l’image", dlg);
  const chips = el("div", "", dlg), canvas = el("canvas", "", dlg);
  const zoom = el("input", "", el("label", "Zoom", dlg));
  zoom.type = "range"; zoom.min = 1; zoom.max = 3; zoom.step = 0.01; zoom.value = 1;
  el("small", "Glissez pour repositionner. Touchez le sujet principal pour placer le point focal.", dlg);
  const views = el("div", "", dlg, "views");
  const shots = ["Ordinateur", "Téléphone"].map((l) => { const f = el("figure", "", views); const i = el("img", "", f); el("figcaption", l, f); return i; });
  let ratio = img.width / img.height, x = 0.5, y = 0.5, focus = [50, 50];
  const out = document.createElement("canvas");
  function draw() {
    const cw = Math.min(img.width, img.height * ratio) / zoom.value, ch = cw / ratio;
    const sx = (img.width - cw) * x, sy = (img.height - ch) * y;
    out.width = Math.round(Math.min(cw, 1800)); out.height = Math.round(out.width / ratio);
    out.getContext("2d").drawImage(img, sx, sy, cw, ch, 0, 0, out.width, out.height);
    canvas.width = out.width; canvas.height = out.height;
    const g = canvas.getContext("2d");
    g.drawImage(out, 0, 0);
    const r = canvas.width / 40;
    g.beginPath(); g.arc((canvas.width * focus[0]) / 100, (canvas.height * focus[1]) / 100, r, 0, 7);
    g.lineWidth = r / 3; g.strokeStyle = "#fff"; g.stroke();
  }
  function previews() {
    const url = out.toDataURL("image/webp", 0.7);
    shots.forEach((s) => { s.src = url; s.style.objectPosition = `${focus[0]}% ${focus[1]}%`; });
  }
  const refresh = () => { draw(); previews(); };
  [["Original", img.width / img.height], ["16:10", 1.6], ["4:3", 4 / 3], ["Carré", 1]].forEach(([l, v], n) => {
    const b = button(l, chips, () => { ratio = v; [...chips.children].forEach((c) => c.setAttribute("aria-pressed", c === b)); refresh(); }, "chip");
    b.setAttribute("aria-pressed", n === 0);
  });
  zoom.oninput = draw; zoom.onchange = previews;
  let start = null, moved = false;
  canvas.onpointerdown = (e) => { start = [e.clientX, e.clientY, x, y]; moved = false; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
    if (!moved) return;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    x = clamp(start[2] - dx / canvas.clientWidth); y = clamp(start[3] - dy / canvas.clientHeight); draw();
  };
  canvas.onpointerup = (e) => {
    if (start && !moved) {
      const r = canvas.getBoundingClientRect();
      focus = [Math.round(((e.clientX - r.left) / r.width) * 100), Math.round(((e.clientY - r.top) / r.height) * 100)];
    }
    start = null; refresh();
  };
  return new Promise((done) => {
    const finish = (value) => { dlg.close(); dlg.remove(); say(value ? "Image prête. Enregistrez pour l’envoyer." : "Image annulée."); done(value); };
    button("Utiliser cette image", dlg, () => out.toBlob((blob) => finish({ blob, url: URL.createObjectURL(blob), focus }), "image/webp", 0.86), "main");
    button("Annuler", dlg, () => finish(null));
    dlg.oncancel = (e) => { e.preventDefault(); finish(null); };
    dlg.showModal(); refresh();
  });
};

window.upload = async (input, replacing) => {
  const ready = input instanceof File ? await prepare(input) : input;
  if (!ready) throw new Error("Envoi annulé");
  say("Envoi en cours…");
  const path = replacing || `${crypto.randomUUID()}.${ready.blob.type.split("/")[1]}`;
  const up = await bucket().upload(path, ready.blob, { contentType: ready.blob.type, upsert: !!replacing });
  if (up.error) { say("Échec de l’envoi."); throw up.error; }
  say("Image envoyée.");
  return `${bucket().getPublicUrl(path).data.publicUrl}#f=${ready.focus.join(",")}`;
};

window.MLT_mediaTab = async () => {
  const tools = $("tools"), list = $("list");
  tools.textContent = list.textContent = "";
  const pick = (replacing) => {
    const i = document.createElement("input");
    i.type = "file"; i.accept = "image/png,image/jpeg,image/webp";
    i.onchange = async () => {
      try { await upload(i.files[0], replacing); MLT_mediaTab(); } catch (e) { say(e.message); }
    };
    i.click();
  };
  button("+ Ajouter une image", tools, () => pick(), "main");
  const { data, error } = await bucket().list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });
  if (error) return say(error.message);
  const results = await Promise.all(["projects", "testimonials", "site_content"].map((t) => sb.from(t).select("*")));
  if (table !== "media") return;
  const usage = results.some((r) => r.error) ? null : JSON.stringify(results.map((r) => r.data));
  const grid = el("div", "", list, "media");
  data.filter((f) => f.id).forEach((f) => {
    const url = bucket().getPublicUrl(f.name).data.publicUrl;
    const used = usage === null || usage.includes(f.name);
    const box = el("figure", "", grid), img = el("img", "", box);
    img.src = url; img.alt = f.name; img.loading = "lazy";
    el("figcaption", `${Math.round((f.metadata?.size || 0) / 1024)} Ko, ${used ? "utilisée" : "non utilisée"}`, box);
    button("Remplacer", box, () => pick(f.name));
    button("Copier le lien", box, async () => { await navigator.clipboard.writeText(url); say("Lien copié."); });
    if (!used) button("Supprimer", box, async (b) => {
      if (b.textContent !== "Confirmer") return (b.textContent = "Confirmer");
      const res = await bucket().remove([f.name]);
      say(res.error ? res.error.message : "Image supprimée.");
      MLT_mediaTab();
    });
  });
  if (!grid.children.length) el("p", "Aucune image pour le moment.", list);
};
