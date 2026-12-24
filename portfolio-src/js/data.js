/* ==========================================================
   DONNÉES DU SITE
   Pour l'instant : exemples locaux.
   Le module Administration branchera ces données sur Supabase
   (projets, textes, réseaux…) sans changer l'affichage.
   ========================================================== */
window.MLT_DATA = {
  /* Utilisé dans l'e-mail de réponse */
  owner: { city: "", phone: "", whatsapp: "" },
  projects: [], /* ajoutés depuis admin.html */

  /* Mes expertises : le trois domaines */
  expertises: [
    {
      id: "web",
      number: "01",
      title: "Développement web",
      primary: true,
      tag: "",
      caption: "Sites, applications et plateformes",
      summary: "Je conçois et développe des sites, des applications et des plateformes numériques fiables, rapides et évolutives, pensés pour s'adapter à tous les écrans.",
      services: [
        "Sites web professionnels",
        "Applications web",
        "Plateformes numériques sur mesure",
        "Interfaces responsives : ordinateur, tablette et mobile",
        "Expériences web modernes et performantes"
      ],
      image: "assets/expertise/web.svg",
      alt: "Illustration d'un site web sur ordinateur et sur mobile, avec un éditeur de code"
    },
    {
      id: "graphisme",
      number: "02",
      title: "Design graphique",
      primary: false,
      tag: "",
      caption: "Identité visuelle et communication",
      summary: "Je donne une image claire et cohérente à votre activité : une identité visuelle reconnaissable et des supports qui communiquent avec justesse.",
      services: [
        "Création de logos",
        "Identité visuelle et branding",
        "Affiches et flyers publicitaires",
        "Visuels pour les réseaux sociaux",
        "Conception graphique et communication visuelle"
      ],
      image: "assets/expertise/graphic.svg",
      alt: "Illustration de la construction d'un logo, d'une affiche et d'une palette de couleurs"
    },
    {
      id: "uiux",
      number: "03",
      title: "UI/UX Design",
      primary: false,
      tag: "",
      caption: "Interfaces, parcours et prototypes",
      summary: "Je dessine des interfaces claires et des parcours fluides, validés par des maquettes et des prototypes avant même le développement.",
      services: [
        "Conception d'interfaces utilisateur",
        "Expérience utilisateur",
        "Maquettes et prototypes interactifs",
        "Architecture de l'information",
        "Parcours et ergonomie utilisateur"
      ],
      image: "assets/expertise/ux.svg",
      alt: "Illustration d'un parcours utilisateur reliant trois écrans de téléphone"
    }
  ],

  /* Mon expérience — tout est modifiable : textes, chiffre, parcours, photo.
     (exemples à remplacer ; l'administration écrira ces mêmes champs) */
  experience: {
    heading: "Expérience & parcours",
    intro: "Une pratique construite sur des projets réels : comprendre les besoins, concevoir avec précision, développer avec rigueur et livrer des solutions utiles.",
    years: 3,
    yearsPlus: true,
    yearsLabel: "ans",
    photo: "assets/img/mohamed-cutout-full.webp",
    photoAlt: "Portrait de Mohamed Lamine Touré en costume gris",
    roles: [
      { id: "r1", role: "Développeur full-stack", organization: "Travail indépendant", place: "Guinée", period: "2023 – aujourd'hui", description: "Conception et développement de sites et d'applications web, de la maquette à la mise en ligne.", logo: "" },
    ]
  },

  /* Témoignages : liste vide tant qu'aucun avis n'est publié.
     Les champs reprennent ceux de la future table Supabase :
     { id, full_name, profession, service, message, avatar_url, admin_reply } */
  testimonials: [],

  /* Réseaux sociaux : liens d'exemple (racines des sites) à remplacer dans l'admin.
     icon = nom d'icône (voir js/icons.js) */
  socials: [
    { id: "whatsapp",  label: "WhatsApp",  url: "https://wa.me/",               icon: "whatsapp",  visible: true },
    { id: "github",    label: "GitHub",    url: "https://github.com/",          icon: "github",    visible: true },
    { id: "linkedin",  label: "LinkedIn",  url: "https://www.linkedin.com/",    icon: "linkedin",  visible: true },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/",   icon: "instagram", visible: true }
  ],

  /* Section « Ouvert aux missions freelance » */
  open: {
    titleTop: "Ouvert aux",
    titleBottom: "missions freelance",
    lead: "Je suis disponible pour de nouvelles missions : sites web, applications et identité visuelle. Retrouvez-moi sur les réseaux ou écrivez-moi directement."
  },

  /* Contact (modifiable dans l'admin) */
  contact: {
    email: "contact@exemple.com",
    intro: "Un projet, une question, une idée ? Écrivez-moi directement ici : je lis chaque message et je réponds personnellement."
  },

  /* Bandeau des langages et technologies (entre le haut de page et les projets)
     icon : clé d'une icône de js/tech-icons.js — seule l'icône est affichée */
  marquee: [
    { name: "HTML",        icon: "html5" },
    { name: "CSS",         icon: "css" },
    { name: "JavaScript",  icon: "javascript" },
    { name: "TypeScript",  icon: "typescript" },
    { name: "React",       icon: "react" },
    { name: "Node.js",     icon: "nodedotjs" },
    { name: "PHP",         icon: "php" },
    { name: "MySQL",       icon: "mysql" },
    { name: "Python",      icon: "python" },
    { name: "Java",        icon: "openjdk" },
    { name: "Spring Boot", icon: "springboot" },
    { name: "Kotlin",      icon: "kotlin" },
    { name: "Git",         icon: "git" }
  ]};
