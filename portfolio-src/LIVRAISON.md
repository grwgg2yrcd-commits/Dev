# Mise en service

1. Déployer ce dossier.
2. Supabase > SQL Editor : exécuter `supabase/installation.sql` en entier.
3. Authentication > Users : créer le compte, puis exécuter avec son e-mail :
   `insert into public.admins select id from auth.users where email = 'TON_EMAIL' on conflict do nothing;`
4. Authentication : désactiver les inscriptions publiques.
5. Edge Functions : créer `repondre` avec `supabase/functions/repondre/index.ts`.
6. Secrets de la fonction : `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `SITE_URL`.
7. EmailJS : coller `emails/reponse.html`, destinataire `{{to_email}}`, autoriser l'API hors navigateur.
8. `admin.html` : saisir coordonnées, e-mail public, réseaux, puis les projets.
