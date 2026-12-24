/* ==========================================================
   MODULE 1 — HERO
   - déclenche l'animation d'entrée quand polices, photo et écran de chargement sont prêts
   - bloc de code : s'écrit, se relit, s'efface et recommence (« repeat() »)
   ========================================================== */
(() => {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Attendre polices + photo + écran de chargement ---------- */
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  const photo = hero.querySelector(".photo__img img");
  const photoReady = new Promise((resolve) => {
    if (!photo || photo.complete) return resolve();
    photo.addEventListener("load", resolve, { once: true });
    photo.addEventListener("error", resolve, { once: true });
  });
  const preloaded = new Promise((resolve) => {
    if (window.__mltPreloaded) return resolve();
    document.addEventListener("mlt:preloader-done", resolve, { once: true });
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, 8000));

  /* ---------- Bloc de code ----------
     k = mot-clé, f = fonction, v = variable, "" = ponctuation */
  const CODE = [
    { indent: 0, tokens: [["while", "k"], [" (", ""], ["alive", "v"], [") {", ""]] },
    { indent: 2, tokens: [["eat", "f"], ["();", ""]] },
    { indent: 2, tokens: [["sleep", "f"], ["();", ""]] },
    { indent: 2, tokens: [["code", "f"], ["();", ""]] },
    { indent: 2, tokens: [["repeat", "f"], ["();", ""]] },
    { indent: 0, tokens: [["}", ""]] },
  ];

  const box = hero.querySelector("[data-code]");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let visible = true;

  function renderStatic() {
    box.textContent = "";
    CODE.forEach((l, i) => {
      const line = document.createElement("span");
      line.className = "code__line";
      const ln = document.createElement("span");
      ln.className = "code__ln";
      ln.textContent = String(i + 1);
      const txt = document.createElement("span");
      txt.className = "code__txt";
      txt.textContent = " ".repeat(l.indent);
      l.tokens.forEach(([t, cls]) => {
        const s = document.createElement("span");
        s.className = `tok ${cls}`;
        s.textContent = t;
        txt.appendChild(s);
      });
      line.appendChild(ln);
      line.appendChild(txt);
      box.appendChild(line);
    });
  }

  async function typeLoop() {
    const cursor = document.createElement("span");
    cursor.className = "code__cursor";
    while (true) {
      box.textContent = "";
      const lineEls = [];
      // frappe
      for (let i = 0; i < CODE.length; i++) {
        const l = CODE[i];
        const line = document.createElement("span");
        line.className = "code__line";
        const ln = document.createElement("span");
        ln.className = "code__ln";
        ln.textContent = String(i + 1);
        const txt = document.createElement("span");
        txt.className = "code__txt";
        txt.textContent = " ".repeat(l.indent);
        line.appendChild(ln);
        line.appendChild(txt);
        box.appendChild(line);
        lineEls.push(txt);
        txt.appendChild(cursor);
        for (const [text, cls] of l.tokens) {
          const s = document.createElement("span");
          s.className = `tok ${cls}`;
          txt.insertBefore(s, cursor);
          for (const ch of text) {
            while (!visible) await sleep(300);
            s.textContent += ch;
            await sleep(42 + Math.random() * 58);
          }
        }
        await sleep(i === CODE.length - 1 ? 0 : 200);
      }
      await sleep(3200); // temps de lecture
      // effacement rapide, ligne par ligne, à l'envers
      for (let i = CODE.length - 1; i >= 0; i--) {
        const txt = lineEls[i];
        txt.appendChild(cursor);
        const toks = [...txt.querySelectorAll(".tok")];
        for (let t = toks.length - 1; t >= 0; t--) {
          const s = toks[t];
          while (s.textContent.length) {
            while (!visible) await sleep(300);
            s.textContent = s.textContent.slice(0, -1);
            await sleep(11);
          }
          s.remove();
        }
        txt.closest(".code__line").remove();
        if (i > 0) lineEls[i - 1].appendChild(cursor);
      }
      await sleep(600);
    }
  }

  if (box) {
    if (reduceMotion) {
      renderStatic();
    } else {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(box);
      }
    }
  }

  /* ---------- Lancement ---------- */
  Promise.race([Promise.all([fontsReady, photoReady, preloaded]), timeout]).then(() => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        hero.classList.add("is-in");
        document.documentElement.classList.add("is-loaded");
        if (box && !reduceMotion) setTimeout(typeLoop, 1900);
      })
    );
  });
})();
