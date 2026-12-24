/* ==========================================================
   MODULE 8 — CONTACT + PIED DE PAGE
   - validation côté navigateur (le serveur revalide : voir supabase/contact_messages.sql)
   - envoi vers Supabase si js/config.js est renseigné, sinon repli par e-mail
   - protections : champ piège, délai minimum, un envoi à la fois, pause de 60 s
   - tout texte est inséré avec textContent
   ========================================================== */
(() => {
  const section = document.querySelector("[data-talk]");
  if (!section) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => section.querySelector(s);
  const data = (window.MLT_DATA && window.MLT_DATA.contact) || {};
  const cfg = window.MLT_CONFIG || {};
  const loadedAt = Date.now();

  /* ---------- Contenus ---------- */
  const intro = $('[data-talk="intro"]');
  if (intro && data.intro) intro.textContent = data.intro;
  const mailEl = $("[data-talk-mail]");
  if (mailEl && data.email) {
    mailEl.textContent = data.email;
    mailEl.href = `mailto:${data.email}`;
  }
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const socialHost = $("[data-talk-social]");
  const socials = (window.MLT_SOCIALS && window.MLT_SOCIALS.list) || [];
  if (socialHost) {
    socials.forEach((s, i) => {
      const li = document.createElement("li");
      li.style.setProperty("--n", String(i));
      const a = document.createElement("a");
      a.href = window.MLT_SOCIALS.safeUrl(s.url);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", s.label);
      a.setAttribute("data-magnetic", "");
      a.appendChild(window.MLT_ICONS.icon(s.icon));
      li.appendChild(a);
      socialHost.appendChild(li);
    });
  }

  /* ---------- Formulaire ---------- */
  const form = $("[data-tform]");
  const done = $("[data-tdone]");
  const statusEl = $("[data-status]");
  const countN = $("[data-count-n]");
  const countBox = $("[data-count]");
  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    message: form.elements.message,
  };
  [...form.querySelectorAll(".tform__row, .field--area, .tform__foot, .tform__note")].forEach((n, i) => n.style.setProperty("--n", String(i)));

  const RULES = {
    name: (v) => (v.trim().length >= 2 && v.trim().length <= 120 ? "" : "Merci d'indiquer votre nom (2 caractères minimum)."),
    email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) && v.trim().length <= 254 ? "" : "Cette adresse e-mail ne semble pas valide."),
    message: (v) => {
      const n = v.trim().length;
      if (n < 10) return "Votre message doit contenir au moins 10 caractères.";
      if (n > 1500) return "Votre message est trop long (1 500 caractères maximum).";
      return "";
    },
  };

  function showError(key, text) {
    const wrap = fields[key].closest(".field");
    const out = wrap.querySelector("[data-err]");
    out.textContent = text;
    wrap.classList.toggle("is-invalid", !!text);
    fields[key].setAttribute("aria-invalid", text ? "true" : "false");
  }
  function validateField(key) {
    const msg = RULES[key](fields[key].value);
    showError(key, msg);
    return !msg;
  }

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("blur", () => { if (fields[key].value) validateField(key); });
    fields[key].addEventListener("input", () => { if (fields[key].closest(".is-invalid")) validateField(key); });
  });

  const progressBar = $("[data-progress]");
  function updateProgress() {
    const ok = ["name", "email", "message"].filter((k) => !RULES[k](fields[k].value)).length;
    progressBar.style.setProperty("--p", (ok / 3).toFixed(3));
    progressBar.parentElement.classList.toggle("is-complete", ok === 3);
  }
  Object.keys(fields).forEach((k) => fields[k].addEventListener("input", updateProgress));

  fields.message.addEventListener("input", () => {
    const n = fields.message.value.length;
    countN.textContent = String(n);
    countBox.classList.toggle("is-near", n > 1350);
  });

  /* ---------- Envoi ---------- */
  let sending = false;
  const COOLDOWN_MS = 60000;
  const KEY = "mlt-contact-last";

  function setStatus(text) { statusEl.textContent = text || ""; }

  async function sendToSupabase(payload) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/contact_messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } finally {
      clearTimeout(timer);
    }
  }

  function mailFallback(payload) {
    const subject = `Contact portfolio — ${payload.name}`;
    const body = `${payload.message}\n\n— ${payload.name} (${payload.email})`;
    window.location.href = `mailto:${data.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function showDone(kind) {
    const title = $("[data-tdone-title]");
    const text = $("[data-tdone-text]");
    if (kind === "mail") {
      title.textContent = "Presque terminé";
      text.textContent = "Votre messagerie vient de s'ouvrir avec votre message prêt à partir. Il ne reste qu'à l'envoyer.";
    } else {
      title.textContent = "Message envoyé";
      text.textContent = "Merci ! J'ai bien reçu votre message et je vous réponds dans les meilleurs délais.";
    }
    const reveal = () => {
      form.classList.remove("is-leaving");
      form.hidden = true;
      done.hidden = false;
      void done.offsetWidth;
      done.classList.add("is-in");
      done.focus({ preventScroll: true });
    };
    if (reduceMotion) { reveal(); return; }
    form.classList.add("is-leaving");
    setTimeout(reveal, 480);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    setStatus("");

    const ok = ["name", "email", "message"].map(validateField).every(Boolean);
    if (!ok) {
      const first = form.querySelector(".is-invalid input, .is-invalid textarea");
      if (first) first.focus();
      return;
    }

    // champ piège rempli ou envoi trop rapide : on fait comme si, sans rien envoyer
    const trapped = form.elements.website.value !== "" || Date.now() - loadedAt < 2500;
    if (trapped) { showDone("ok"); return; }

    const last = Number(localStorage.getItem(KEY) || 0);
    if (Date.now() - last < COOLDOWN_MS) {
      setStatus("Un message vient d'être envoyé. Merci de patienter une minute avant d'en envoyer un autre.");
      return;
    }

    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      message: fields.message.value.trim(),
    };

    sending = true;
    form.classList.add("is-sending");
    try {
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        await sendToSupabase(payload);
        try { localStorage.setItem(KEY, String(Date.now())); } catch (_) { /* navigation privée */ }
        showDone("ok");
      } else {
        mailFallback(payload);
        showDone("mail");
      }
    } catch (err) {
      setStatus("L'envoi a échoué. Vérifiez votre connexion et réessayez, ou écrivez-moi directement par e-mail.");
    } finally {
      sending = false;
      form.classList.remove("is-sending");
    }
  });

  $("[data-again]").addEventListener("click", () => {
    form.reset();
    countN.textContent = "0";
    updateProgress();
    done.hidden = true;
    done.classList.remove("is-in");
    form.hidden = false;
    fields.name.focus();
  });

  /* ---------- Entrée de la section ---------- */
  function intro_() {
    section.classList.add("is-in");
    setTimeout(() => section.classList.add("is-ready"), 3200);
  }
  if (!("IntersectionObserver" in window) || reduceMotion) {
    section.classList.add("is-in", "is-ready");
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          requestAnimationFrame(() => requestAnimationFrame(intro_));
        }
      });
    }, { threshold: 0.18 });
    io.observe(section);
  }
})();
