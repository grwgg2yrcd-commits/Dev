/* Introduction : signature, nom lettre par lettre, rideaux. Une fois par visite, sans pourcentage. */
(() => {
  const el = document.querySelector("[data-preloader]");
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const finish = () => {
    window.__mltPreloaded = true;
    document.dispatchEvent(new Event("mlt:preloader-done"));
  };

  let seen = false;
  try { seen = sessionStorage.getItem("mlt-intro"); sessionStorage.setItem("mlt-intro", "1"); } catch (_) {}

  if (!el || reduce || seen || location.hash) {
    if (el) el.remove();
    html.classList.remove("is-loading");
    finish();
    return;
  }

  // nom découpé en lettres (chaque mot garde son masque)
  const nameEl = el.querySelector("[data-pname]");
  if (nameEl) {
    const words = nameEl.textContent.trim().split(/\s+/);
    nameEl.textContent = "";
    let c = 0;
    words.forEach((w, i) => {
      const pw = document.createElement("span");
      pw.className = "pw";
      [...w].forEach((ch) => {
        const pc = document.createElement("span");
        pc.className = "pc";
        pc.style.setProperty("--c", String(c++));
        pc.textContent = ch;
        pw.appendChild(pc);
      });
      nameEl.appendChild(pw);
      if (i < words.length - 1) nameEl.appendChild(document.createTextNode(" "));
    });
  }

  const bar = el.querySelector("[data-pbar]");
  let leaving = false;
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-on")));

  // on part dès que le contenu, les polices et la photo sont prêts (le temps de lire la signature)
  const content = new Promise((resolve) => (window.__mltContent ? resolve() : document.addEventListener("mlt:content", resolve, { once: true })));
  const fonts = (document.fonts && document.fonts.ready) || Promise.resolve();
  const photo = new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = "assets/img/mohamed-hero.webp";
  });
  const readable = new Promise((resolve) => setTimeout(resolve, 1300));
  const start = () => {
    if (leaving) return;
    leaving = true;
    bar.style.setProperty("--p", "1");
    setTimeout(leave, 260);
  };
  Promise.all([content, fonts, photo, readable]).then(start);

  function leave() {
    el.classList.add("is-leaving");           // le contenu remonte
    setTimeout(() => {
      el.classList.add("is-out");              // les rideaux se relèvent en cascade
      setTimeout(() => { html.classList.remove("is-loading"); finish(); }, 380);
    }, 520);
    setTimeout(() => el.remove(), 2600);
  }

  // sécurité : ne jamais bloquer le visiteur
  setTimeout(start, 4000);
})();
