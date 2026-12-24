/* ==========================================================
   RÉSEAUX SOCIAUX — source unique : MLT_DATA.socials
   Remplit le pied du menu (texte). La section « missions freelance »
   et le pied de page utilisent la même liste.
   Seuls les liens http(s), mailto: et tel: sont acceptés.
   ========================================================== */
(() => {
  const list = ((window.MLT_DATA && window.MLT_DATA.socials) || []).filter((s) => s && s.visible !== false && s.label && s.url);

  const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : "#");
  window.MLT_SOCIALS = { list, safeUrl };

  const mail = document.querySelector("[data-menu-mail]");
  const email = window.MLT_DATA && window.MLT_DATA.contact && window.MLT_DATA.contact.email;
  if (mail && email) {
    mail.textContent = email;
    mail.href = `mailto:${email}`;
  }

  const host = document.querySelector("[data-menu-socials]");
  if (host) {
    host.textContent = "";
    list.slice(0, 4).forEach((s) => {
      const a = document.createElement("a");
      a.href = safeUrl(s.url);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = s.label;
      host.appendChild(a);
    });
  }
})();
