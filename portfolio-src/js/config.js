/* ==========================================================
   CONFIGURATION (publique)
   Renseigner l'URL du projet Supabase et la clé « anon / publishable ».
   Cette clé est faite pour être publique : la sécurité repose sur les
   règles RLS (voir supabase/contact_messages.sql).
   NE JAMAIS mettre ici la clé « service_role ».
   Tant que ces deux champs sont vides, le formulaire de contact ouvre
   la messagerie de l'utilisateur (repli par e-mail).
   ========================================================== */
window.MLT_CONFIG = {
  supabaseUrl: "https://ozchqfkrzbpisbzghinx.supabase.co",
  supabaseAnonKey: "sb_publishable_oSLszAJVM7gSKIrE3gNTCQ_wUqWJtr6"
};


/* Point focal d'une image (« #f=x,y » à la fin de son adresse). */
document.addEventListener("load", (e) => {
  const m = e.target.tagName === "IMG" && /#f=(\d+),(\d+)$/.exec(e.target.src);
  if (m) e.target.style.objectPosition = `${m[1]}% ${m[2]}%`;
}, true);
