# Portfolio — Mohamed Lamine Touré

Site statique (HTML / CSS / JavaScript, **sans compilation**).
Modules terminés : hero, menu, projets en vedette, expertises, expérience, témoignages,
missions freelance, contact + pied de page, et motion design global.

À venir : administration (Supabase), système de témoignages, statistiques, bouton Appeler.

## Lancer en local
Un petit serveur est nécessaire (ouvrir le fichier directement ne charge pas toutes les ressources).
- Windows : double-clic sur `start.bat`
- Mac / Linux / Termux : `sh start.sh`
- Puis ouvrir http://localhost:8080

## Publier
Déposer le dossier tel quel sur Vercel ou Netlify (aucune étape de build).

## Formulaire de contact — mise en service
1. Créer un projet Supabase, ouvrir **SQL Editor** et exécuter `supabase/installation.sql`
   (table, contrôles de format côté serveur, règles RLS : les visiteurs peuvent seulement envoyer).
2. Renseigner `js/config.js` : `supabaseUrl` et `supabaseAnonKey` (clé « anon / publishable »).
   Ne jamais mettre la clé `service_role` dans le site.
3. Remplacer l'e-mail d'exemple dans `js/data.js` (`contact.email`).

Sans configuration, le formulaire ouvre la messagerie de l'utilisateur (repli par e-mail).
Protections : champ piège, délai minimum, un envoi à la fois, pause d'une minute entre deux envois.

## Contenu modifiable
Tout le contenu vient de `js/data.js` (liste des champs : `docs/ADMIN-champs-modifiables.md`).
L'administration écrira ces mêmes champs dans Supabase.

## Mouvement et accessibilité
Si le visiteur a activé « réduire les animations » dans son système, tout s'affiche sans animation
(chargement, titres, défilement fluide, parallaxe, bandeau).

## Structure
- `index.html` : la page
- `css/` : un fichier par module (base, hero, menu, projects, expertise, experience, testimonials, open, contact, motion)
- `js/` : un script par module + `data.js` (contenu), `config.js` (Supabase), `icons.js`, `socials.js`,
  `preloader.js`, `smooth.js`, `motion.js`
- `assets/` : polices, images, illustrations d'exemple, silhouettes de repli
- `supabase/` : scripts SQL
- `docs/` : documentation

## À remplacer avant la mise en ligne
Les projets, les illustrations des expertises, les années d'expérience, les postes, l'e-mail
et les liens des réseaux sont des **exemples**.
