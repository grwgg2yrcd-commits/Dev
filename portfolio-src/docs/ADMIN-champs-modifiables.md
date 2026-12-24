# Champs modifiables depuis l'administration

Tout le contenu affiché par le site est lu dans `js/data.js` (objet `MLT_DATA`).
Le module Administration remplacera cette source par la base Supabase :
l'affichage ne change pas, seuls les champs ci-dessous seront modifiables.

## Projets (`projects[]`)
`title`, `image`, `alt`. L'ordre de la liste est l'ordre du carrousel.

## Mes expertises (`expertises[]`)
`number`, `title`, `primary` (spécialité principale), `tag`, `caption`, `summary`,
`services[]` (liste des prestations), `image`, `alt`.

## Mon expérience (`experience`)
| Champ | Rôle |
|---|---|
| `heading` | Titre de la section |
| `intro` | Paragraphe de présentation |
| `years` / `yearsPlus` / `yearsLabel` | Compteur d'années (chiffre, « + » oui/non, mot affiché) |
| `photo` / `photoAlt` | Photo détourée (PNG ou WebP transparent) et texte alternatif |
| `roles[]` | Parcours : `role`, `organization`, `place`, `period`, `description`, `logo` |

Si `years` est vide le compteur disparaît, si `roles` est vide le panneau disparaît,
si `photo` est vide la photo disparaît.

## Témoignages (`testimonials[]`)
`full_name`, `profession`, `service`, `message`, `avatar_url`, `admin_reply`.
Liste vide = état vide sobre (aucun faux avis). Sans photo : silhouette de repli.

## Réseaux sociaux (`socials[]`)
`label`, `url`, `icon` (whatsapp, github, linkedin, instagram, facebook, tiktok, youtube, x,
telegram, email, website, phone, behance), `visible`. Liste unique utilisée par le menu,
la section « missions freelance » et le pied de page.

## Missions freelance (`open`)
`titleTop`, `titleBottom`, `lead`.

## Contact (`contact`)
`email`, `intro`. Les messages reçus arrivent dans la table `contact_messages`.

## Bandeau des langages (`marquee[]`)
`name` (ex. « Python », sert d'infobulle), `icon` (clé de l'icône dans `js/tech-icons.js`, ex. « python »). Seule l'icône est affichée, dans les couleurs du site.
