/* ==========================================================
   ICÔNES DES RÉSEAUX (style trait, 24 × 24)
   Dessinées en formes simples ; construites avec le DOM (pas de HTML injecté).
   L'administration choisira l'icône par son nom : whatsapp, github,
   linkedin, instagram, facebook, tiktok, youtube, x, telegram, email,
   website, phone, behance.
   ========================================================== */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const ICONS = {
    whatsapp: [
      ["path", { d: "M3.8 20.2l1.3-4.3A8.4 8.4 0 1 1 8.4 19l-4.6 1.2z" }],
      ["path", { d: "M9.3 8.9c.3 2.7 2.4 4.8 5.8 5.8l1.1-1.2-1.9-1-.9.7a4 4 0 0 1-2-2l.7-.9-1-1.9-1.8.5z" }],
    ],
    github: [
      ["line", { x1: 6, y1: 3, x2: 6, y2: 15 }],
      ["circle", { cx: 18, cy: 6, r: 3 }],
      ["circle", { cx: 6, cy: 18, r: 3 }],
      ["path", { d: "M18 9a9 9 0 0 1-9 9" }],
    ],
    linkedin: [
      ["rect", { x: 3, y: 3, width: 18, height: 18, rx: 3.5 }],
      ["line", { x1: 8, y1: 10.5, x2: 8, y2: 17 }],
      ["circle", { cx: 8, cy: 7.2, r: 0.6 }],
      ["line", { x1: 12.2, y1: 10.5, x2: 12.2, y2: 17 }],
      ["path", { d: "M12.2 13.2a2.8 2.8 0 0 1 5.6 0V17" }],
    ],
    instagram: [
      ["rect", { x: 3, y: 3, width: 18, height: 18, rx: 5.2 }],
      ["circle", { cx: 12, cy: 12, r: 4 }],
      ["circle", { cx: 17.3, cy: 6.7, r: 0.6 }],
    ],
    facebook: [
      ["path", { d: "M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H7v4h2v8h4v-8h2.5l.5-4h-3V6.7c0-.4.3-.7.7-.7H15V3z" }],
    ],
    tiktok: [
      ["path", { d: "M14 3v11.6a3.6 3.6 0 1 1-3.6-3.6" }],
      ["path", { d: "M14 3c.3 2.5 2 4.1 4.6 4.3" }],
    ],
    youtube: [
      ["rect", { x: 2.5, y: 5.5, width: 19, height: 13, rx: 4 }],
      ["path", { d: "M10 9.4v5.2l4.6-2.6L10 9.4z" }],
    ],
    x: [
      ["path", { d: "M4.5 4.5l15 15M19.5 4.5l-15 15" }],
    ],
    telegram: [
      ["path", { d: "M21.5 3.5L2.8 10.8l5.6 2.1 2.1 6.4 3-3.9 5.1 3.8z" }],
      ["path", { d: "M8.4 12.9l9.1-6.4" }],
    ],
    email: [
      ["rect", { x: 3, y: 5, width: 18, height: 14, rx: 2.5 }],
      ["path", { d: "M3.6 7.4L12 13l8.4-5.6" }],
    ],
    website: [
      ["circle", { cx: 12, cy: 12, r: 9 }],
      ["ellipse", { cx: 12, cy: 12, rx: 4, ry: 9 }],
      ["line", { x1: 3, y1: 12, x2: 21, y2: 12 }],
    ],
    phone: [
      ["path", { d: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" }],
    ],
    behance: [
      ["path", { d: "M3.5 6.5H9a2.4 2.4 0 0 1 0 4.8H3.5V6.5z" }],
      ["path", { d: "M3.5 11.3H10a2.6 2.6 0 0 1 0 5.2H3.5v-5.2z" }],
      ["line", { x1: 14, y1: 8, x2: 20, y2: 8 }],
      ["path", { d: "M20.6 14.4h-6.2a2.6 2.6 0 1 0 .8 3.6" }],
    ],
  };

  function icon(name, className) {
    if (/^https:/.test(name)) {
      const img = document.createElement("img");
      img.src = name; img.alt = ""; img.width = img.height = 20;
      if (className) img.className = className;
      return img;
    }
    const parts = ICONS[name] || ICONS.website;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    if (className) svg.setAttribute("class", className);
    parts.forEach(([tag, attrs]) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      svg.appendChild(node);
    });
    return svg;
  }

  window.MLT_ICONS = { names: Object.keys(ICONS), icon };
})();
