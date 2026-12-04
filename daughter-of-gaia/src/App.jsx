import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import {
  ChevronLeft, ChevronRight, ChevronDown, ArrowRight, ArrowLeft, Mail, Phone, MapPin,
  Users, Lock, LogOut, Loader2, Plus, Minus, Eye, EyeOff, CalendarDays, X, MessageCircle,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════
   PHOTOS DU DOMAINE
   Photos professionnelles du domaine (shooting de novembre 2026),
   servies depuis /public/images.
   ═══════════════════════════════════════════════════════════ */
const P_OUVERTURE = "/images/ouverture-cheval-bar.jpg";
const P_DOMAINE = "/images/domaine-espace-couvert-jardin.jpg";
const P_DOMAINE_SALON = "/images/domaine-salon-jardin.jpg";
const P_GRANDE_JARDIN = "/images/grande-jardin-pas-japonais.jpg";
const P_GRANDE_SOIR = "/images/grande-espace-couvert-soir.jpg";
const P_HISTOIRE = "/images/histoire-cheval-contre-jour.jpg";
const P_REFUGE = "/images/refuge-cheval-pie-galop.jpg";
const P_REFUGE_TEL = "/images/refuge-tel-deux-chevaux.jpg";
const P_G_BOXES = "/images/galerie-boxes.jpg";
const P_G_PALMIER = "/images/galerie-palmier-bougainvilliers.jpg";
const P_G_PALMIER_JARDIN = "/images/galerie-palmier-jardin.jpg";
const P_G_PALMIER_CIEL = "/images/galerie-palmier-ciel.jpg";
const P_G_JARDIN_LUNE = "/images/galerie-jardin-lune.jpg";
const P_G_TERRASSE = "/images/galerie-terrasse-suspension.jpg";
const P_G_CHEVAL_TERRASSE = "/images/galerie-cheval-terrasse.jpg";
const P_G_ALLEE = "/images/galerie-allee-cheval.jpg";
const P_G_COUPE = "/images/galerie-coupe-bois.jpg";
const P_G_CHEVAUX_BOIS = "/images/galerie-chevaux-de-bois.jpg";
const P_G_BAR = "/images/galerie-bar-soir.jpg";
const P_G_BAR_TEL = "/images/galerie-tel-bar-soir.jpg";
const P_G_CHEVAUX_COUVERT = "/images/galerie-chevaux-espace-couvert.jpg";


const V_HERO = "/images/tournage-hero.jpg";
const V_PERGOLA = "/images/pergola.jpg";
const V_PISCINE = "/images/piscine.jpg";
const V_JARDIN_V = "/images/jardin-bougainvilliers.jpg";
const V_PALMIERS = "/images/palmiers.jpg";
const V_SALON = "/images/salon.jpg";

/* Visite privée (/visite) : photos du shooting professionnel, rangées par
   espace et désignées par leur numéro de prise de vue. Chacune existe en
   800 px pour le défilement et en 1600 px pour le plein écran. Aucune
   photo de la maison : elle reste réservée aux tournages. */
const VISITE = [
  { id: "arrivee", photos: ["046", "016", "191", "202", "187", "181", "189"] },
  { id: "exterieurs", photos: ["003", "014", "025", "033", "030", "048", "244", "249"] },
  { id: "terrasse", photos: ["004", "010", "055", "206", "216", "219", "228"] },
  { id: "interieur", photos: ["270", "135", "151", "155", "264", "276", "259"] },
  { id: "cuisine", photos: ["288", "289", "290", "291"] },
  { id: "sanitaires", photos: ["159", "166", "173", "175", "169", "170"] },
  { id: "chevaux", photos: ["085", "081", "091", "110", "112", "117", "129", "104"] },
];
const vPhoto = (n, hd = false) => `/images/visite/v${n}${hd ? "-hd" : ""}.jpg`;
const P_VISITE_HERO = vPhoto("206", true);

const DECOR_IMG = [
  { src: V_PERGOLA,  pos: "center 55%" },
  { src: V_PISCINE,  pos: "center 45%" },
  { src: V_JARDIN_V, pos: "center 40%" },
  { src: V_PALMIERS, pos: "center 50%" },
  { src: V_SALON,    pos: "center 45%" },
];

/* ═══════════════════════════════════════════════════════════
   ACCENTS DE TEXTE
   Le sable reste le seul fond du site. Ces deux variantes des
   couleurs de la charte existent pour le contraste, rien de plus.
   ═══════════════════════════════════════════════════════════ */

/* Accents de texte. Le terracotta de marque (#B5654A) tombe à 3,38:1
   sur le sable : illisible aux tailles de 9 et 10 pixels où il servait.
   Ces deux variantes passent la norme et alternent d'une section à
   l'autre, ce qui donne au passage sa couleur à la page. */
const A_TERRE = "#97543E";
const A_OLIVE = "#626A4E";
/* Texte courant : l'encre de la charte (#2B2118) posée à 85 % sur le sable.
   Un ton plus foncé que l'ancien #5a4f42, pour la lecture sur téléphone. */
const C_TEXTE = "#483E34";
/* Date déjà réservée dans le calendrier public (même brun que le filet des champs). */
const C_RESERVE = "#8C816D";

const MOIS = {
  fr: ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
};
const JOURS = { fr: ["L","M","M","J","V","S","D"], en: ["M","T","W","T","F","S","S"] };
/* Le code propriétaire n'est plus ici : il vivait en clair dans le fichier
   téléchargé par chaque visiteur, donc lisible par tous. Il est désormais
   une variable d'environnement sur le serveur, comparée dans /api/dates. */
const API_DATES = "/api/dates";

/* ─── Adresses des pages ───────────────────────────────────────────
   Chaque page a désormais sa propre adresse. Auparavant tout vivait
   sous « / » : la page tournages était introuvable par les moteurs de
   recherche et impossible à partager par un lien direct. */
const CHEMINS = { accueil: "/", tournages: "/tournages", visite: "/visite" };

function pageDepuisChemin(chemin) {
  const c = chemin.replace(/\/+$/, "");
  if (c === "/tournages") return "tournages";
  if (c === "/visite") return "visite";
  return "accueil";
}

/* Titre et description propres à chaque page : ce que Google affiche
   dans ses résultats et ce que montrent les aperçus de partage. */
const META = {
  accueil: {
    titre: "Daughter of Gaïa, lieu événementiel à Tunis près de La Marsa",
    description:
      "Domaine privé de 4 000 m² à La Soukra, tout près de La Marsa. Privatisation complète jusqu'à 100 invités, pour vos séminaires, anniversaires, brunchs et tournages.",
  },
  tournages: {
    titre: "Daughter of Gaïa, lieu de tournage à La Soukra près de Tunis",
    description:
      "Décor de tournage à 20 minutes de Tunis, avec des décors extérieurs variés, une maison entièrement filmable, une lumière naturelle toute la journée et des chevaux sur place.",
  },
  /* Page privée, envoyée par lien aux professionnels : jamais indexée. */
  visite: {
    titre: "Daughter of Gaïa, visite privée du domaine",
    description:
      "Le domaine espace par espace, en images. L'arrivée, le jardin, la terrasse couverte, l'intérieur, la cuisine, les sanitaires et le côté des chevaux.",
    prive: true,
  },
};

/* Relais d'acheminement du formulaire de devis.
   Une page statique ne peut pas expédier de courrier elle-même : la demande
   est transmise à ce service, qui la dépose dans la boîte du domaine.
   L'adresse figure déjà en clair dans le pied de page du site. */
const ADRESSE_DEVIS = "contact@daughterofgaia.com";
const RELAIS_DEVIS = `https://formsubmit.co/ajax/${ADRESSE_DEVIS}`;
/* Champ du formulaire de devis -> identifiant de l'element et de son message */
const ID_CHAMP = { date: "champ-date", name: "champ-nom", email: "champ-email", phone: "champ-tel", guests: "champ-invites", type: "champ-type" };

/* Palette : sable #EDE4D3 · blanc cassé #F6F1E7 · encre #2B2118
   olive #626A4E · terracotta #B5654A · ligne #C7B79A */

const T = {
fr: {
  hero: { sur: "Private Experiences \u00a0•\u00a0 By Reservation",
    sur1: "Private Experiences", sur2: "By Reservation", lieu: "Tunis",
    alt: "Un cheval alezan regarde par la fenêtre du bar de l'espace couvert",
    accroche: "Un domaine privé où la ville disparaît",
    description: "Réceptions privées, événements professionnels et expériences exclusives, aux portes de La Soukra.",
    btn1: "Découvrir le domaine", btn2: "Demander un devis" },
  nav: { domaine: "Le domaine", histoire: "Histoire", experiences: "Expériences", galerie: "Galerie",
    refuge: "Le refuge", tournages: "Tournages", dispo: "Disponibilités", devis: "Devis",
    menu: "Menu", ouvrirMenu: "Ouvrir le menu", fermerMenu: "Fermer le menu" },
  mission: { titre: "Bien plus qu'un lieu de réception. Un refuge vivant où chaque expérience contribue à une histoire plus grande.",
    texte: "En choisissant Daughter of Gaïa, vous participez directement au bien-être des animaux recueillis sur le domaine et à la pérennité de ce lieu singulier." },
  valeurs: [
    { t: "Une évasion aux portes de la ville", d: "À l'entrée de La Soukra, à proximité immédiate de La Marsa, Daughter of Gaïa offre le sentiment d'être à des kilomètres de la ville, sans jamais s'en éloigner." },
    { t: "Respect du vivant", d: "Chaque décision est pensée dans le respect des animaux, de la nature et de l'équilibre du lieu." },
    { t: "Des animaux sauvés et accueillis", d: "Certains chevaux ont trouvé refuge à Daughter of Gaïa, d'autres y ont vu le jour. Tous y grandissent et évoluent dans un environnement où leur bien-être et leur tranquillité sont une priorité." },
    { t: "Un domaine entièrement privatisable", d: "Chaque réservation vous offre l'exclusivité du domaine, pour vivre pleinement votre événement." },
  ],
  domaine: { eyebrow: "Le domaine", titre: "4 000 m² où la ville disparaît",
    texte: "Une propriété privée où la nature occupe toute sa place. Des espaces pensés pour recevoir, dans un environnement qui se prête aussi bien aux événements professionnels qu'aux célébrations privées.",
    citation: "Un domaine où la nature et l'art de recevoir se rencontrent.",
    alt: "L'espace couvert au milieu du jardin, sous les arbres",
    alt2: "Le salon de jardin orangé autour du feu, devant le bar et l'espace couvert" },
  grandesPhotos: { jardin: "Le jardin et ses pas japonais, jusqu'à l'espace couvert", soir: "L'espace couvert éclairé à la tombée du jour" },
  espaces: [
    { t: "Le domaine", v: "4 000 m²" }, { t: "Espace aménagé", v: "650 m²" },
    { t: "Espace couvert", v: "135 m²" }, { t: "Capacité d'accueil", v: "100 invités" },
    { t: "Parking privé", v: "40 voitures" }, { t: "Sauvés ou nés au\u00a0domaine", v: "7 chevaux" },
  ],
  espacesNote: "Au cœur d'un domaine privé de 4 000 m², Daughter of Gaïa dévoile 650 m² d'espaces extérieurs aménagés, prolongés par 135 m² couverts comprenant une terrasse ouverte de 70 m², un espace intérieur de 45 m² et une cuisine de 20 m². Un cadre où intérieur et extérieur se rencontrent naturellement, pour accueillir des événements dans une atmosphère singulière.",
  histoire: { eyebrow: "L'histoire", titre: "Avant d'être un lieu,\nune conviction",
    p0: "Daughter of Gaïa est né d'un attachement profond à la nature et aux animaux, et de l'envie de créer un lieu où les rencontres et les célébrations trouvent leur place dans cet environnement.",
    p1: "Son nom s'inspire de Gaïa, déesse de la Terre dans la mythologie grecque, symbole de vie et de nature. Une philosophie qui guide chaque choix, du respect des animaux à la manière d'imaginer les événements.",
    p2: "Certains animaux y ont trouvé refuge, d'autres y sont nés. Tous font partie de l'histoire du domaine et de ce qui le rend si particulier.",
    p3: "Chaque espace a été imaginé avec cette même attention, pour accueillir des événements dans un cadre singulier tout en préservant l'équilibre et la tranquillité du lieu.",
    citation: "There are places you visit. And there are places you feel.",
    alt: "Un cheval gris à contre-jour, les yeux fermés, aperçu à travers les lauriers" },
  experiences: { eyebrow: "Expériences", titre: "Ce que le domaine accueille", bientot: "bientôt",
    note: "Les événements en journée sont privilégiés, afin de préserver la tranquillité des animaux et du voisinage." },
  prestations: [
    { t: "Lancements de produits & de marques", d: "Un écrin naturel qui met votre marque en valeur, avec le jardin pour scénographie." },
    { t: "Événements corporate", d: "Séminaires, journées d'équipe et réceptions d'entreprise dans un cadre naturel et singulier, propice aux rencontres et aux échanges." },
    { t: "Anniversaires", d: "Une célébration privée, en petit comité, avec la nature pour décor." },
    { t: "Événements enfants", d: "Un grand terrain, de la verdure, et des animaux à observer respectueusement." },
    { t: "Baby showers", d: "Un moment doux et intimiste, au jardin ou sous la terrasse couverte." },
    { t: "Brunchs privés", d: "Cuisine équipée et terrasse. Tout est là pour recevoir en toute liberté." },
    { t: "Table d'hôte", d: "Une longue table dressée pour un repas partagé au rythme du domaine, entourée d'animaux en liberté et du chant des oiseaux." },
    { t: "Shootings photo & vidéo", d: "Lumière naturelle, décors variés, présence animale. Un terrain de jeu pour les créatifs." },
    { t: "Tournages de films", d: "Décors multiples en extérieur, une maison entièrement filmable, et de la lumière naturelle toute la journée." },
    { t: "Mariages intimistes", d: "Petits mariages et événements liés au mariage.", soon: true },
  ],
  appel: { eyebrow: "Tournages & production", titre: "Une maison privée, réservée aux tournages.",
    texte: "Elle s'ajoute au domaine et à ses chevaux pour accueillir les productions, avec ses intérieurs de caractère, sa piscine, ses jardins et sa pergola, entièrement filmables.",
    lien: "Découvrir la page tournages" },
  bandeau: ["Respect du vivant", "Animaux sauvés", "Nature préservée", "Domaine privatisable", "Sur réservation"],
  galerie: { eyebrow: "Galerie", titre: "Le domaine en images", faire: "Faites défiler",
    suivante: "Photo suivante", precedente: "Photo précédente",
    legendes: ["Un cheval au bout de l'allée", "Un palmier entre les bougainvilliers", "Un cheval traverse la terrasse de l'espace couvert",
      "Un palmier veille sur le jardin et son salon", "La terrasse et sa grande suspension", "Ils sont chez eux, à la porte de leurs boxes",
      "Le bar, le soir", "Un palmier vu d'en bas, sur le ciel bleu", "Chevaux de bois à la fenêtre du salon",
      "Une coupe sculptée posée sur le bois", "Le jardin la nuit, sous la lune", "Un cheval alezan et un cheval gris devant l'espace couvert"] },
  refuge: { eyebrow: "Le refuge", titre: "Leur maison, avant tout.",
    p1: "Daughter of Gaïa est aussi un refuge pour les chevaux, les chiens et les autres animaux qui y vivent. Certains ont été recueillis et soignés, d'autres y ont vu le jour. Chacun a son histoire et tous partagent aujourd'hui un environnement où leur bien-être est une priorité.",
    p2: "Au fil du temps, plusieurs chevaux ont retrouvé un nouveau foyer après avoir été remis sur pied. D'autres continuent de vivre paisiblement sur le domaine, à leur propre rythme.",
    principes: "Les événements s'organisent dans le respect de leur tranquillité, avec quelques principes essentiels.",
    liste: ["Rencontres laissées à leur initiative", "Observation respectueuse, à distance", "Niveaux sonores et horaires encadrés", "Espaces de repos préservés"],
    alt: "Un cheval pie au galop dans le paddock",
    altTel: "Un cheval alezan et un cheval gris côte à côte dans le paddock" },
  dispo: { eyebrow: "Disponibilités", titre: "Vérifiez la disponibilité du domaine",
    libre: "Disponible", reservee: "Déjà réservée",
    note: "Sélectionnez une date libre, elle s'ajoute à votre demande de devis. Nous confirmons ensuite la réservation avec vous." },
  devis: { eyebrow: "Demande de devis", titre: "Parlez-nous\nde votre projet",
    texte: "Chaque événement est étudié individuellement. Décrivez-nous ce que vous imaginez, nous revenons vers vous avec une proposition adaptée.",
    date: "Date souhaitée", datePh: "Sélectionnez une date dans le calendrier",
    dateModifier: "modifier la date", nom: "Nom", email: "Email",
    tel: "Téléphone", invites: "Invités", type: "Type d'expérience", typePh: "Choisissez une expérience", autre: "Autre",
    manque: { date: "Merci de choisir une date dans le calendrier.", nom: "Merci d'indiquer votre nom.",
      email: "Merci d'indiquer votre adresse e-mail.", emailFormat: "Cette adresse e-mail semble incomplète.",
      tel: "Merci d'indiquer votre numéro de téléphone.", telFormat: "Ce numéro semble incomplet.",
      invites: "Merci d'indiquer le nombre d'invités.", type: "Merci de choisir un type d'expérience." },
    manqueResume: "Il manque quelques informations pour envoyer votre demande.", projet: "Votre projet",
    projetPh: "Horaires envisagés, ambiance recherchée, besoins particuliers…", envoyer: "Envoyer ma demande",
    envoiEnCours: "Envoi en cours…",
    erreur: "L'envoi a rencontré un incident. Réessayez, ou écrivez-nous directement à",
    merci: "Merci.", confirm1: "Votre demande a bien été transmise", confirm2: "pour le",
    confirm3: "Nous revenons vers vous rapidement avec une proposition personnalisée." },
  faqT: { eyebrow: "Questions fréquentes", titre: "Bon à savoir" },
  faq: [
    { q: "Quelle est la capacité maximale du domaine\u00a0?", r: "Daughter of Gaïa peut accueillir jusqu'à 100 invités, selon la nature de votre événement et la configuration des espaces." },
    { q: "Le domaine est-il entièrement privatisé\u00a0?", r: "Oui, les espaces de réception sont exclusivement réservés à vous et à vos invités pendant toute la durée de votre événement." },
    { q: "Peut-on choisir son propre traiteur\u00a0?", r: "Vous êtes libre de choisir votre traiteur. Nous pouvons également vous recommander des professionnels de confiance, sélectionnés pour la qualité de leurs prestations." },
    { q: "Que se passe-t-il en cas de pluie\u00a0?", r: "Daughter of Gaïa dispose d'espaces intérieurs et d'une terrasse couverte permettant d'adapter certaines réceptions aux conditions météorologiques. Si votre événement est principalement prévu en extérieur et que la météo ne permet pas de le maintenir dans les conditions souhaitées, nous pourrons convenir ensemble d'une nouvelle date, sous réserve des disponibilités du domaine." },
    { q: "Peut-on visiter le domaine avant de réserver\u00a0?", r: "Avec plaisir. Nous vous accueillons sur rendez-vous pour vous faire découvrir les espaces et échanger autour de votre projet." },
    { q: "Quels sont les horaires autorisés\u00a0?", r: "Les horaires sont définis ensemble lors de la préparation de votre événement. Certaines restrictions sonores s'appliquent en soirée, dans le respect des habitants du domaine et du voisinage." },
    { q: "Les enfants sont-ils les bienvenus\u00a0?", r: "Bien entendu. Daughter of Gaïa offre un cadre naturel propice à l'émerveillement et à la découverte, pour les petits comme pour les grands. Les enfants doivent toutefois rester sous la surveillance de leurs accompagnateurs." },
    { q: "Peut-on approcher les animaux\u00a0?", r: "Les animaux font partie intégrante de la vie du domaine. Vous pourrez les observer et, lorsque les conditions le permettent, les approcher avec l'accord de notre équipe, dans le respect de leur bien-être et de leur tranquillité." },
    { q: "Le mobilier est-il inclus\u00a0?", r: "Le mobilier existant du domaine, comprenant sept chaises et les assises aménagées autour du foyer extérieur, est inclus dans la privatisation. Le mobilier événementiel complémentaire (tables, chaises, mange-\u2060debout, etc.) est à prévoir par vos soins, selon la configuration et l'ambiance souhaitées pour votre événement." },
    { q: "Disposez-vous d'un parking\u00a0?", r: "Des espaces de stationnement sont à disposition. Les modalités d'accès et de stationnement vous seront communiquées lors de la préparation de votre événement." },
    { q: "Quelles sont les conditions de réservation\u00a0?", r: "Chaque demande fait l'objet d'une proposition personnalisée. Les modalités de confirmation, de paiement, de report et d'annulation vous sont communiquées lors de l'établissement de votre devis." },
    { q: "La maison fait-elle partie du lieu de réception\u00a0?", r: "La maison et ses décors sont réservés aux tournages et aux prises de vue. Les événements privés se tiennent dans le jardin, la terrasse et l'espace couvert du domaine." },
  ],
  contact: { sur: "Private Experiences \u00a0•\u00a0 By Reservation",
    acces: "Domaine privé, accessible uniquement sur réservation confirmée.", devis: "Demander un devis", admin: "Espace propriétaire" },
  visite: {
    sur: "Visite privée",
    titre: "Le domaine, espace par espace",
    accroche: "Une visite en images réservée aux professionnels, pour découvrir chaque lieu avant de venir sur place.",
    btn: "Commencer la visite",
    introT: "Tout ce qui vous attend sur place, en un regard.",
    intro: "Daughter of Gaïa accueille un seul événement à la fois. Voici les espaces mis à votre disposition, de l'arrivée jusqu'au côté des chevaux.",
    chiffres: [
      { v: "4\u00a0000\u00a0m²", t: "de domaine privé" },
      { v: "100", t: "invités au maximum" },
      { v: "70\u00a0m²", t: "de terrasse couverte" },
      { v: "45\u00a0m²", t: "de salle intérieure" },
    ],
    chapitres: {
      arrivee: { nav: "Arrivée", titre: "L'arrivée et le parking",
        texte: "Un portail privé, une allée sous les arbres et un espace de stationnement à l'entrée du domaine. Vos invités arrivent au calme, loin de l'agitation de la ville.",
        reperes: ["Portail privé", "Stationnement sur place", "Allées éclairées le soir"],
        legendes: { "187": "L'espace de stationnement", "181": "L'espace de stationnement", "189": "L'espace de stationnement" } },
      exterieurs: { nav: "Jardin", titre: "Le jardin et les extérieurs",
        texte: "650\u00a0m² aménagés à l'ombre des arbres, une pelouse généreuse et un salon autour du foyer extérieur. Le cœur de vos réceptions en plein air, de jour comme de nuit.",
        reperes: ["650\u00a0m² aménagés", "Salon autour du foyer", "Lumière du soir"] },
      terrasse: { nav: "Terrasse", titre: "La terrasse couverte et le bar",
        texte: "Une terrasse couverte de 70\u00a0m², ouverte sur le jardin, avec son bar. Elle abrite vos invités du soleil comme de la pluie et prend toute sa chaleur à la tombée du jour.",
        reperes: ["70\u00a0m² couverts", "Bar", "Ouverte sur le jardin"] },
      interieur: { nav: "Intérieur", titre: "L'intérieur",
        texte: "Une salle de 45\u00a0m² aux larges baies vitrées, avec son comptoir d'accueil et une grande baie fixe ouverte sur les chevaux. Un espace chaleureux pour accueillir, servir ou se retrouver à l'abri.",
        reperes: ["45\u00a0m²", "Baies vitrées", "Comptoir d'accueil"],
        legendes: { "151": "La grande baie vitrée fixe, face aux chevaux", "155": "La baie vitrée et le comptoir d'accueil", "264": "Le comptoir d'accueil" } },
      cuisine: { nav: "Cuisine", titre: "La cuisine",
        texte: "Une cuisine de 20\u00a0m², entièrement équipée, reliée à la salle par un passe-plat. Tout y est pensé pour faciliter le travail de votre traiteur.",
        reperes: ["20\u00a0m²", "Entièrement équipée", "Passe-plat"],
        legendes: { "291": "Le passe-plat" } },
      sanitaires: { nav: "Sanitaires", titre: "Les sanitaires",
        texte: "Des sanitaires soignés, pensés avec le même souci du détail que le reste du domaine. Les tons caramel pour les femmes, le noir pour les hommes.",
        reperes: ["Espace femmes", "Espace hommes"],
        legendes: { "173": "Toilettes des femmes", "175": "Toilettes des femmes", "169": "Toilettes des hommes", "170": "Toilettes des hommes" } },
      chevaux: { nav: "Chevaux", titre: "Côté chevaux",
        texte: "Les chevaux recueillis vivent à quelques pas des espaces de réception. Vos invités les observent dans le respect de leur tranquillité, et les approchent lorsque notre équipe le permet.",
        reperes: ["7 chevaux", "Boxes et paddock"] },
    },
    photo: "photo", agrandir: "Agrandir la photo", fermer: "Fermer",
    prec: "Photo précédente", suiv: "Photo suivante",
    contactE: "Visite sur place",
    contactT: "Venez découvrir le domaine",
    contactP: "Nous vous accueillons sur rendez-vous pour vous faire découvrir les espaces et échanger autour de votre projet.",
    devis: "Demander un devis",
    whatsapp: "Écrire sur WhatsApp",
    whatsappMsg: "Bonjour, je viens de découvrir la visite du domaine Daughter of Gaïa et je souhaite en savoir plus.",
    retour: "Découvrir le site",
  },
  tournages: {
    sur: "Daughter of Gaïa \u00a0•\u00a0 Production",
    titre: "Un lieu à part, réservé aux tournages.",
    accroche: "Villa coloniale, piscine, jardins, pergola et chevaux en liberté. Plusieurs décors à quelques minutes de Tunis, distincts des espaces de réception.",
    btn: "Voir les décors",
    nav: { decors: "Les décors", maison: "La maison", pratique: "En pratique", domaine: "Le domaine", contact: "Contact" },
    introT: "Plusieurs univers sur un seul site, décors déjà en place.",
    intro: "Une villa coloniale à voûtes de brique, une piscine bordée d'arcades en pierre, une pergola ouverte sur le jardin, des palmiers, des bougainvilliers, et des chevaux qui vivent là et entrent naturellement dans le cadre. Un vocabulaire assez large pour jouer l'Andalousie, le Maghreb ou le Levant.",
    decorsE: "Repérage", decorsT: "Du jardin au séjour",
    maisonE: "La maison", maisonT: "Un décor à part entière, et une base pour vos équipes",
    maison1: "La maison est réservée aux productions et aux prises de vue. Elle se filme autant qu'elle s'utilise. Séjour sous voûte de brique posée à chevrons, sol en marbre, lustre en cristal, portes cintrées ouvrant sur le jardin. Un intérieur colonial complet, disponible pour vos plans comme pour vos besoins techniques.",
    maison2: "Elle accueille aussi vos loges, le maquillage, la régie, les repas d'équipe et le stockage du matériel, dans un espace couvert, climatisé et fermé, à quelques pas des décors extérieurs. Les tournages se déroulent en journée ; les nuitées se passent hors du domaine.",
    pratiqueE: "En pratique", pratiqueT: "Ce que le domaine vous apporte",
    pratiqueN: "Les tournages se déroulent en journée, afin de préserver la tranquillité des animaux et du voisinage. Chaque projet fait l'objet d'une visite technique préalable.",
    contactE: "Contact production", contactT: "Parlons de votre tournage.",
    contactP: "Envoyez-nous vos dates, la nature du projet et le nombre de personnes attendues. Nous organisons une visite technique et revenons vers vous avec une proposition.",
    retour: "Retour au domaine",
  },
  decors: [
    { n: "01", t: "Le salon de jardin sous la pergola", d: "Canapés en teck, four à pain en pierre, bougainvilliers en fleur, et des chevaux qui broutent à quelques mètres, dans le même plan. Les figurants à quatre pattes sont déjà sur place." },
    { n: "02", t: "La piscine et le bar extérieur", d: "Arcades en pierre, bar en brique, bassin turquoise. Plein sud, lumière franche du matin jusqu'en fin d'après-midi." },
    { n: "03", t: "Le jardin sous les bougainvilliers", d: "Un olivier centenaire, un mur de fleurs, des banquettes à l'ombre. Un décor plus intime, pour les plans rapprochés." },
    { n: "04", t: "La pelouse et les palmiers", d: "Un grand espace dégagé, praticable pour les travellings et l'installation du matériel, avec des ombres portées toute la journée." },
    { n: "05", t: "Le salon sous voûte de brique", d: "Plafond en brique posée à chevrons, lustre en cristal, sol en marbre, portes cintrées ouvrant sur la piscine. Un intérieur colonial d'époque, prêt à filmer." },
  ],
  atouts: [
    { t: "Lumière naturelle", d: "Orientation dégagée, horizon libre. Le soleil traverse le domaine du matin au soir." },
    { t: "Intérieur et extérieur", d: "Villa coloniale, jardin, piscine, pré et écuries. Plusieurs univers sur un seul site." },
    { t: "Chevaux sur place", d: "Des chevaux qui vivent sur le domaine, disponibles à l'image, déjà chez eux." },
    { t: "Accès", d: "À quelques minutes du centre de Tunis, à La Soukra." },
    { t: "Maison filmable", d: "Voûtes de brique, marbre et arcades. Un décor intérieur complet, doublé d'une base technique." },
    { t: "Privatisation totale", d: "Le domaine est réservé à une seule production à la fois. Le site entier est à vous." },
  ],
  admin: { titre: "Daughter of Gaïa · Administration", quitter: "Quitter", acces: "Accès réservé",
    code: "Entrez votre code", codePh: "Code d'accès", erreur: "Code incorrect.", ouvrir: "Ouvrir",
    dispo: "Disponibilités", bloquer: "Bloquer ou libérer une date",
    aide: "Cliquez sur une date pour la rendre indisponible. Cliquez à nouveau pour la libérer.",
    enreg: "enregistrement…", bloquees: "Dates bloquées", aucune: "Toutes les dates sont ouvertes.",
    afficher: "Afficher le code", masquer: "Masquer le code",
    verification: "Vérification…",
    erreurServeur: "Connexion au serveur impossible. Réessayez dans un instant.",
    erreurEnreg: "L'enregistrement a rencontré un incident. Vérifiez votre connexion et réessayez.",
    baseAbsente: "La base de données reste à configurer sur le serveur.",
    tropDeTentatives: "Trop de tentatives. Par sécurité, l'accès est suspendu pendant {min} min." },
},
en: {
  hero: { sur: "Private Experiences \u00a0•\u00a0 By Reservation",
    sur1: "Private Experiences", sur2: "By Reservation", lieu: "Tunis",
    alt: "A chestnut horse looking in through the bar window of the covered space",
    accroche: "A private estate where the city disappears",
    description: "Private receptions, corporate events and exclusive experiences, on the doorstep of La Soukra.",
    btn1: "Discover the estate", btn2: "Request a quote" },
  nav: { domaine: "The estate", histoire: "Story", experiences: "Experiences", galerie: "Gallery",
    refuge: "The sanctuary", tournages: "Filming", dispo: "Availability", devis: "Quote",
    menu: "Menu", ouvrirMenu: "Open menu", fermerMenu: "Close menu" },
  mission: { titre: "Far more than a venue. A living sanctuary where every experience contributes to a larger story.",
    texte: "By choosing Daughter of Gaïa, you contribute directly to the wellbeing of the animals taken in on the estate and to the lasting future of this singular place." },
  valeurs: [
    { t: "An escape at the city's edge", d: "At the entrance to La Soukra, right by La Marsa, Daughter of Gaïa gives the feeling of being miles from the city, without ever leaving it." },
    { t: "Respect for the living", d: "Every decision is made with the animals, the land and the balance of the place in mind." },
    { t: "Animals rescued and welcomed", d: "Some horses found refuge at Daughter of Gaïa, others were born here. All of them grow up and live in surroundings where their wellbeing and their peace come first." },
    { t: "An estate for exclusive hire", d: "Each booking gives you exclusive use of the estate, so you can live your event to the full." },
  ],
  domaine: { eyebrow: "The estate", titre: "4,000 m² where the city disappears",
    texte: "A private estate where nature has all the room it needs. Spaces designed for hosting, in a setting suited as much to professional events as to private celebrations.",
    citation: "An estate where nature and the art of hosting meet.",
    alt: "The covered space in the middle of the garden, under the trees",
    alt2: "The orange garden lounge around the fire, in front of the bar and the covered space" },
  grandesPhotos: { jardin: "The garden and its stepping stones, leading to the covered space", soir: "The covered space lit at dusk" },
  espaces: [
    { t: "The estate", v: "4 000 m²" }, { t: "Landscaped area", v: "650 m²" },
    { t: "Covered space", v: "135 m²" }, { t: "Guest capacity", v: "100 guests" },
    { t: "Private parking", v: "40 cars" }, { t: "Rescued or born on the\u00a0estate", v: "7 horses" },
  ],
  espacesNote: "At the heart of a 4,000 m² private estate, Daughter of Gaïa opens onto 650 m² of landscaped outdoor space, extended by 135 m² under cover, with a 70 m² open terrace, a 45 m² indoor room and a 20 m² kitchen. A setting where inside and outside meet naturally, to host events in an atmosphere of their own.",
  histoire: { eyebrow: "The story", titre: "Before it was a place,\nit was a conviction",
    p0: "Daughter of Gaïa was born of a deep attachment to nature and animals, and of the wish to create a place where gatherings and celebrations find their place within this setting.",
    p1: "Its name is inspired by Gaia, goddess of the Earth in Greek mythology, a symbol of life and nature. A philosophy that guides every choice, from respect for the animals to the way events are imagined.",
    p2: "Some animals found refuge here, others were born here. All of them are part of the estate's story and of what makes it so special.",
    p3: "Every space was designed with the same care, to host events in a distinctive setting while preserving the balance and tranquillity of the place.",
    citation: "There are places you visit. And there are places you feel.",
    alt: "A grey horse against the light, eyes closed, seen through the oleanders" },
  experiences: { eyebrow: "Experiences", titre: "What the estate hosts", bientot: "soon",
    note: "Daytime events are favoured, to preserve the peace of the animals and of the neighbourhood." },
  prestations: [
    { t: "Product & brand launches", d: "A natural setting that puts your brand forward, with the garden as its stage." },
    { t: "Corporate events", d: "Seminars, team days and corporate receptions in a natural, distinctive setting, ideal for meeting and exchanging ideas." },
    { t: "Birthdays", d: "A private celebration, in small numbers, with nature as the backdrop." },
    { t: "Children's events", d: "Open ground, greenery, and animals to observe respectfully." },
    { t: "Baby showers", d: "A gentle, intimate moment, in the garden or under the covered terrace." },
    { t: "Private brunches", d: "Fitted kitchen and terrace. Everything is here to host with ease." },
    { t: "Table d'hôte", d: "One long table set for a shared meal at the estate's own pace, surrounded by free-roaming animals and birdsong." },
    { t: "Photo & video shoots", d: "Natural light, varied settings, animals on site. A playground for creatives." },
    { t: "Film shoots", d: "Multiple outdoor locations, a house you can film throughout, and natural light all day long." },
    { t: "Intimate weddings", d: "Small weddings and wedding-related events.", soon: true },
  ],
  appel: { eyebrow: "Filming & production", titre: "A private house, reserved for filming.",
    texte: "It joins the estate and its horses to welcome productions, with characterful interiors, a pool, gardens and a pergola, all ready to film.",
    lien: "See the filming page" },
  bandeau: ["Respect for the living", "Rescued animals", "Protected nature", "Exclusive hire", "By reservation"],
  galerie: { eyebrow: "Gallery", titre: "The estate in pictures", faire: "Scroll across",
    suivante: "Next photo", precedente: "Previous photo",
    legendes: ["A horse at the end of the path", "A palm tree among the bougainvillea", "A horse crossing the terrace of the covered space",
      "A palm tree watching over the garden and its lounge", "The terrace and its large pendant light", "They are at home, at the doors of their stalls",
      "The bar at night", "A palm tree seen from below against the blue sky", "Wooden horses in the lounge window",
      "A carved bowl resting on wood", "The garden at night, under the moon", "A chestnut horse and a grey horse in front of the covered space"] },
  refuge: { eyebrow: "The sanctuary", titre: "Their home, above all.",
    p1: "Daughter of Gaïa is also a sanctuary for the horses, dogs and other animals that live here. Some were taken in and cared for, others were born here. Each has its own story, and all of them now share surroundings where their wellbeing comes first.",
    p2: "Over time, several horses have found a new home once back on their feet. Others continue to live peacefully on the estate, at their own pace.",
    principes: "Events are organised with respect for their peace, following a few essential principles.",
    liste: ["Encounters left to their initiative", "Respectful observation, from a distance", "Sound levels and hours kept in check", "Resting areas preserved"],
    alt: "A piebald horse galloping in the paddock",
    altTel: "A chestnut horse and a grey horse side by side in the paddock" },
  dispo: { eyebrow: "Availability", titre: "Check the estate's availability",
    libre: "Available", reservee: "Already booked",
    note: "Select an available date and it is added to your quote request. We then confirm the booking with you." },
  devis: { eyebrow: "Request a quote", titre: "Tell us\nabout your project",
    texte: "Every event is considered individually. Describe what you have in mind and we will come back to you with a tailored proposal.",
    date: "Preferred date", datePh: "Select a date in the calendar",
    dateModifier: "change the date", nom: "Name", email: "Email",
    tel: "Phone", invites: "Guests", type: "Type of experience", typePh: "Choose an experience", autre: "Other",
    manque: { date: "Please choose a date in the calendar.", nom: "Please enter your name.",
      email: "Please enter your email address.", emailFormat: "This email address looks incomplete.",
      tel: "Please enter your phone number.", telFormat: "This number looks incomplete.",
      invites: "Please enter the number of guests.", type: "Please choose a type of experience." },
    manqueResume: "A few details are missing to send your request.", projet: "Your project",
    projetPh: "Timings, atmosphere, particular requirements…", envoyer: "Send my request",
    envoiEnCours: "Sending…",
    erreur: "Something interrupted the sending. Please try again, or write to us directly at",
    merci: "Thank you.", confirm1: "Your request has been sent", confirm2: "for",
    confirm3: "We will come back to you shortly with a personalised proposal." },
  faqT: { eyebrow: "Frequently asked", titre: "Good to know" },
  faq: [
    { q: "What is the estate's maximum capacity?", r: "Daughter of Gaïa can welcome up to 100 guests, depending on the nature of your event and how the spaces are arranged." },
    { q: "Is the estate fully private?", r: "Yes, the reception spaces are reserved exclusively for you and your guests for the entire duration of your event." },
    { q: "Can we choose our own caterer?", r: "You are free to choose your caterer. We can also recommend trusted professionals, selected for the quality of their service." },
    { q: "What happens if it rains?", r: "Daughter of Gaïa has indoor spaces and a covered terrace, so some receptions can be adapted to the weather. If your event is mainly planned outdoors and the weather does not allow it to go ahead as you wish, we can agree on a new date together, subject to the estate's availability." },
    { q: "Can we visit the estate before booking?", r: "With pleasure. We welcome you by appointment to show you the spaces and talk through your project." },
    { q: "What hours are allowed?", r: "Hours are agreed together while preparing your event. Some noise restrictions apply in the evening, out of respect for the estate's residents and the neighbourhood." },
    { q: "Are children welcome?", r: "Of course. Daughter of Gaïa offers a natural setting full of wonder and discovery, for young and old alike. Children must, however, remain under the supervision of the adults accompanying them." },
    { q: "Can we approach the animals?", r: "The animals are an integral part of life on the estate. You can observe them and, when conditions allow, approach them with our team's agreement, with respect for their wellbeing and their quiet." },
    { q: "Is furniture included?", r: "The estate's existing furniture, including seven chairs and the seating arranged around the outdoor fire pit, is included in the private hire. Additional event furniture (tables, chairs, high tables, etc.) is to be provided by you, according to the layout and atmosphere you want for your event." },
    { q: "Is there parking?", r: "Parking spaces are available. Access and parking arrangements will be shared with you while preparing your event." },
    { q: "What are the booking conditions?", r: "Each request receives a personalised proposal. The terms of confirmation, payment, postponement and cancellation are shared with you when your quote is drawn up." },
    { q: "Is the house part of the event venue?", r: "The house and its locations are reserved for filming and photo shoots. Private events take place in the estate's garden, terrace and covered area." },
  ],
  contact: { sur: "Private Experiences \u00a0•\u00a0 By Reservation",
    acces: "Private estate, accessible only with a confirmed reservation.", devis: "Request a quote", admin: "Owner access" },
  visite: {
    sur: "Private tour",
    titre: "The estate, space by space",
    accroche: "A tour in pictures for professionals, to discover each space before you visit in person.",
    btn: "Start the tour",
    introT: "Everything that awaits you on site, at a glance.",
    intro: "Daughter of Gaïa hosts one event at a time. Here are the spaces at your disposal, from the arrival to the horses' side.",
    chiffres: [
      { v: "4,000\u00a0m²", t: "of private estate" },
      { v: "100", t: "guests at most" },
      { v: "70\u00a0m²", t: "of covered terrace" },
      { v: "45\u00a0m²", t: "indoor room" },
    ],
    chapitres: {
      arrivee: { nav: "Arrival", titre: "Arrival and parking",
        texte: "A private gate, a tree-lined drive and parking at the entrance to the estate. Your guests arrive in calm, far from the bustle of the city.",
        reperes: ["Private gate", "Parking on site", "Paths lit at night"],
        legendes: { "187": "Parking area", "181": "Parking area", "189": "Parking area" } },
      exterieurs: { nav: "Garden", titre: "The garden and outdoor spaces",
        texte: "650\u00a0m² laid out in the shade of the trees, a generous lawn and a lounge around the outdoor fire pit. The heart of your open-air receptions, by day and by night.",
        reperes: ["650\u00a0m² laid out", "Lounge around the fire pit", "Evening light"] },
      terrasse: { nav: "Terrace", titre: "The covered terrace and the bar",
        texte: "A 70\u00a0m² covered terrace opening onto the garden, with its bar. It shelters your guests from sun and rain alike, and takes on all its warmth as night falls.",
        reperes: ["70\u00a0m² covered", "Bar", "Open to the garden"] },
      interieur: { nav: "Indoors", titre: "Indoors",
        texte: "A 45\u00a0m² room with wide bay windows, its reception counter and a large fixed window looking out onto the horses. A warm space to welcome, serve or gather under cover.",
        reperes: ["45\u00a0m²", "Bay windows", "Reception counter"],
        legendes: { "151": "The large fixed window, facing the horses", "155": "The bay window and the reception counter", "264": "The reception counter" } },
      cuisine: { nav: "Kitchen", titre: "The kitchen",
        texte: "A fully equipped 20\u00a0m² kitchen, linked to the room by a pass-through. Everything is designed to make your caterer's work easier.",
        reperes: ["20\u00a0m²", "Fully equipped", "Pass-through"],
        legendes: { "291": "The pass-through" } },
      sanitaires: { nav: "Restrooms", titre: "The restrooms",
        texte: "Restrooms designed with the same attention to detail as the rest of the estate. Caramel tones for women, black for men.",
        reperes: ["Women's area", "Men's area"],
        legendes: { "173": "Women's restroom", "175": "Women's restroom", "169": "Men's restroom", "170": "Men's restroom" } },
      chevaux: { nav: "Horses", titre: "The horses' side",
        texte: "The rescued horses live a few steps from the reception spaces. Your guests watch them with respect for their quiet, and approach them when our team allows.",
        reperes: ["7 horses", "Stables and paddock"] },
    },
    photo: "photo", agrandir: "Enlarge the photo", fermer: "Close",
    prec: "Previous photo", suiv: "Next photo",
    contactE: "Visit in person",
    contactT: "Come and discover the estate",
    contactP: "We welcome you by appointment to show you the spaces and talk through your project.",
    devis: "Request a quote",
    whatsapp: "Message us on WhatsApp",
    whatsappMsg: "Hello, I have just seen the Daughter of Gaïa estate tour and would like to know more.",
    retour: "Discover the website",
  },
  tournages: {
    sur: "Daughter of Gaïa \u00a0•\u00a0 Production",
    titre: "A place apart, reserved for filming.",
    accroche: "Colonial villa, pool, gardens, pergola and free-roaming horses. Several locations minutes from Tunis, separate from the event spaces.",
    btn: "See the locations",
    nav: { decors: "Locations", maison: "The house", pratique: "Practical", domaine: "The estate", contact: "Contact" },
    introT: "Several worlds on a single site, every set already standing.",
    intro: "A colonial villa with brick vaulting, a pool framed by stone arcades, a pergola opening onto the garden, palms, bougainvillea, and horses that live here and walk naturally into frame. A vocabulary broad enough to play Andalusia, the Maghreb or the Levant.",
    decorsE: "Location scout", decorsT: "From the garden to the drawing room",
    maisonE: "The house", maisonT: "A location in its own right, and a base for your crew",
    maison1: "The house is reserved for productions and photo shoots. It is as much to film as to use. A living room under herringbone brick vaulting, marble floors, a crystal chandelier, arched doors opening onto the garden. A complete colonial interior, available for your shots as much as for your technical needs.",
    maison2: "It also takes your dressing rooms, make-up, production office, crew meals and equipment storage, in a covered, air-conditioned and secure space a few steps from the outdoor locations. Shoots run by day; nights are spent off the estate.",
    pratiqueE: "Practical", pratiqueT: "What the estate gives you",
    pratiqueN: "Shoots take place during the day, to preserve the peace of the animals and of the neighbourhood. Every project begins with a technical visit.",
    contactE: "Production contact", contactT: "Let's talk about your shoot.",
    contactP: "Send us your dates, the nature of the project and the number of people expected. We will arrange a technical visit and come back to you with a proposal.",
    retour: "Back to the estate",
  },
  decors: [
    { n: "01", t: "The garden lounge under the pergola", d: "Teak sofas, a stone bread oven, bougainvillea in flower, and horses grazing a few metres away, in the same shot. The four-legged extras already live here." },
    { n: "02", t: "The pool and outdoor bar", d: "Stone arcades, a brick bar, a turquoise basin. Due south, with clean light from morning until late afternoon." },
    { n: "03", t: "The garden under the bougainvillea", d: "A century-old olive tree, a wall of flowers, benches in the shade. A more intimate setting, for close shots." },
    { n: "04", t: "The lawn and the palms", d: "A large open area, workable for dolly shots and equipment set-up, with cast shadows throughout the day." },
    { n: "05", t: "The drawing room under brick vaulting", d: "Herringbone brick ceiling, crystal chandelier, marble floor, arched doors opening onto the pool. A period colonial interior, ready to shoot." },
  ],
  atouts: [
    { t: "Natural light", d: "Open orientation, clear horizon. The sun crosses the estate from morning to evening." },
    { t: "Indoors and out", d: "Colonial villa, garden, pool, paddock and stables. Several worlds on a single site." },
    { t: "Horses on site", d: "Horses that live on the estate, ready for camera, already at home." },
    { t: "Access", d: "Minutes from central Tunis, in La Soukra." },
    { t: "A house you can film", d: "Brick vaulting, marble and arcades. A complete interior location, doubling as a technical base." },
    { t: "Full privatisation", d: "The estate is reserved for one production at a time. The whole site is yours." },
  ],
  admin: { titre: "Daughter of Gaïa · Administration", quitter: "Exit", acces: "Restricted access",
    code: "Enter your code", codePh: "Access code", erreur: "Incorrect code.", ouvrir: "Open",
    dispo: "Availability", bloquer: "Block or release a date",
    aide: "Click a date to make it unavailable. Click again to release it.",
    enreg: "saving…", bloquees: "Blocked dates", aucune: "Every date is open.",
    afficher: "Show code", masquer: "Hide code",
    verification: "Checking…",
    erreurServeur: "Could not reach the server. Please try again shortly.",
    erreurEnreg: "Something interrupted the save. Check your connection and try again.",
    baseAbsente: "The database still needs to be configured on the server.",
    tropDeTentatives: "Too many attempts. For security, access is suspended for {min} min." },
},
};

/* ─────────── Fond photo, avec repli dégradé ─────────── */
/* ─── Visite privée : défilement d'un espace ──────────────────────
   Les photos d'un espace se suivent sur une ligne que l'on fait glisser
   au doigt, ou avec les flèches sur ordinateur. Un toucher ouvre la
   photo en plein écran. La ligne s'aligne sur la colonne de texte et
   déborde jusqu'au bord de l'écran, pour laisser deviner la suite. */
const MARGE_VISITE = "max(1.5rem, calc((100vw - 72rem) / 2 + 2rem))";

function Defilement({ photos, titre, legendes = {}, ouvrir, tv }) {
  const ref = useRef(null);
  const [etat, setEtat] = useState({ i: 0, debut: true, fin: false });
  const n = photos.length;
  const pas = () => {
    const el = ref.current;
    const item = el && el.firstElementChild;
    if (!item) return 1;
    return item.getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };
  const mesurer = () => {
    const el = ref.current;
    if (!el) return;
    const i = Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / pas())));
    const fin = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    setEtat({ i: fin ? n - 1 : i, debut: el.scrollLeft <= 4, fin });
  };
  useEffect(() => {
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, []);
  const aller = (d) => ref.current && ref.current.scrollBy({ left: d * pas(), behavior: "smooth" });
  const deux = (k) => String(k).padStart(2, "0");
  const fleche = "w-12 h-12 rounded-full flex items-center justify-center transition-opacity duration-500";

  return (
    <div>
      <div ref={ref} onScroll={mesurer}
        className="defile flex gap-3 sm:gap-5 overflow-x-auto snap-x snap-mandatory"
        style={{ paddingLeft: MARGE_VISITE, paddingRight: MARGE_VISITE, scrollPaddingLeft: MARGE_VISITE }}>
        {photos.map((num, i) => (
          <figure key={num} className="snap-start shrink-0 w-[84vw] sm:w-[46vw] lg:w-[40vw] max-w-[760px]">
            <button type="button" onClick={() => ouvrir(i)}
              aria-label={`${tv.agrandir}, ${legendes[num] || titre}, ${tv.photo} ${i + 1} / ${n}`}
              className="zoom-wrap block w-full relative overflow-hidden aspect-[3/2] cursor-zoom-in"
              style={{ background: "#D9CCB4" }}>
              <img src={vPhoto(num)} srcSet={`${vPhoto(num)} 800w, ${vPhoto(num, true)} 1600w`}
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 46vw, 84vw"
                alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </button>
            {legendes[num] && (
              <figcaption className="mono text-[11px] uppercase tracking-[0.14em] mt-3" style={{ color: C_TEXTE }}>
                {legendes[num]}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      <div className="flex items-center justify-between mt-5 sm:mt-6" style={{ paddingLeft: MARGE_VISITE, paddingRight: MARGE_VISITE }}>
        <p className="mono text-[11px] uppercase tracking-[0.2em]" style={{ color: A_OLIVE }} aria-hidden="true">
          {deux(etat.i + 1)} <span style={{ color: "#8C816D" }}>/ {deux(n)}</span>
        </p>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => aller(-1)} aria-label={tv.prec} disabled={etat.debut}
            className={fleche} style={{ border: "1px solid #C7B79A", opacity: etat.debut ? 0.35 : 1 }}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => aller(1)} aria-label={tv.suiv} disabled={etat.fin}
            className={fleche} style={{ border: "1px solid #C7B79A", opacity: etat.fin ? 0.35 : 1 }}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Visite privée : plein écran ─────────────────────────────────
   Photo en 1600 px sur fond encre. Échap ferme, les flèches du clavier
   ou un glissement du doigt passent d'une photo à l'autre. Les photos
   voisines sont préchargées pour que le passage soit immédiat. */
function Visionneuse({ photos, depart, titre, legendes = {}, fermer, tv }) {
  const [i, setI] = useState(depart);
  const n = photos.length;
  const boutonFermer = useRef(null);
  const toucheX = useRef(null);
  const prec = () => setI((v) => (v - 1 + n) % n);
  const suiv = () => setI((v) => (v + 1) % n);

  useEffect(() => {
    const avant = document.activeElement;
    const debordement = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (boutonFermer.current) boutonFermer.current.focus();
    const surTouche = (e) => {
      if (e.key === "Escape") fermer();
      else if (e.key === "ArrowLeft") prec();
      else if (e.key === "ArrowRight") suiv();
    };
    window.addEventListener("keydown", surTouche);
    return () => {
      window.removeEventListener("keydown", surTouche);
      document.body.style.overflow = debordement;
      if (avant && avant.focus) avant.focus();
    };
  }, []);

  useEffect(() => {
    [i - 1, i + 1].forEach((k) => { const im = new Image(); im.src = vPhoto(photos[(k + n) % n], true); });
  }, [i]);

  const rond = "w-12 h-12 rounded-full flex items-center justify-center";
  const bord = { border: "1px solid rgba(237,228,211,.35)" };

  return (
    <div role="dialog" aria-modal="true" aria-label={titre}
      className="fixed inset-0 z-[90] flex flex-col apparition"
      style={{ background: "#2B2118", color: "#EDE4D3" }}
      onTouchStart={(e) => { toucheX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchMove={(e) => { if (e.touches.length > 1) toucheX.current = null; }}
      onTouchEnd={(e) => {
        if (toucheX.current == null) return;
        /* Pendant un zoom à deux doigts, ou sur une photo déjà agrandie,
           un glissement sert à se déplacer dans la photo, pas à en changer. */
        if (window.visualViewport && window.visualViewport.scale > 1.01) { toucheX.current = null; return; }
        const dx = e.changedTouches[0].clientX - toucheX.current;
        toucheX.current = null;
        if (Math.abs(dx) > 45) (dx > 0 ? prec : suiv)();
      }}>
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4">
        <p className="mono text-[11px] uppercase tracking-[0.2em] leading-relaxed">
          {titre}<span style={{ color: "rgba(237,228,211,.6)" }}>{"  "}{i + 1} / {n}</span>
          {legendes[photos[i]] && <span className="block mt-1" style={{ color: "rgba(237,228,211,.82)" }}>{legendes[photos[i]]}</span>}
        </p>
        <button ref={boutonFermer} type="button" onClick={fermer} aria-label={tv.fermer} className={`${rond} shrink-0`} style={bord}>
          <X size={18} />
        </button>
      </div>
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-24"
        onClick={(e) => { if (e.target === e.currentTarget) fermer(); }}>
        <img key={photos[i]} src={vPhoto(photos[i], true)} alt={legendes[photos[i]] || `${titre}, ${tv.photo} ${i + 1}`}
          className="max-w-full max-h-full object-contain apparition" />
        <button type="button" onClick={prec} aria-label={tv.prec}
          className={`${rond} hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2`} style={bord}>
          <ChevronLeft size={20} />
        </button>
        <button type="button" onClick={suiv} aria-label={tv.suiv}
          className={`${rond} hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2`} style={bord}>
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="flex sm:hidden items-center justify-center gap-6 py-6">
        <button type="button" onClick={prec} aria-label={tv.prec} className={rond} style={bord}><ChevronLeft size={20} /></button>
        <button type="button" onClick={suiv} aria-label={tv.suiv} className={rond} style={bord}><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}

function Photo({ src, alt = "", className = "", tone = 0, zoom = false, pos = "center", children }) {
  const tones = [
    "linear-gradient(160deg,#d9c9a8 0%,#c2a87f 38%,#a8825c 70%,#7d6247 100%)",
    "linear-gradient(200deg,#e3d8c2 0%,#c9bb9c 45%,#8e9174 100%)",
    "linear-gradient(140deg,#efe6d4 0%,#d3c4a6 50%,#9a8b6b 100%)",
    "linear-gradient(170deg,#c9a97f 0%,#a5825d 45%,#6f5c46 100%)",
  ];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className={`w-full h-full object-cover ${zoom ? "slow-zoom" : ""}`} style={{ objectPosition: pos }} />
      ) : (
        <div className={`w-full h-full ${zoom ? "slow-zoom" : ""}`} style={{ background: tones[tone % tones.length] }} />
      )}
      {children}
    </div>
  );
}


/* ═══════════ COUCHES DE MOUVEMENT ═══════════ */

/* Saut vers une section depuis le menu mobile.

   Laisser le navigateur gérer le lien pendant que le menu se referme crée
   une concurrence : le fond est encore figé (overflow caché) au moment où
   le saut est demandé. Sur iOS notamment, le défilement était alors
   simplement ignoré et l'on restait en haut de page.

   On reprend donc la main : on libère le fond, puis on commande le
   défilement une fois la fermeture engagée. */
function allerSection(ev, href) {
  const cible = document.querySelector(href);
  if (!cible) return;                       // pas de cible : on laisse faire le navigateur
  ev.preventDefault();

  document.body.style.overflow = "";        // certitude que le fond n'est plus bloqué

  requestAnimationFrame(() => {
    setTimeout(() => {
      cible.scrollIntoView({ behavior: "smooth", block: "start" });
      /* replaceState plutôt que l'ancre : met l'adresse à jour sans
         provoquer un second saut par-dessus celui en cours. */
      window.history.replaceState(null, "", href);
    }, 80);
  });
}

/* Bouton d'ouverture du menu, toujours accessible sur mobile.
   La barre de navigation ne devient visible qu'après avoir défilé 85% de
   l'écran : placé à l'intérieur, le bouton était invisible et non cliquable
   en haut de page — sans aucun moyen de revenir depuis la page Tournages. */
function BoutonMenu({ onClick, label, ouvert, surFondClair, masqueDes = "lg" }) {
  const trait = surFondClair ? "#2B2118" : "#F6F1E7";
  return (
    <button onClick={onClick} aria-label={label} aria-expanded={ouvert}
      className={`${masqueDes === "sm" ? "sm:hidden" : "lg:hidden"} fixed top-4 right-4 z-[80] flex flex-col items-end justify-center gap-[5px] w-11 h-11 rounded-full transition-all duration-500`}
      style={{
        background: surFondClair ? "rgba(237,228,211,.82)" : "rgba(20,14,8,.38)",
        backdropFilter: "blur(8px)",
        paddingRight: 11,
      }}>
      <span className="block h-px w-[22px] transition-colors duration-500" style={{ background: trait }} />
      <span className="block h-px w-[15px] transition-colors duration-500" style={{ background: trait }} />
    </button>
  );
}

/* Menu plein écran pour mobile et tablette.
   La navigation de bureau est masquée sous 1024px : sans lui, aucun accès
   aux sections ni au devis depuis un téléphone. */
function MenuMobile({ ouvert, fermer, t, lang, setLang, entrees = [], masqueDes = "lg" }) {
  const panneau = useRef(null);

  /* Le focus entre dans le panneau à l'ouverture (lecteurs d'écran, clavier) */
  useEffect(() => {
    if (ouvert && panneau.current) panneau.current.focus();
  }, [ouvert]);

  return (
    <div className={`${masqueDes === "sm" ? "sm:hidden" : "lg:hidden"} fixed inset-0 z-[90] transition-opacity duration-500`}
      style={{ opacity: ouvert ? 1 : 0, pointerEvents: ouvert ? "auto" : "none" }}
      aria-hidden={!ouvert}>
      <div ref={panneau} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.nav.menu}
        className="absolute inset-0 flex flex-col outline-none"
        style={{ background: "#EDE4D3" }}>

        <div className="flex items-center justify-between px-8 py-5">
          <span className="display text-base tracking-[0.08em]" style={{ color: "#2B2118" }}>Daughter of Gaïa</span>
          <button onClick={fermer} className="flex items-center justify-center w-11 h-11 -mr-2"
            aria-label={t.nav.fermerMenu}>
            <span className="relative block w-5 h-5">
              <span className="absolute top-1/2 left-0 block h-px w-5" style={{ background: "#2B2118", transform: "rotate(45deg)" }} />
              <span className="absolute top-1/2 left-0 block h-px w-5" style={{ background: "#2B2118", transform: "rotate(-45deg)" }} />
            </span>
          </button>
        </div>

        <nav className="flex-1 flex flex-col justify-center px-8 gap-1 overflow-y-auto">
          {entrees.map((e, i) => {
            const style = { color: e.accent ? "#B5654A" : "#2B2118", fontWeight: 300,
                            transform: ouvert ? "none" : "translateY(14px)",
                            transitionDelay: ouvert ? `${120 + i * 55}ms` : "0ms" };
            const classe = "display text-3xl py-3 text-left transition-transform duration-500";
            return e.href ? (
              <a key={e.href + i} href={e.href} style={style} className={classe}
                onClick={(ev) => { fermer(); e.onClick ? e.onClick(ev) : allerSection(ev, e.href); }}>
                {e.texte}
              </a>
            ) : (
              <button key={"b" + i} style={style} className={classe}
                onClick={() => { fermer(); e.onClick && e.onClick(); }}>
                {e.texte}
              </button>
            );
          })}
        </nav>

        <div className="px-8 pb-10 pt-4 flex items-center gap-3">
          {["fr", "en"].map((l) => (
            <button key={l} onClick={() => setLang(l)}
              className="mono text-xs uppercase tracking-[0.2em] px-5 h-11 rounded-full transition-colors duration-500"
              style={{ border: "1px solid #C7B79A",
                       background: lang === l ? "#2B2118" : "transparent",
                       color: lang === l ? "#F6F1E7" : "#626A4E" }}>
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Rideau d'ouverture : le nom apparaît, puis le voile se lève */
function Rideau() {
  const [phase, setPhase] = useState(0);
  /* Le voile sombre pose par index.html s'efface au moment precis ou ce
     rideau est peint par-dessus : aucun flash entre les deux. */
  useLayoutEffect(() => { document.documentElement.classList.add("pret"); }, []);
  useEffect(() => {
    const a = setTimeout(() => setPhase(1), 1150);
    const b = setTimeout(() => setPhase(2), 2400);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (phase === 2) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none" aria-hidden="true"
      style={{ background: "#1a130c", transform: phase >= 1 ? "translate3d(0,-100%,0)" : "none",
               transition: "transform 1.4s cubic-bezier(.76,0,.24,1)", willChange: "transform" }}>
      <div style={{ opacity: phase >= 1 ? 0 : 1, transition: "opacity .7s ease" }} className="text-center">
        <p className="display text-3xl sm:text-5xl intro-name" style={{ color: "#EDE4D3", fontWeight: 300 }}>Daughter of Gaïa</p>
        <div className="intro-rule h-px mt-6 mx-auto" style={{ background: "#B5654A", width: 90 }} />
      </div>
    </div>
  );
}

/* Grain de pellicule sur toute la page. La couche déborde de 10 % de chaque
   côté : l'animation la déplace jusqu'à 8 %, et sans ce débord elle laissait
   un bord d'écran sans grain, plus sombre, une bande d'ombre sur le pied de page. */
function Grain() {
  return <div className="fixed z-[60] pointer-events-none grain" style={{ inset: "-10%" }} aria-hidden="true" />;
}

/* Fond abstrait : nappes de couleur très floues qui dérivent lentement.
   Aucune forme identifiable — seulement de la matière et de la profondeur. */
function FondAbstrait({ intensite = 1 }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true"
      style={{ opacity: intensite }}>
      <div className="wash wash-a" />
      <div className="wash wash-b" />
      <div className="wash wash-c" />
      <div className="grain-doux" />
    </div>
  );
}

/* Lumière filtrée : une nappe de lumière chaude qui dérive lentement, plus
   un passage de lumière toutes les vingt secondes. Les deux nappes sombres
   (« ombres portées ») ont été retirées : sur téléphone, elles se lisaient
   comme des ombres noires qui passaient sur les photos. */
function LumiereFiltree() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="nappe nappe-c" />
      <div className="balayage" />
    </div>
  );
}

/* Pas de parallaxe sur le site : les photos defilent avec la page, sur
   telephone comme sur ordinateur (demande de la proprietaire). */

/* Appelle maj() au plus une fois par image affichée pendant le défilement,
   sans passer par l'état React : rien n'est recalculé d'autre que le style
   visé. Renvoie la fonction de nettoyage. */
function suivreDefilement(maj) {
  let attente = false;
  const image = () => { attente = false; maj(); };
  const on = () => { if (!attente) { attente = true; requestAnimationFrame(image); } };
  maj();
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
}

/* Photos qui se succèdent en fondu, avec zoom lent */
function Diaporama({ images, interval = 6500, overlay }) {
  const [i, setI] = useState(0);

  /* Les photos n'entrent dans la page qu'une fois leur tour approchant.
     Toutes présentes dès le départ, elles se téléchargeaient ensemble —
     trois pleines pages d'images pour une seule visible. loading="lazy"
     n'y changeait rien : superposées en plein écran, elles sont toutes
     « dans la fenêtre » aux yeux du navigateur. */
  const [chargees, setChargees] = useState(() => new Set([0]));
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [images.length, interval]);

  /* La suivante est demandée une seconde et demie après l'arrivée de la
     courante : le premier écran reste léger, et la photo est prête bien
     avant le fondu. */
  useEffect(() => {
    const suivante = (i + 1) % images.length;
    const t = setTimeout(() => setChargees((vues) => (vues.has(suivante) ? vues : new Set([...vues, suivante]))), 1500);
    return () => clearTimeout(t);
  }, [i, images.length]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {images.map((im, k) => (!chargees.has(k) ? null : (
        <img key={k} src={im.src} alt={im.alt} decoding="async" className="absolute inset-0 w-full h-full object-cover"
          style={{
            objectPosition: im.pos || "center",
            opacity: k === i ? 1 : 0,
            /* La photo active revient a sa taille reelle : agrandie de 14 %,
               elle rognait le bar sur les cotes. Le mouvement lent est garde,
               mais il va desormais du plus large vers le cadre normal. */
            transform: k === i ? "scale(1)" : "scale(1.08)",
            transition: "opacity 2.4s ease, transform 8s ease-out",
          }} />
      )))}
      {overlay}
    </div>
  );
}

/* Bouton qui suit légèrement le curseur */
function Magnetique({ children, className = "", style = {}, href, onClick }) {
  const ref = useRef(null);
  const [d, setD] = useState({ x: 0, y: 0 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    setD({ x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3 });
  };
  return (
    <a ref={ref} href={href} onClick={onClick} className={className} onMouseMove={move} onMouseLeave={() => setD({ x: 0, y: 0 })}
      style={{ ...style, transform: `translate(${d.x}px,${d.y}px)`, transition: "transform .45s cubic-bezier(.22,1,.36,1)" }}>
      {children}
    </a>
  );
}

/* Titre révélé lettre par lettre.
   Les lettres sont regroupées par mot : chaque lettre étant un inline-block
   et les espaces insécables, sans ce groupement le navigateur coupait la
   ligne entre deux lettres quelconques et brisait les mots en deux sur les
   écrans étroits. */
function LetterReveal({ children, className = "", style = {}, delay = 0 }) {
  const mots = String(children).split(" ");
  let rang = 0;
  return (
    <span className={className} style={style}>
      {mots.map((mot, im) => {
        const depart = rang;
        rang += mot.length + 1;
        return (
          <React.Fragment key={im}>
            <span className="inline-block whitespace-nowrap align-baseline">
              {mot.split("").map((c, k) => (
                <span key={k} className="inline-block letter align-baseline"
                  style={{ animationDelay: `${delay + (depart + k) * 42}ms` }}>
                  {c}
                </span>
              ))}
            </span>
            {im < mots.length - 1 && " "}
          </React.Fragment>
        );
      })}
    </span>
  );
}

/* Galerie qui défile horizontalement au scroll */
/* Ecran large : toutes les photos ont le meme cadre vertical 3:4, a la
   meme hauteur. Les fleches font avancer d'une photo en faisant defiler la
   page (1 px de defilement = 1 px de deplacement), comme la molette. */
const CADRE_GALERIE = { height: "min(64vh, 560px)", aspectRatio: "3 / 4" };

function GalerieHorizontale({ items, label, suivante, precedente }) {
  const outer = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);
  /* Seules les bornes (debut / fin) passent par l'etat React, pour les
     fleches ; le deplacement de la bande est ecrit directement. */
  const [bornes, setBornes] = useState({ debut: true, fin: false });

  useEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 64));
    };
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 400);
    return () => { window.removeEventListener("resize", measure); clearTimeout(t); };
  }, [items.length]);

  useEffect(() => suivreDefilement(() => {
    const el = outer.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    if (total <= 0) return;
    const k = Math.min(1, Math.max(0, -r.top / total));
    if (track.current) track.current.style.transform = `translate3d(${-k * dist}px,0,0)`;
    const debut = k <= 0.005, fin = k >= 0.995;
    setBornes((b) => (b.debut === debut && b.fin === fin ? b : { debut, fin }));
  }), [dist]);

  /* Aligne la photo suivante (ou precedente) sur la marge gauche. */
  const aller = (sens) => {
    const el = outer.current, tr = track.current;
    if (!el || !tr) return;
    const r = el.getBoundingClientRect();
    const actuel = Math.min(dist, Math.max(0, -r.top));
    const bords = [...tr.children].map((f) => f.offsetLeft - 32);
    let cible = sens > 0 ? bords.find((b) => b > actuel + 4) : [...bords].reverse().find((b) => b < actuel - 4);
    if (cible === undefined) cible = sens > 0 ? dist : 0;
    cible = Math.min(dist, Math.max(0, cible));
    const reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: r.top + window.scrollY + cible, behavior: reduit ? "auto" : "smooth" });
  };

  return (
    <>
      {/* Mobile : défilement tactile classique.
          tabIndex rend la bande atteignable au clavier — sans lui, les
          flèches ne peuvent pas la faire défiler, et les photos qui
          dépassent de l'écran restent hors de portée. */}
      <div className="lg:hidden overflow-x-auto pb-6" tabIndex={0} role="region" aria-label={label}
        style={{ scrollSnapType: "x mandatory" }}>
        <div className="flex items-center gap-4 px-8" style={{ width: "max-content" }}>
          {items.map((g, i) => (
            <figure key={i} className="shrink-0 relative overflow-hidden gal-fig" style={{ width: g.mw || "76vw", height: g.mh || "58vh", scrollSnapAlign: "center" }}>
              {/* Pas de légende sur la photo : le texte reste en alt, pour
                  Google et les lecteurs d'écran. */}
              <img src={g.msrc || g.src} alt={g.l} loading="lazy" decoding="async" className="w-full h-full object-cover gal-img" style={{ objectPosition: g.mpos || g.pos || "center" }} />
            </figure>
          ))}
        </div>
      </div>

      {/* Écran large : défilement piloté par le scroll */}
      <div ref={outer} style={{ height: `calc(100vh + ${dist}px)` }} className="relative hidden lg:block">
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
        <div ref={track} className="flex items-center gap-5 sm:gap-8 px-8 will-change-transform"
          style={{ width: "max-content" }}>
          {items.map((g, i) => (
            <figure key={i} className="shrink-0 relative overflow-hidden gal-fig group" style={CADRE_GALERIE}>
              <img src={g.src} alt={g.l} loading="lazy" decoding="async" className="w-full h-full object-cover gal-img"
                style={{ objectPosition: g.opos || g.pos || "center" }} />
            </figure>
          ))}
        </div>
        {[[-1, precedente, ArrowLeft, "left-6", !bornes.debut], [1, suivante, ArrowRight, "right-6", !bornes.fin]].map(([sens, nom, Icone, cote, actif]) => (
          <button key={sens} type="button" onClick={() => aller(sens)} aria-label={nom} title={nom}
            tabIndex={actif ? 0 : -1} aria-hidden={actif ? undefined : true}
            className={`fleche-galerie absolute top-1/2 -translate-y-1/2 ${cote} w-12 h-12 rounded-full flex items-center justify-center transition-opacity duration-500 ${actif ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <Icone size={18} strokeWidth={1.3} aria-hidden="true" />
          </button>
        ))}
        </div>
      </div>
    </>
  );
}


/* Curseur personnalisé qui grossit sur les éléments actifs */
function Curseur() {
  const [p, setP] = useState({ x: -100, y: -100 });
  const [big, setBig] = useState(false);
  useEffect(() => {
    const move = (e) => {
      setP({ x: e.clientX, y: e.clientY });
      const t = e.target;
      setBig(!!(t.closest && t.closest("a,button,figure,input,select,textarea")));
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <div className="fixed z-[90] pointer-events-none hidden md:block" aria-hidden="true"
      style={{
        left: p.x, top: p.y, width: big ? 44 : 9, height: big ? 44 : 9,
        marginLeft: big ? -22 : -4.5, marginTop: big ? -22 : -4.5,
        borderRadius: "9999px", border: `1px solid ${big ? "rgba(181,101,74,.85)" : "rgba(181,101,74,.55)"}`,
        background: big ? "rgba(181,101,74,.1)" : "rgba(181,101,74,.55)",
        transition: "width .35s cubic-bezier(.22,1,.36,1), height .35s cubic-bezier(.22,1,.36,1), margin .35s cubic-bezier(.22,1,.36,1), background .35s, border-color .35s",
      }} />
  );
}

/* Fine ligne de progression de lecture */
function Progression() {
  const barre = useRef(null);
  /* Etiree par transform (calcule par la carte graphique) au lieu de sa
     largeur, et sans passer par l'etat React. */
  useEffect(() => suivreDefilement(() => {
    const h = document.body.scrollHeight - window.innerHeight;
    if (barre.current) barre.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
  }), []);
  return (
    <div className="fixed top-0 left-0 right-0 z-[70] h-[2px] pointer-events-none" aria-hidden="true">
      <div ref={barre} style={{ height: "100%", background: "linear-gradient(90deg,#626A4E,#B5654A)", transform: "scaleX(0)", transformOrigin: "0 50%", willChange: "transform" }} />
    </div>
  );
}

/* Étiquette verticale en marge de section */
function EtiquetteVerticale({ children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="hidden xl:flex absolute left-4 top-1/2 -translate-y-1/2 items-center gap-4"
      style={{ writingMode: "vertical-rl", opacity: seen ? 1 : 0, transform: `translateY(-50%) translateX(${seen ? 0 : -14}px)`, transition: "opacity 1.2s ease .3s, transform 1.2s cubic-bezier(.22,1,.36,1) .3s" }}>
      <span className="mono text-[9px] uppercase tracking-[0.4em]" style={{ color: "#a89a7f" }}>{children}</span>
    </div>
  );
}

/* Paragraphe qui se dévoile ligne après ligne, sous un masque */
function MaskText({ children, delay = 0, className = "", style = {} }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="overflow-hidden">
      <p className={className} style={{
        ...style,
        transform: seen ? "none" : "translateY(105%)",
        opacity: seen ? 1 : 0,
        transition: `transform 1.1s cubic-bezier(.22,1,.36,1) ${delay}ms, opacity .9s ease ${delay}ms`,
      }}>{children}</p>
    </div>
  );
}

/* Image révélée par deux volets qui s'écartent */
/* Cadre commun a toutes les grandes photos horizontales de l'accueil
   (histoire, grandes photos) : le meme format partout, demande de
   la proprietaire. Meme hauteur que la photo des tournages. */
const CADRE_LARGE = "relative w-full h-[56vh] sm:h-[70vh] overflow-hidden";

/* Grande photo pleine largeur, sans texte : une respiration entre deux
   sections, avec la meme ouverture en volets. */
function GrandePhoto({ src, alt, pos = "center" }) {
  return (
    <figure className="m-0">
      <VoletsReveal className={CADRE_LARGE}>
        <img src={src} alt={alt} loading="lazy" decoding="async"
          className="w-full h-full object-cover" style={{ objectPosition: pos }} />
      </VoletsReveal>
    </figure>
  );
}

function VoletsReveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .18 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {children}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "#EDE4D3", transformOrigin: "top",
        transform: seen ? "scaleY(0)" : "scaleY(.5)", top: 0, bottom: "50%",
        transition: `transform 1.25s cubic-bezier(.76,0,.24,1) ${delay}ms`,
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "#EDE4D3", transformOrigin: "bottom",
        transform: seen ? "scaleY(0)" : "scaleY(.5)", top: "50%", bottom: 0,
        transition: `transform 1.25s cubic-bezier(.76,0,.24,1) ${delay}ms`,
      }} />
    </div>
  );
}

/* Projecteur qui suit le curseur */
function Projecteur({ children, className = "" }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 50, y: 50, on: false });
  return (
    <div ref={ref} className={className}
      onMouseMove={(e) => { const r = ref.current.getBoundingClientRect();
        setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, on: true }); }}
      onMouseLeave={() => setPos((p) => ({ ...p, on: false }))}>
      {children}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(420px circle at ${pos.x}% ${pos.y}%, rgba(243,220,174,.16), transparent 62%)`,
        opacity: pos.on ? 1 : 0, transition: "opacity .7s ease",
      }} />
    </div>
  );
}


/* Descend vers la section suivante — la flèche et le bouton "Découvrir le domaine" */
function versSuite(e) {
  if (e) e.preventDefault();
  const el = document.getElementById("mission");
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: y, behavior: "smooth" });
}

/* Remonte au calendrier depuis le champ de date du formulaire.
   Ce champ ne se saisit pas : la date se choisit dans le calendrier, plus
   haut dans la page. Sans ce renvoi, un visiteur cliquait dessus sans que
   rien ne se passe. */
function versCalendrier(e) {
  if (e) e.preventDefault();
  const el = document.getElementById("disponibilites");
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: y, behavior: "smooth" });
}

/* Amène au formulaire de devis, quel que soit l'endroit de la page */
function versDevis(e) {
  if (e) e.preventDefault();
  const el = document.getElementById("devis");
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 90;
  window.scrollTo({ top: y, behavior: "smooth" });
  setTimeout(() => {
    const champ = document.getElementById("champ-nom");
    if (champ) champ.focus({ preventScroll: true });
  }, 900);
}

/* ─────────── Mouvements ─────────── */
function Reveal({ children, delay = 0, className = "", y = 26 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: seen ? 1 : 0,
      transform: seen ? "none" : `translateY(${y}px)`,
      transition: `opacity 1.2s cubic-bezier(.22,1,.36,1) ${delay}ms, transform 1.2s cubic-bezier(.22,1,.36,1) ${delay}ms`,
    }}>{children}</div>
  );
}

function WordReveal({ children, className = "", style = {}, delay = 0, as: Tag = "h2" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el); return () => io.disconnect();
  }, []);
  /* Un « \n » dans le titre impose un retour à la ligne à cet endroit
     (par exemple juste après une virgule), au lieu de laisser le dernier
     mot partir seul sur la ligne suivante. */
  let n = 0;
  return (
    <Tag ref={ref} className={className} style={style}>
      {String(children).split("\n").map((ligne, l) => (
        <React.Fragment key={l}>
          {l > 0 && <br />}
          {ligne.split(" ").map((w) => {
            const i = n++;
            return (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <span className="inline-block" style={{
                  transform: seen ? "none" : "translateY(105%)",
                  opacity: seen ? 1 : 0,
                  transition: `transform .95s cubic-bezier(.22,1,.36,1) ${delay + i * 60}ms, opacity .8s ease ${delay + i * 60}ms`,
                }}>{w}&nbsp;</span>
              </span>
            );
          })}
        </React.Fragment>
      ))}
    </Tag>
  );
}

/* Balayage : le bloc se dévoile comme un rideau */
function WipeIn({ children, delay = 0, className = "", style = {} }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      ...style,
      clipPath: seen ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
      transition: `clip-path 1.3s cubic-bezier(.22,1,.36,1) ${delay}ms`,
    }}>{children}</div>
  );
}

function CountUp({ value, delay = 0 }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  const target = parseInt(String(value).replace(/[^0-9]/g, ""), 10) || 0;
  const suffix = String(value).replace(/[\s0-9]/g, "");
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const lancer = () => {
        const t0 = performance.now(), dur = 2000;
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur);
          setN(Math.round(target * (1 - Math.pow(1 - k, 4))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      setTimeout(lancer, delay);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, delay]);
  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {n.toLocaleString("fr-FR")} <span style={{ fontSize: ".62em", letterSpacing: ".04em" }}>{suffix}</span>
    </span>
  );
}

/* Filet horizontal qui se dessine */
function Rule({ delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-px w-full" style={{
      background: "#C7B79A", transform: seen ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left",
      transition: `transform 1.5s cubic-bezier(.22,1,.36,1) ${delay}ms`,
    }} aria-hidden="true" />
  );
}

function Eyebrow({ children, light = false, ton = A_TERRE }) {
  return (
    <p className="uppercase tracking-[0.32em] text-[10px] mb-5 mono"
      style={{ color: light ? "rgba(246,241,231,.75)" : ton }}>
      {children}
    </p>
  );
}

/* Le rameau d'olivier : un seul motif, répété au-dessus des quatre valeurs,
   comme une signature. Trait fin couleur olive : une tige légèrement
   arquée, six feuilles en alternance, une feuille au bout et deux olives
   qui pendent. C'est le dessin choisi sur les rendus de proposition. */
const RAMEAU_TIGE_FEUILLES =
  "M3 14.5 Q27 9.5 50 11 " +
  "M10.65 13.07 Q16.56 11.45 18.9 5.79 Q12.99 7.4 10.65 13.07Z " +
  "M17.31 12.09 Q20.91 16.58 26.67 16.38 Q23.07 11.89 17.31 12.09Z " +
  "M23.93 11.36 Q29.24 10.42 31.57 5.56 Q26.26 6.5 23.93 11.36Z " +
  "M30.5 10.89 Q33.26 15.09 38.29 15.2 Q35.53 11 30.5 10.89Z " +
  "M37.04 10.67 Q41.69 10.32 43.94 6.23 Q39.29 6.58 37.04 10.67Z " +
  "M43.54 10.71 Q45.51 14.53 49.8 14.84 Q47.83 11.02 43.54 10.71Z " +
  "M50 11 Q53.1 13.41 56.49 11.42 Q53.39 9.02 50 11Z";
function RameauOlivier({ couleur = A_OLIVE, largeur = 64 }) {
  /* viewBox de 58 de large : la pointe de la feuille du bout (x = 56,5)
     et l'épaisseur du trait restent entières, sans être rognées. */
  return (
    <svg viewBox="0 0 58 24" width={largeur} height={largeur * 24 / 58} className="mx-auto block"
      fill="none" stroke={couleur} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={RAMEAU_TIGE_FEUILLES} />
      <path d="M23.93 11.36 Q24.23 14.36 25.53 16.46" />
      <ellipse cx="25.53" cy="18.36" rx="1.45" ry="1.9" transform="rotate(-14 25.53 18.36)" />
      <path d="M37.04 10.67 Q37.34 13.67 38.64 15.77" />
      <ellipse cx="38.64" cy="17.67" rx="1.45" ry="1.9" transform="rotate(-14 38.64 17.67)" />
    </svg>
  );
}

/* Pictos de la liste du refuge, dans l'ordre des quatre principes :
   fer à cheval (les rencontres), œil (l'observation à distance), horloge
   (sons et horaires), lune (le repos). Trait fin, dans le beige doré de la
   palette (#C7B79A), lisible sur la photo sombre. Purement décoratifs. */
const CLOUS_FER = [[9.6, 12.6], [8.9, 17.4], [10.4, 21.8], [22.4, 12.6], [23.1, 17.4], [21.6, 21.8]];
const PICTOS_REFUGE = [
  { taille: 20, corps: (
    <>
      <path d="M9.2 7 C5.6 13.5 5.8 21.8 10.6 25.8 C13.8 28.4 18.2 28.4 21.4 25.8 C26.2 21.8 26.4 13.5 22.8 7 M12.6 7.6 C10 13.3 10.2 19.8 13.6 22.8 C15.2 24.1 16.8 24.1 18.4 22.8 C21.8 19.8 22 13.3 19.4 7.6 M9.2 7 L12.6 7.6 M22.8 7 L19.4 7.6" />
      {CLOUS_FER.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.55" fill="currentColor" stroke="none" />)}
    </>
  ) },
  { taille: 20, corps: (
    <>
      <path d="M3.5 16 Q16 5.5 28.5 16 Q16 26.5 3.5 16Z" />
      <circle cx="16" cy="16" r="4.2" />
      <circle cx="16" cy="16" r="1.3" fill="currentColor" stroke="none" />
    </>
  ) },
  { taille: 19, corps: (
    <>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M16 16 L16 8.6 M16 16 L21.4 19" />
      <circle cx="16" cy="16" r="0.9" fill="currentColor" stroke="none" />
    </>
  ) },
  { taille: 19, corps: <path d="M20.5 4.8 A11.5 11.5 0 1 0 27.6 20.6 A9.2 9.2 0 0 1 20.5 4.8Z" /> },
];
function PictoRefuge({ i }) {
  const p = PICTOS_REFUGE[i];
  if (!p) return null;
  return (
    <span className="inline-flex w-[22px] flex-none justify-center" style={{ color: "#C7B79A" }}>
      <svg viewBox="0 0 32 32" width={p.taille} height={p.taille} fill="none" stroke="currentColor"
        strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {p.corps}
      </svg>
    </span>
  );
}

/* ─────────── Calendrier ─────────── */
function Calendrier({ blocked, onDayClick, admin = false, lang = "fr" }) {
  const MOIS_L = MOIS[lang], JOURS_L = JOURS[lang];
  const [monthOffset, setMonthOffset] = useState(0);
  const [fade, setFade] = useState(false);
  /* Date du jour, prise a l'heure de Tunis quel que soit le fuseau du
     visiteur. Elle etait figee au 29 juillet 2026 : le calendrier public
     s'ouvrait alors sur un mois deja passe, et ses dates restaient
     selectionnables. */
  const today = useMemo(() => {
    const maintenant = new Date();
    try {
      const [a, m, j] = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Tunis", year: "numeric", month: "2-digit", day: "2-digit" })
        .format(maintenant).split("-").map(Number);
      if (a && m && j) return new Date(a, m - 1, j);
    } catch { /* navigateur sans fuseaux horaires : date locale */ }
    return new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  }, []);
  /* Le calendrier s'ouvre sur le mois en cours, public comme proprietaire. */
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear(), month = viewDate.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const shift = (n) => { setFade(true); setTimeout(() => { setMonthOffset((m) => m + n); setFade(false); }, 190); };
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="max-w-md w-full">
      <div className="flex items-center justify-between py-5">
        <button onClick={() => shift(-1)} disabled={monthOffset <= 0}
          className="flex items-center justify-center w-11 h-11 -ml-2 disabled:opacity-25 transition-transform hover:-translate-x-1" aria-label="Mois précédent"><ChevronLeft size={18} /></button>
        <span className="mono text-xs uppercase tracking-[0.25em] transition-opacity duration-200" style={{ opacity: fade ? 0 : 1 }}>{MOIS_L[month]} {year}</span>
        <button onClick={() => shift(1)} disabled={monthOffset >= 11}
          className="flex items-center justify-center w-11 h-11 -mr-2 disabled:opacity-25 transition-transform hover:translate-x-1" aria-label="Mois suivant"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 mb-3">
        {JOURS_L.map((d, i) => <span key={i} className="mono text-[9px] text-center tracking-widest" style={{ color: "#5a4f42" }}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1 pb-6 transition-opacity duration-200" style={{ opacity: fade ? 0 : 1 }}>
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const key = `${year}-${month + 1}-${d}`;
          const isBlocked = blocked.has(key);
          /* Jour deja passe : estompe, sans barre (la barre signale une date
             reservee), et inactif, cote public comme cote proprietaire. */
          const isPast = new Date(year, month, d) < today;
          return (
            <button key={i} onClick={() => onDayClick(key, lang === "fr" ? `${d} ${MOIS_L[month]} ${year}` : `${MOIS_L[month]} ${d}, ${year}`, isBlocked)}
              disabled={isPast || (!admin && isBlocked)} className="day-cell fu aspect-square text-sm body-font relative"
              style={{
                animationDelay: `${i * 14}ms`, animationDuration: ".8s",
                /* Réservée : barrée, dans le brun des filets du formulaire,
                   pour se distinguer des jours passés, plus pâles. */
                color: isPast ? "#c2b79f" : isBlocked ? (admin ? "#B5654A" : C_RESERVE) : "#2B2118",
                textDecoration: isBlocked && !admin && !isPast ? "line-through" : "none",
                cursor: isPast || (!admin && isBlocked) ? "not-allowed" : "pointer",
                fontWeight: isBlocked && admin && !isPast ? 600 : 400,
              }}>{d}</button>
          );
        })}
      </div>
    </div>
  );
}

function FaqItem({ q, r, i }) {
  const [open, setOpen] = useState(false);
  /* Hauteur réelle de la réponse : un plafond fixe de 260 px coupait les
     réponses longues sur téléphone, où le texte passe à 17 px. */
  const corps = useRef(null);
  const id = `faq-reponse-${i}`;
  return (
    <Reveal delay={i * 60}>
      <div>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} className="w-full flex items-center justify-center gap-4 py-5 group">
          <span className="body-font texte-sm text-[15px]">{q}</span>
          <span className="shrink-0 transition-transform duration-500" style={{ color: "#B5654A", transform: open ? "rotate(180deg)" : "none" }}>
            {open ? <Minus size={14} /> : <Plus size={14} />}
          </span>
        </button>
        <div id={id} ref={corps} style={{ maxHeight: open ? (corps.current ? corps.current.scrollHeight : 600) : 0, opacity: open ? 1 : 0, overflow: "hidden", transition: "max-height .6s cubic-bezier(.22,1,.36,1), opacity .5s" }}>
          <p className="body-font texte pb-8 leading-relaxed max-w-md mx-auto" style={{ color: C_TEXTE }}>{r}</p>
        </div>
      </div>
    </Reveal>
  );
}

export default function App() {
  const [blocked, setBlocked] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeVisible, setCodeVisible] = useState(false);
  const [codeSession, setCodeSession] = useState("");   // gardé en mémoire, jamais écrit sur le disque
  const [verif, setVerif] = useState(false);            // vérification en cours
  const [adminErreur, setAdminErreur] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", guests: "", type: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  /* Champs manquants ou mal remplis : champ -> cle du message dans
     t.devis.manque. On garde la cle et non le texte, pour que le message
     suive le changement de langue. */
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState("repos");   // repos | envoi | erreur
  const [piege, setPiege] = useState("");         // champ leurre anti-robot
  const ouvertureRef = useRef(Date.now());        // pour mesurer le temps de remplissage
  /* Texte de l'ouverture (fondu) : ecrit directement pendant le defilement.
     Avant, chaque defilement passait par l'etat React et recalculait toute
     la page. */
  const heroTexte = useRef(null);
  const [navSolid, setNavSolid] = useState(false);
  /* La page courante découle de l'adresse : /tournages est une vraie page,
     indexable et partageable, au lieu d'un simple état interne. */
  const [page, setPage] = useState(() => pageDepuisChemin(window.location.pathname));
  const [lang, setLang] = useState("fr");
  const [menuOuvert, setMenuOuvert] = useState(false);
  /* Visite privée : espace et photo ouverts en plein écran */
  const [plein, setPlein] = useState(null);
  const t = T[lang];

  /* "auto" ne veut pas dire instantané : il suit scroll-behavior, réglé sur
     smooth. Le changement de page lançait donc une longue animation depuis la
     position courante — on atterrissait près de la fin de la nouvelle page,
     plus courte, avant de remonter. "instant" force le saut immédiat. */
  const allerA = (p) => {
    setPage(p);
    setMenuOuvert(false);
    if (window.location.pathname !== CHEMINS[p]) {
      window.history.pushState({ page: p }, "", CHEMINS[p]);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  /* Boutons précédent/suivant du navigateur : sans ça, revenir en arrière
     changeait l'adresse sans changer la page affichée. */
  useEffect(() => {
    const surRetour = () => {
      setPage(pageDepuisChemin(window.location.pathname));
      setMenuOuvert(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", surRetour);
    return () => window.removeEventListener("popstate", surRetour);
  }, []);

  useEffect(() => {
    if (selectedDate) setErreurs((er) => (er.date ? { ...er, date: undefined } : er));
  }, [selectedDate]);

  /* Hors accueil, pas de rideau : le voile sombre pose par index.html
     s'efface des le premier affichage. */
  useLayoutEffect(() => {
    if (page !== "accueil") document.documentElement.classList.add("pret");
  }, [page]);

  /* Le titre de l'onglet et la description suivent la page consultée. */
  useEffect(() => {
    const m = META[page] || META.accueil;
    document.title = m.titre;
    const d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", m.description);
    const c = document.querySelector('link[rel="canonical"]');
    if (c) c.setAttribute("href", "https://www.daughterofgaia.com" + CHEMINS[page]);
    const r = document.querySelector('meta[name="robots"]');
    if (r) r.setAttribute("content", m.prive ? "noindex, nofollow" : "index, follow, max-image-preview:large");
  }, [page]);

  /* Envoi de la demande de devis vers la boîte du domaine.
     Un site statique ne peut pas expédier de courrier : la demande passe par
     un relais qui la dépose dans contact@daughterofgaia.com. */
  async function envoyerDevis(e) {
    e.preventDefault();
    if (envoi === "envoi") return;          // évite le double clic
    /* Les informations de base sont obligatoires : date, nom, e-mail,
       téléphone, nombre d'invités et type d'expérience. Seul « Votre projet »
       reste libre. Les messages sont ceux du site, dans sa langue, et non les
       bulles du navigateur, qui changent d'un téléphone à l'autre. */
    const manque = {};
    if (!selectedDate) manque.date = "date";
    if (!form.name.trim()) manque.name = "nom";
    if (!form.email.trim()) manque.email = "email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) manque.email = "emailFormat";
    const chiffres = form.phone.replace(/\D/g, "");
    if (!chiffres) manque.phone = "tel";
    else if (chiffres.length < 8) manque.phone = "telFormat";
    if (!(Number(form.guests) >= 1)) manque.guests = "invites";
    if (!form.type) manque.type = "type";
    setErreurs(manque);
    const premier = ["date", "name", "email", "phone", "guests", "type"].find((k) => manque[k]);
    if (premier) {
      const champ = document.getElementById(ID_CHAMP[premier]);
      if (champ) {
        champ.scrollIntoView({ block: "center", behavior: "smooth" });
        champ.focus({ preventScroll: true });
      }
      return;
    }

    /* Deux filtres anti-robot. On feint la réussite dans les deux cas :
       signaler le rejet apprendrait au robot comment passer.
       - le champ leurre, invisible, qu'un humain ne peut pas remplir
       - le délai : remplir nom, e-mail et projet prend forcément quelques
         secondes, alors qu'un robot soumet dans la seconde. */
    if (piege) { setSubmitted(true); return; }
    if (Date.now() - ouvertureRef.current < 5000) { setSubmitted(true); return; }
    setEnvoi("envoi");
    try {
      const r = await fetch(RELAIS_DEVIS, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Demande de devis, ${form.name || "sans nom"}`,
          _template: "table",
          _captcha: "false",
          "Date souhaitée": selectedDate || "non précisée",
          Nom: form.name,
          Email: form.email,
          Téléphone: form.phone || "non précisé",
          "Nombre d'invités": form.guests || "non précisé",
          "Type d'expérience": form.type || "non précisé",
          Projet: form.message || "non précisé",
          Langue: lang,
        }),
      });
      /* Le relais répond 200 même quand il refuse d'expédier (formulaire non
         activé, quota…). Le seul indicateur fiable est le champ success. */
      if (!r.ok) throw new Error("réponse " + r.status);
      const data = await r.json().catch(() => null);
      if (!data || String(data.success) !== "true") {
        throw new Error("refus du relais : " + (data && data.message ? data.message : "réponse inattendue"));
      }
      setEnvoi("repos");
      setSubmitted(true);
    } catch (err) {
      console.error("Envoi du devis impossible :", err);
      setEnvoi("erreur");
    }
  }

  /* Saisie d'un champ du devis : le message d'erreur s'efface des que la
     personne corrige. */
  const majChamp = (cle, valeur) => {
    setForm((f) => ({ ...f, [cle]: valeur }));
    if (erreurs[cle]) setErreurs((er) => ({ ...er, [cle]: undefined }));
  };
  const bordure = (cle) => ({ borderBottom: `1px solid ${erreurs[cle] ? "#97543E" : "#8C816D"}` });
  const messageChamp = (cle) => erreurs[cle] ? (
    <p id={`${ID_CHAMP[cle]}-erreur`} className="body-font text-sm mt-2 text-center" style={{ color: "#97543E" }}>
      {t.devis.manque[erreurs[cle]]}
    </p>
  ) : null;

  /* Connexion à l'espace propriétaire.
     Le code n'est plus comparé dans la page — où il était lisible par tous —
     mais envoyé au serveur, qui seul connaît la valeur attendue. */
  async function connexionAdmin(e) {
    e.preventDefault();
    if (verif) return;
    setVerif(true);
    setCodeError("");
    try {
      const r = await fetch(API_DATES, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ code: codeInput, action: "verifier" }),
      });
      const data = await r.json().catch(() => null);
      if (r.status === 401) { setCodeError(t.admin.erreur); return; }
      if (r.status === 429) {
        const minutes = Math.max(1, Math.ceil(((data && data.reessayerDans) || 900) / 60));
        setCodeError(t.admin.tropDeTentatives.replace("{min}", String(minutes)));
        return;
      }
      if (r.status === 503 || (data && data.erreur === "base_non_configuree")) {
        setCodeError(t.admin.baseAbsente); return;
      }
      if (!r.ok || !data || !data.ok) {
        setCodeError(t.admin.erreurServeur); return;
      }
      setCodeSession(codeInput);        // sert à signer les modifications suivantes
      setBlocked(new Set(Array.isArray(data.dates) ? data.dates : []));
      setIsAdmin(true);
      setCodeInput("");
    } catch (err) {
      console.error("Connexion impossible :", err);
      setCodeError(t.admin.erreurServeur);
    } finally {
      setVerif(false);
    }
  }

  /* Filet : si la page change par un autre chemin, on repart du haut avant
     que le navigateur ne peigne la nouvelle page. */
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  /* Menu mobile : fige le fond, ferme sur Échap, libère au démontage */
  useEffect(() => {
    if (!menuOuvert) return;
    const posInitiale = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const surTouche = (e) => { if (e.key === "Escape") setMenuOuvert(false); };
    window.addEventListener("keydown", surTouche);
    return () => {
      document.body.style.overflow = posInitiale;
      window.removeEventListener("keydown", surTouche);
    };
  }, [menuOuvert]);

  /* Repasse en affichage bureau : le menu plein écran n'a plus lieu d'être */
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => { if (mq.matches) setMenuOuvert(false); };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    return suivreDefilement(() => {
      const y = window.scrollY;
      const texte = heroTexte.current;
      if (texte) texte.style.opacity = String(Math.max(0, 1 - y / 620));
      setNavSolid(y > window.innerHeight * 0.85);
    });
  }, [page]);

  /* Les dates bloquées viennent de la base commune : tous les visiteurs
     voient les mêmes. Auparavant elles ne vivaient que dans le navigateur
     de la personne qui les avait saisies. */
  useEffect(() => { (async () => {
    try {
      const r = await fetch(API_DATES, { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error("réponse " + r.status);
      const data = await r.json();
      setBlocked(new Set(Array.isArray(data.dates) ? data.dates : []));
    } catch (e) {
      console.error("Lecture des disponibilités impossible :", e);
      /* Le calendrier reste affiché, sans date barrée : mieux vaut ne rien
         barrer que barrer au hasard. */
    }
    setLoading(false);
  })(); }, []);

  /* L'écriture passe par le serveur, qui vérifie le code avant d'accepter. */
  async function toggleBlocked(key) {
    const avant = blocked;
    const next = new Set(blocked);
    next.has(key) ? next.delete(key) : next.add(key);
    setBlocked(next);            // retour visuel immédiat
    setSaving(true);
    setAdminErreur("");
    try {
      const r = await fetch(API_DATES, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ code: codeSession, action: "basculer", date: key }),
      });
      const data = await r.json().catch(() => null);
      if (!r.ok || !data || !data.ok) {
        throw new Error(data && data.erreur ? data.erreur : "réponse " + r.status);
      }
      setBlocked(new Set(data.dates));   // on s'aligne sur la base
    } catch (e) {
      console.error("Enregistrement de la date impossible :", e);
      setBlocked(avant);                 // on annule l'affichage optimiste
      setAdminErreur(t.admin.erreurEnreg);
    }
    setSaving(false);
  }

  const styleTag = (
    <style>{`
      .display{font-family:'Cormorant Garamond',serif;}
      .body-font{font-family:'Jost',sans-serif;font-weight:300;}
      .mono{font-family:'IBM Plex Mono',monospace;}
      /* Phrase de fin de « L'histoire » : sur une seule ligne. 20 px sur
         telephone tant qu'elle tient (elle demande 19,5 fois sa taille en
         largeur), un peu moins sur les ecrans les plus etroits ; 24 px
         ailleurs. balance evite un mot seul si elle devait passer a la ligne. */
      .citation-ligne{font-size:min(1.25rem,calc((100vw - 2rem) / 20));line-height:1.4;text-wrap:balance;}
      /* Titres coupes a un endroit choisi (« \n » dans le texte). --ligne-em
         est la largeur de leur plus longue ligne, en em, avec une petite marge :
         sur les petits telephones la taille se reduit juste assez pour que
         chaque ligne tienne ; au-dela, c'est la taille des autres titres
         (text-4xl, puis text-6xl des 640 px).
         Histoire : « Before it was a place, » = 8,32 em -> 8,4.
         Devis : « about your project » = 7,43 em -> 7,5. */
      .titre-coupe{font-size:min(2.25rem,calc((100vw - 4rem) / var(--ligne-em)));line-height:1.11;}
      /* Fleches de la galerie (ordinateur) : rond sable, trait encre, inverse au survol */
      .fleche-galerie{background:rgba(246,241,231,.92);color:#2B2118;border:1px solid #C7B79A;box-shadow:0 6px 24px rgba(43,33,24,.12);backdrop-filter:blur(6px);}
      .fleche-galerie:hover,.fleche-galerie:focus-visible{background:#2B2118;color:#F6F1E7;border-color:#2B2118;}
      @media (min-width:640px){.titre-coupe{font-size:3.75rem;line-height:1;}}
      @media (min-width:640px){.citation-ligne{font-size:1.5rem;line-height:2rem;}}
      html{scroll-behavior:smooth;}

      @keyframes fadeUp{from{opacity:0;transform:translateY(26px);}to{opacity:1;transform:none;}}
      @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
      @keyframes slowZoom{0%{transform:scale(1.02);}50%{transform:scale(1.14);}100%{transform:scale(1.02);}}
      @keyframes cueBob{0%,100%{transform:translateY(0);opacity:.75;}50%{transform:translateY(6px);opacity:1;}}
      @keyframes lineGrow{from{transform:scaleY(0);}to{transform:scaleY(1);}}
      @keyframes marquee{from{transform:translateX(0);}to{transform:translateX(-50%);}}

      .fu{animation:fadeUp 1.5s cubic-bezier(.22,1,.36,1) both;}
      .fi{animation:fadeIn 2.2s ease both;}
      .slow-zoom{animation:slowZoom 34s ease-in-out infinite;}
      .defile{scrollbar-width:none;-webkit-overflow-scrolling:touch;}
      .defile::-webkit-scrollbar{display:none;}
      .apparition{animation:apparition .45s ease both;}
      @keyframes apparition{from{opacity:0}to{opacity:1}}
      .cue{animation:cueBob 2.8s ease-in-out infinite;}
      .vline{animation:lineGrow 1.4s cubic-bezier(.22,1,.36,1) both;transform-origin:top;}
      .marquee{animation:marquee 60s linear infinite;width:max-content;}
      .marquee:hover{animation-play-state:paused;}

      @keyframes moteFloat{0%{transform:translate(0,0);opacity:0;}12%{opacity:1;}88%{opacity:1;}100%{transform:translate(var(--dx),var(--dy));opacity:0;}}
      @keyframes grainShift{0%{transform:translate(0,0);}10%{transform:translate(-4%,-3%);}20%{transform:translate(-8%,3%);}30%{transform:translate(3%,-8%);}40%{transform:translate(-2%,7%);}50%{transform:translate(-8%,4%);}60%{transform:translate(5%,0);}70%{transform:translate(0,6%);}80%{transform:translate(-6%,-2%);}90%{transform:translate(4%,4%);}100%{transform:translate(0,0);}}
      @keyframes letterIn{from{opacity:0;transform:translateY(52%) rotate(3deg);}to{opacity:1;transform:none;}}
      @keyframes introName{from{opacity:0;letter-spacing:.5em;}to{opacity:1;letter-spacing:.02em;}}
      @keyframes introRule{from{transform:scaleX(0);}to{transform:scaleX(1);}}
      @keyframes glowPulse{0%,100%{opacity:.25;}50%{opacity:.6;}}
      @keyframes tick{0%,100%{transform:translateY(0);}50%{transform:translateY(-3px);}}

      .mote{position:absolute;border-radius:9999px;animation-name:moteFloat;animation-timing-function:ease-out;animation-iteration-count:infinite;filter:blur(.4px);}
      .grain{opacity:.045;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");animation:grainShift 1s steps(2) infinite;}
      .letter{animation:letterIn 1.1s cubic-bezier(.22,1,.36,1) both;}
      .intro-name{animation:introName 1.6s cubic-bezier(.22,1,.36,1) both;}
      .intro-rule{animation:introRule 1.4s cubic-bezier(.22,1,.36,1) both .6s;transform-origin:center;}
      .halo{animation:glowPulse 7s ease-in-out infinite;}
      .tick{animation:tick 3s ease-in-out infinite;}
      .gal-fig{transition:transform .8s cubic-bezier(.22,1,.36,1);}
      .gal-fig:hover{transform:translateY(-10px);}
      .gal-img{transition:transform 1.6s cubic-bezier(.22,1,.36,1),filter 1s;filter:saturate(.94);}
      .gal-fig:hover .gal-img{transform:scale(1.08);filter:saturate(1.1);}
      @keyframes derive3{0%{transform:translate3d(4%,-16%,0) scale(1.2);}50%{transform:translate3d(-8%,14%,0) scale(1.45);}100%{transform:translate3d(4%,-16%,0) scale(1.2);}}
      @keyframes passage{0%{transform:translateX(-130%) skewX(-14deg);opacity:0;}8%{opacity:.5;}22%{opacity:.5;}34%{transform:translateX(130%) skewX(-14deg);opacity:0;}100%{transform:translateX(130%) skewX(-14deg);opacity:0;}}

      /* Les taches de lumiere etaient des degrades floutes par filter:blur(70-90px),
         recalcule a chaque image pendant qu'elles derivent : l'ouverture
         tombait a 15 images/s sur iPhone. Le flou est remplace par un degrade
         deja adouci, qui va jusqu'au bord d'un cadre agrandi de la largeur de
         l'ancien flou (padding + marge negative) : meme halo, sans calcul. */
      .nappe{position:absolute;box-sizing:content-box;padding:70px;margin:-70px;will-change:transform;}
      .nappe-c{width:60%;height:70%;left:26%;top:8%;background:radial-gradient(closest-side,rgba(243,220,174,0.164) 0%,rgba(243,220,174,0.159) 12%,rgba(243,220,174,0.144) 24%,rgba(243,220,174,0.121) 36%,rgba(243,220,174,0.093) 48%,rgba(243,220,174,0.064) 60%,rgba(243,220,174,0.036) 72%,rgba(243,220,174,0.015) 84%,rgba(243,220,174,0) 100%);animation:derive3 54s ease-in-out infinite;}
      .balayage{position:absolute;inset:-25% -60%;background:linear-gradient(100deg,transparent 38%,rgba(248,231,196,.16) 48%,rgba(248,231,196,.26) 52%,rgba(248,231,196,.16) 56%,transparent 66%);animation:passage 20s ease-in-out infinite;will-change:transform;}
      .sep-col{border-right:none;}
      @media (min-width:1024px){ .sep-col{border-right:1px solid #C7B79A;} }
      @keyframes washA{0%{transform:translate3d(-12%,-6%,0) scale(1.1);}50%{transform:translate3d(14%,8%,0) scale(1.4);}100%{transform:translate3d(-12%,-6%,0) scale(1.1);}}
      @keyframes washB{0%{transform:translate3d(16%,10%,0) scale(1.35);}50%{transform:translate3d(-10%,-8%,0) scale(1.1);}100%{transform:translate3d(16%,10%,0) scale(1.35);}}
      @keyframes washC{0%{transform:translate3d(2%,-14%,0) scale(1.2);}50%{transform:translate3d(-6%,12%,0) scale(1.5);}100%{transform:translate3d(2%,-14%,0) scale(1.2);}}
      .wash{position:absolute;box-sizing:content-box;padding:90px;margin:-90px;will-change:transform;}
      .wash-a{width:70%;height:80%;left:-14%;top:-18%;background:radial-gradient(closest-side,rgba(107,115,85,0.164) 0%,rgba(107,115,85,0.159) 12%,rgba(107,115,85,0.144) 24%,rgba(107,115,85,0.121) 36%,rgba(107,115,85,0.093) 48%,rgba(107,115,85,0.064) 60%,rgba(107,115,85,0.036) 72%,rgba(107,115,85,0.015) 84%,rgba(107,115,85,0) 100%);animation:washA 58s ease-in-out infinite;}
      .wash-b{width:66%;height:76%;right:-16%;bottom:-20%;background:radial-gradient(closest-side,rgba(181,101,74,0.131) 0%,rgba(181,101,74,0.127) 12%,rgba(181,101,74,0.115) 24%,rgba(181,101,74,0.097) 36%,rgba(181,101,74,0.075) 48%,rgba(181,101,74,0.051) 60%,rgba(181,101,74,0.029) 72%,rgba(181,101,74,0.012) 84%,rgba(181,101,74,0) 100%);animation:washB 74s ease-in-out infinite;}
      .wash-c{width:58%;height:66%;left:30%;top:12%;background:radial-gradient(closest-side,rgba(199,183,154,0.246) 0%,rgba(199,183,154,0.239) 12%,rgba(199,183,154,0.216) 24%,rgba(199,183,154,0.182) 36%,rgba(199,183,154,0.14) 48%,rgba(199,183,154,0.096) 60%,rgba(199,183,154,0.054) 72%,rgba(199,183,154,0.022) 84%,rgba(199,183,154,0) 100%);animation:washC 66s ease-in-out infinite;}
      .grain-doux{position:absolute;inset:0;opacity:.04;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)'/%3E%3C/svg%3E");}
      .day-cell{transition:color .3s,transform .25s;}
      .day-cell:hover:not(:disabled){transform:scale(1.25);color:#B5654A;}
      .champ-date{color:#2B2118;border-bottom:1px solid #8C816D;transition:color .35s,border-color .35s;}
      .champ-date-vide{color:#6D6654;}
      .champ-date:hover,.champ-date:focus-visible{color:#B5654A;border-color:#B5654A;}
      .link-u{position:relative;}
      .link-u::after{content:'';position:absolute;left:0;bottom:-4px;height:1px;width:100%;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .6s cubic-bezier(.22,1,.36,1);}
      .link-u:hover::after{transform:scaleX(1);transform-origin:left;}
      .btn{position:relative;overflow:hidden;transition:color .5s;}
      /* Le voile de survol prend --btn-fill. On n'utilise plus currentColor :
         un color défini en ligne l'emporte sur la règle :hover, et le voile
         se remplissait alors de la couleur du texte, le rendant illisible. */
      .btn::before{content:'';position:absolute;inset:0;background:var(--btn-fill,#2B2118);transform:translateY(101%);transition:transform .6s cubic-bezier(.22,1,.36,1);}
      .btn:hover::before{transform:translateY(0);}
      .btn span{position:relative;z-index:1;transition:color .5s;}
      .btn-solid:hover span{color:var(--btn-fill-text,#F6F1E7);}
      .zoom-wrap img,.zoom-wrap>div{transition:transform 1.4s cubic-bezier(.22,1,.36,1),filter 1s;}
      .zoom-wrap:hover img,.zoom-wrap:hover>div{transform:scale(1.07);}
      .presta{transition:padding-left .6s cubic-bezier(.22,1,.36,1),color .5s;}
      .presta:hover{padding-left:16px;}
      .presta .arr{opacity:0;transform:translateX(-8px);transition:opacity .5s,transform .5s;}
      .presta:hover .arr{opacity:1;transform:translateX(0);}
      input,select,textarea{transition:border-color .4s,background .4s;}
      /* text-align seul ne centre pas la valeur affichée d'une liste
         déroulante : c'est text-align-last qui gouverne cette ligne. */
      select{text-align:center;text-align-last:center;}
      select option{text-align:center;}
      /* Invite « Choisissez une experience » : meme gris que l'invite de date.
         Les choix de la liste gardent la couleur du texte. */
      .champ-type-vide{color:#6D6654;}
      .champ-type-vide option{color:#2B2118;}

      /* Lisibilité sur téléphone. Les petites mentions en capitales passent
         à 12 px, leur interlettrage est resserré, les textes courants passent
         à 17 px (16 px pour les notes et les champs du formulaire, ce qui
         évite aussi le zoom automatique d'iOS). Le rendu ordinateur, où la
         distance de lecture est plus grande, reste inchangé. */
      @media (max-width:640px){
        .text-\\[8px\\],.text-\\[9px\\],.text-\\[10px\\],.text-\\[11px\\]{font-size:12px;}
        .mono.uppercase{letter-spacing:.16em;}
        .body-font.uppercase{letter-spacing:.18em;}
        .texte{font-size:17px;line-height:1.7;}
        .texte-sm{font-size:16px;line-height:1.65;}
      }
      /* Boutons du hero : même hauteur, même largeur, zone de toucher large. */
      .bouton-hero{min-height:54px;}
      @media (min-width:640px){.bouton-hero{min-width:290px;}}
      input:focus,select:focus,textarea:focus{outline:none;border-color:#626A4E !important;}
      ::selection{background:#B5654A;color:#F6F1E7;}
      @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none !important;transition-duration:.01ms !important;}}
    `}</style>
  );

  const selecteurHero = (
    <div className="fu flex items-center justify-center gap-0 rounded-full overflow-hidden mx-auto mb-8"
      style={{ animationDelay: "2.1s", border: "1px solid rgba(246,241,231,.45)",
               background: "rgba(30,22,14,.32)", backdropFilter: "blur(8px)", width: "fit-content" }}>
      {["fr", "en"].map((l) => (
        <button key={l} onClick={() => setLang(l)}
          className="mono text-[10px] uppercase tracking-[0.22em] px-5 min-h-[44px] transition-colors duration-500"
          style={{ background: lang === l ? "#F6F1E7" : "transparent",
                   color: lang === l ? "#2B2118" : "rgba(246,241,231,.9)" }}>
          {l}
        </button>
      ))}
    </div>
  );

  const selecteurNav = (
    <div className="flex items-center rounded-full overflow-hidden" style={{ border: "1px solid #C7B79A" }}>
      {["fr", "en"].map((l) => (
        <button key={l} onClick={() => setLang(l)}
          className="mono text-[9px] uppercase tracking-[0.18em] px-2.5 py-1 transition-colors duration-500"
          style={{ background: lang === l ? "#2B2118" : "transparent",
                   color: lang === l ? "#F6F1E7" : "#626A4E" }}>
          {l}
        </button>
      ))}
    </div>
  );

  /* ══════════ ADMIN ══════════ */
  if (adminOpen) {
    return (
      <div style={{ background: "#EDE4D3", color: "#2B2118" }} className="min-h-screen">
        {styleTag}
        <header className="max-w-3xl mx-auto px-8 pt-10 flex justify-between items-center">
          <span className="display text-xl tracking-wide">{t.admin.titre}</span>
          <button onClick={() => { setAdminOpen(false); setIsAdmin(false); setCodeInput(""); }}
            className="mono text-[10px] uppercase tracking-[0.25em] flex items-center gap-2 link-u" style={{ color: A_TERRE }}><LogOut size={13} /> {t.admin.quitter}</button>
        </header>
        <div className="max-w-3xl mx-auto px-8 py-16 fu">
          {!isAdmin ? (
            <form onSubmit={connexionAdmin} className="max-w-sm">
              <Eyebrow>{t.admin.acces}</Eyebrow>
              <h1 className="display text-4xl mb-8" style={{ fontWeight: 300 }}>{t.admin.code}</h1>
              <div className="relative">
                <input type={codeVisible ? "text" : "password"} value={codeInput} aria-label={t.admin.codePh}
                  onChange={(e) => setCodeInput(e.target.value)} autoComplete="current-password"
                  className="body-font w-full pl-0 pr-12 py-3 bg-transparent"
                  style={{ borderBottom: "1px solid #8C816D" }} placeholder={t.admin.codePh} />
                <button type="button" onClick={() => setCodeVisible(!codeVisible)}
                  aria-label={codeVisible ? t.admin.masquer : t.admin.afficher}
                  aria-pressed={codeVisible}
                  className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-11 h-11 transition-opacity hover:opacity-100 opacity-55"
                  style={{ color: "#626A4E" }}>
                  {codeVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {codeError && <p className="body-font text-sm mt-3" style={{ color: "#97543E" }} role="alert">{codeError}</p>}
              <button type="submit" disabled={verif || !codeInput}
                className="btn btn-solid body-font mt-8 px-10 py-3.5 text-sm uppercase tracking-[0.2em] disabled:opacity-60"
                style={{ background: "#666E51", color: "#F6F1E7" }}>
                <span className="inline-flex items-center gap-3">
                  {verif && <Loader2 size={14} className="animate-spin" />}
                  {verif ? t.admin.verification : t.admin.ouvrir}
                </span>
              </button>
            </form>
          ) : (
            <>
              <Eyebrow>{t.admin.dispo}</Eyebrow>
              <h1 className="display text-4xl mb-4" style={{ fontWeight: 300 }}>{t.admin.bloquer}</h1>
              <p className="body-font texte-sm text-sm mb-10 max-w-lg" style={{ color: C_TEXTE }}>
                {t.admin.aide}
              </p>
              {loading ? <Loader2 className="animate-spin" color="#B5654A" /> : <Calendrier blocked={blocked} admin lang={lang} onDayClick={toggleBlocked} />}
              {saving && <p className="mono text-[10px] flex items-center gap-2 mt-2" style={{ color: "#626A4E" }}><Loader2 size={11} className="animate-spin" /> {t.admin.enreg}</p>}
              {adminErreur && <p className="body-font text-sm mt-3" style={{ color: "#97543E" }} role="alert">{adminErreur}</p>}
              <div className="mt-12 max-w-xl">
                <p className="mono text-[10px] uppercase tracking-[0.25em] mb-4" style={{ color: "#626A4E" }}>{t.admin.bloquees} ({blocked.size})</p>
                {blocked.size === 0 ? <p className="body-font texte-sm text-sm" style={{ color: C_TEXTE }}>{t.admin.aucune}</p> : (
                  <div className="flex flex-wrap gap-2">
                    {[...blocked].sort().map((k) => { const [y, m, d] = k.split("-");
                      return <button key={k} onClick={() => toggleBlocked(k)} className="mono text-[10px] px-3 py-1.5 transition-colors hover:opacity-70"
                        style={{ border: "1px solid " + A_TERRE, color: A_TERRE }}>{d}/{m}/{y} ×</button>; })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ══════════ PAGE VISITE PRIVÉE ══════════
     Envoyée par lien aux professionnels. Aucun lien du site n'y mène et
     elle n'est pas indexée. Sur téléphone, chaque espace se parcourt au
     doigt, et un toucher ouvre la photo en plein écran. */
  if (page === "visite") {
    const tv = t.visite;
    const espaces = VISITE.map((e, k) => ({ ...e, ...tv.chapitres[e.id], n: k + 1 }));
    const ouvert = plein && espaces.find((e) => e.id === plein.id);
    return (
      <div style={{ background: "#EDE4D3", color: "#2B2118", overflowX: "clip" }} className="min-h-screen">
        {styleTag}
        <Grain />
        <Progression />

        <main>
        {/* HERO */}
        <section className="relative h-[100svh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img src={P_VISITE_HERO} alt="" className="w-full h-full object-cover slow-zoom" style={{ objectPosition: "center 62%" }} />
          </div>
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 90% 46% at 50% 50%, rgba(20,14,8,.40) 0%, rgba(20,14,8,.28) 60%, rgba(20,14,8,0) 100%), linear-gradient(to bottom, rgba(20,14,8,.26) 0%, rgba(20,14,8,.06) 25%, rgba(20,14,8,.06) 75%, rgba(20,14,8,.24) 100%)" }} />
          <div className="relative h-full flex flex-col items-center justify-center text-center px-6 pb-20" ref={heroTexte}>
            {selecteurHero}
            <p className="fi mono uppercase tracking-[0.3em] sm:tracking-[0.45em] text-[11px] mb-8 sm:mb-9"
              style={{ color: "#F6F1E7", animationDelay: ".3s", textShadow: "0 1px 3px rgba(0,0,0,.55), 0 2px 18px rgba(0,0,0,.5)" }}>
              Daughter of Gaïa{" • "}{tv.sur}
            </p>
            <h1 className="fu display leading-[1.02] text-[11vw] sm:text-[4.6rem] lg:text-[5.6rem] max-w-4xl text-balance"
              style={{ color: "#F6F1E7", fontWeight: 300, animationDelay: ".6s", textShadow: "0 4px 40px rgba(0,0,0,.4)" }}>
              {tv.titre}
            </h1>
            <p className="fu body-font texte text-base sm:text-xl max-w-xl leading-relaxed mt-8 sm:mt-10 text-balance"
              style={{ color: "rgba(246,241,231,.94)", animationDelay: "1.1s", textShadow: "0 2px 20px rgba(0,0,0,.45)" }}>
              {tv.accroche}
            </p>
            <div className="fu mt-10 sm:mt-12" style={{ animationDelay: "1.4s" }}>
              <a href="#intro-v" className="btn btn-solid body-font bouton-hero px-11 text-[12px] uppercase tracking-[0.2em] sm:tracking-[0.28em] inline-flex items-center justify-center"
                style={{ background: "#F6F1E7", color: "#2B2118" }}><span>{tv.btn}</span></a>
            </div>
          </div>
          <div className="absolute bottom-7 inset-x-0 flex justify-center z-10 pointer-events-none">
            <a href="#intro-v" className="cue pointer-events-auto p-3" aria-label="Faire défiler">
              <ChevronDown size={20} color="rgba(246,241,231,.8)" />
            </a>
          </div>
        </section>

        {/* NAV */}
        <nav className="sticky top-0 z-40 transition-all duration-700"
          style={{ background: navSolid ? "rgba(237,228,211,.94)" : "rgba(237,228,211,0)", backdropFilter: navSolid ? "blur(8px)" : "none" }}>
          <div className="max-w-6xl mx-auto px-8 py-5 flex flex-col items-center gap-3 transition-opacity duration-500"
            style={{ opacity: navSolid ? 1 : 0, pointerEvents: navSolid ? "auto" : "none" }}>
            <button onClick={() => allerA("accueil")} className="display text-base tracking-[0.08em] flex items-center min-h-[44px]">Daughter of Gaïa</button>
            <div className="hidden sm:flex items-center gap-6 lg:gap-8 mono text-[10px] uppercase tracking-[0.2em] leading-none" style={{ color: "#626A4E" }}>
              {espaces.map((e) => <a key={e.id} href={`#v-${e.id}`} className="link-u">{e.nav}</a>)}
              <a href="#contact-v" className="link-u" style={{ color: A_TERRE }}>{tv.contactE}</a>
              {selecteurNav}
            </div>
          </div>
        </nav>

        <BoutonMenu onClick={() => setMenuOuvert(true)} label={t.nav.ouvrirMenu}
          ouvert={menuOuvert} surFondClair={navSolid} masqueDes="sm" />
        <MenuMobile ouvert={menuOuvert} fermer={() => setMenuOuvert(false)}
          t={t} lang={lang} setLang={setLang} masqueDes="sm"
          entrees={[
            ...espaces.map((e) => ({ href: `#v-${e.id}`, texte: e.nav })),
            { href: "#contact-v", texte: tv.contactE, accent: true },
          ]} />

        {/* INTRO ET CHIFFRES */}
        <section id="intro-v" className="relative max-w-4xl mx-auto px-8 pt-24 sm:pt-32 pb-16 sm:pb-24 text-center">
          <FondAbstrait intensite={0.85} />
          <div className="relative">
            <Reveal>
              <WordReveal className="display text-3xl sm:text-5xl leading-[1.15] text-balance" style={{ fontWeight: 300 }}>
                {tv.introT}
              </WordReveal>
            </Reveal>
            <Reveal delay={300}>
              <p className="body-font texte mt-8 sm:mt-10 max-w-xl mx-auto leading-relaxed" style={{ color: C_TEXTE }}>
                {tv.intro}
              </p>
            </Reveal>
            <Reveal delay={450}>
              <ul className="grid grid-cols-2 sm:grid-cols-4 gap-y-10 gap-x-6 mt-14 sm:mt-20">
                {tv.chiffres.map((c) => (
                  <li key={c.v}>
                    <p className="display text-3xl sm:text-4xl" style={{ fontWeight: 300 }}>{c.v}</p>
                    <p className="body-font texte-sm text-sm mt-2" style={{ color: C_TEXTE }}>{c.t}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* LES ESPACES */}
        {espaces.map((e) => (
          <section key={e.id} id={`v-${e.id}`} className="py-14 sm:py-20 scroll-mt-24" style={{ borderTop: "1px solid rgba(199,183,154,.55)" }}>
            <div className="max-w-6xl mx-auto px-6 sm:px-8 mb-8 sm:mb-10 grid sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-6 sm:gap-14 items-end">
              <Reveal>
                <p className="mono text-[11px] uppercase tracking-[0.2em] mb-4" style={{ color: A_OLIVE }}>
                  {String(e.n).padStart(2, "0")}{"  "}/{"  "}{String(espaces.length).padStart(2, "0")}
                </p>
                <h2 className="display text-[2.1rem] sm:text-5xl leading-[1.1]" style={{ fontWeight: 300 }}>{e.titre}</h2>
              </Reveal>
              <Reveal delay={150}>
                <p className="body-font texte leading-relaxed" style={{ color: C_TEXTE }}>{e.texte}</p>
                {e.reperes.length > 0 && (
                  <ul className="flex flex-wrap gap-2 mt-5">
                    {e.reperes.map((r) => (
                      <li key={r} className="mono text-[11px] uppercase tracking-[0.14em] px-3 py-2 rounded-full"
                        style={{ border: "1px solid #C7B79A", color: "#2B2118" }}>{r}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
            <Reveal delay={200}>
              <Defilement photos={e.photos} titre={e.titre} legendes={e.legendes} tv={tv} ouvrir={(i) => setPlein({ id: e.id, i })} />
            </Reveal>
          </section>
        ))}
        </main>

        {ouvert && (
          <Visionneuse photos={ouvert.photos} depart={plein.i} titre={ouvert.titre} legendes={ouvert.legendes} tv={tv} fermer={() => setPlein(null)} />
        )}

        {/* CONTACT */}
        <footer id="contact-v" style={{ background: "#2B2118", color: "#EDE4D3" }}>
          <div className="max-w-3xl mx-auto px-8 py-20 sm:py-28 text-center">
            <Reveal>
              <Eyebrow light>{tv.contactE}</Eyebrow>
              <p className="display text-4xl sm:text-6xl leading-tight text-balance" style={{ fontWeight: 300 }}>
                {tv.contactT}
              </p>
              <p className="body-font texte mt-8 max-w-lg mx-auto leading-relaxed" style={{ color: "rgba(237,228,211,.8)" }}>
                {tv.contactP}
              </p>
            </Reveal>
            <Reveal delay={160}>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-5 mt-12 w-full max-w-[320px] sm:max-w-none mx-auto">
                <a href={`https://wa.me/21628980970?text=${encodeURIComponent(tv.whatsappMsg)}`} target="_blank" rel="noopener noreferrer"
                  className="btn btn-solid body-font inline-flex items-center justify-center gap-3 min-h-[54px] px-9 text-[12px] uppercase tracking-[0.18em] sm:tracking-[0.22em]"
                  style={{ background: "#EDE4D3", color: "#2B2118" }}><MessageCircle size={15} /><span>{tv.whatsapp}</span></a>
                <a href="/#devis" className="btn btn-solid body-font inline-flex items-center justify-center min-h-[54px] px-9 text-[12px] uppercase tracking-[0.18em] sm:tracking-[0.22em]"
                  style={{ border: "1px solid rgba(237,228,211,.6)", color: "#EDE4D3", background: "transparent", "--btn-fill": "#EDE4D3", "--btn-fill-text": "#2B2118" }}><span>{tv.devis}</span></a>
              </div>
              <div className="mt-12 space-y-4">
                <a href="tel:+21628980970" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                  <Phone size={14} /> +216 28 980 970
                </a>
                <a href="mailto:contact@daughterofgaia.com" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                  <Mail size={14} /> contact@daughterofgaia.com
                </a>
                <p className="body-font texte-sm text-sm flex items-center justify-center gap-3" style={{ color: "rgba(237,228,211,.82)" }}>
                  <MapPin size={14} /> 64 avenue Fattouma Bourguiba, Soukra, Tunis
                </p>
              </div>
            </Reveal>
            <Reveal delay={280}>
              <button onClick={() => allerA("accueil")}
                className="body-font text-[11px] uppercase tracking-[0.22em] inline-flex items-center gap-3 mt-14 min-h-[44px] px-2 link-u"
                style={{ color: "rgba(237,228,211,.72)" }}>
                {tv.retour} <ArrowRight size={12} />
              </button>
            </Reveal>
          </div>
        </footer>
      </div>
    );
  }

  /* ══════════ PAGE TOURNAGES ══════════ */
  if (page === "tournages") {
    return (
      <div style={{ background: "#EDE4D3", color: "#2B2118", overflowX: "clip" }} className="min-h-screen">
        {styleTag}
        <Grain />
        <Progression />

        <main>
        {/* HERO */}
        <section className="relative h-[100svh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img src={V_HERO} alt={t.decors[1].t}
              className="w-full h-full object-cover slow-zoom" style={{ objectPosition: "center 55%" }} />
          </div>
          {/* Voile de lisibilite : une ombre douce seulement derriere le texte,
              bords presque clairs. L'ancien degrade assombrissait toute la photo
              (jusqu'a 74 % en bas) et se lisait comme des ombres noires. */}
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 90% 46% at 50% 50%, rgba(20,14,8,.38) 0%, rgba(20,14,8,.26) 60%, rgba(20,14,8,0) 100%), linear-gradient(to bottom, rgba(20,14,8,.22) 0%, rgba(20,14,8,.06) 25%, rgba(20,14,8,.06) 75%, rgba(20,14,8,.20) 100%)" }} />
          <LumiereFiltree />

          <div className="relative h-full flex flex-col items-center justify-center text-center px-6 pb-20"
            ref={heroTexte}>
            {selecteurHero}
            <p className="fi mono uppercase tracking-[0.45em] text-[9px] sm:text-[11px] mb-9"
              style={{ color: "rgba(246,241,231,.82)", animationDelay: ".3s" }}>
              {t.tournages.sur}
            </p>
            <h1 className="fu display leading-[0.98] text-[10vw] sm:text-[4.6rem] lg:text-[6rem] max-w-4xl"
              style={{ color: "#F6F1E7", fontWeight: 300, animationDelay: ".6s", textShadow: "0 4px 40px rgba(0,0,0,.4)" }}>
              {t.tournages.titre}
            </h1>
            <p className="fu body-font text-base sm:text-xl max-w-xl leading-relaxed mt-10"
              style={{ color: "rgba(246,241,231,.94)", animationDelay: "1.1s", textShadow: "0 2px 20px rgba(0,0,0,.4)" }}>
              {t.tournages.accroche}
            </p>
            <div className="fu mt-12" style={{ animationDelay: "1.4s" }}>
              <a href="#decors" className="btn btn-solid body-font px-11 py-4 text-[11px] uppercase tracking-[0.28em] inline-block"
                style={{ background: "#F6F1E7", color: "#2B2118" }}><span>{t.tournages.btn}</span></a>
            </div>
          </div>

          <div className="absolute bottom-7 inset-x-0 flex justify-center z-10 pointer-events-none">
            <a href="#intro-t" className="cue pointer-events-auto p-3" aria-label="Faire défiler">
              <ChevronDown size={20} color="rgba(246,241,231,.8)" />
            </a>
          </div>
        </section>

        {/* NAV */}
        <nav className="sticky top-0 z-40 transition-all duration-700"
          style={{ background: navSolid ? "rgba(237,228,211,.94)" : "rgba(237,228,211,0)", backdropFilter: navSolid ? "blur(8px)" : "none" }}>
          <div className="max-w-6xl mx-auto px-8 py-5 flex flex-col items-center gap-3 transition-opacity duration-500"
            style={{ opacity: navSolid ? 1 : 0, pointerEvents: navSolid ? "auto" : "none" }}>
            <button onClick={() => allerA("accueil")} className="display text-base tracking-[0.08em] flex items-center min-h-[44px]">Daughter of Gaïa</button>
            <div className="hidden sm:flex items-center gap-8 mono text-[10px] uppercase tracking-[0.2em] leading-none" style={{ color: "#626A4E" }}>
              <a href="#decors" className="link-u">{t.tournages.nav.decors}</a>
              <a href="#maison" className="link-u">{t.tournages.nav.maison}</a>
              <a href="#pratique" className="link-u">{t.tournages.nav.pratique}</a>
              <button onClick={() => allerA("accueil")} className="link-u uppercase tracking-[0.2em]">{t.tournages.nav.domaine}</button>
              <a href="#contact-t" className="link-u" style={{ color: A_TERRE }}>{t.tournages.nav.contact}</a>
              {selecteurNav}
            </div>
          </div>
        </nav>

        {/* MENU MOBILE — la nav ci-dessus disparaît sous 640px */}
        <BoutonMenu onClick={() => setMenuOuvert(true)} label={t.nav.ouvrirMenu}
          ouvert={menuOuvert} surFondClair={navSolid} masqueDes="sm" />
        <MenuMobile ouvert={menuOuvert} fermer={() => setMenuOuvert(false)}
          t={t} lang={lang} setLang={setLang} masqueDes="sm"
          entrees={[
            { href: "#decors", texte: t.tournages.nav.decors },
            { href: "#maison", texte: t.tournages.nav.maison },
            { href: "#pratique", texte: t.tournages.nav.pratique },
            { texte: t.tournages.nav.domaine, onClick: () => allerA("accueil") },
            { href: "#contact-t", texte: t.tournages.nav.contact, accent: true },
          ]} />

        {/* INTRO */}
        <section id="intro-t" className="relative max-w-4xl mx-auto px-8 pt-32 pb-24 text-center">
          <FondAbstrait intensite={0.85} />
          <div className="relative">
            <Reveal>
              <WordReveal className="display text-3xl sm:text-5xl leading-[1.15]" style={{ fontWeight: 300 }}>
                {t.tournages.introT}
              </WordReveal>
            </Reveal>
            <Reveal delay={350}>
              <p className="body-font texte mt-10 max-w-xl mx-auto leading-relaxed" style={{ color: C_TEXTE }}>
                {t.tournages.intro}
              </p>
            </Reveal>
          </div>
        </section>

        {/* LES DÉCORS */}
        <section id="decors" className="py-16">
          <div className="max-w-4xl mx-auto px-8 text-center mb-16">
            <Reveal><Eyebrow ton={A_OLIVE}>{t.tournages.decorsE}</Eyebrow></Reveal>
            <WordReveal className="display text-4xl sm:text-6xl" style={{ fontWeight: 300 }}>
              {t.tournages.decorsT}
            </WordReveal>
          </div>
          <div className="space-y-24">
            {t.decors.map((d, i) => (
              <div key={i}>
                <VoletsReveal className="relative w-full h-[50vh] sm:h-[74vh] zoom-wrap">
                  <div className="absolute inset-0 -top-14 -bottom-14">
                    <img src={DECOR_IMG[i].src} alt={d.t} loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ objectPosition: DECOR_IMG[i].pos }} />
                  </div>
                </VoletsReveal>
                <Reveal delay={120}>
                  <div className="max-w-2xl mx-auto px-8 mt-10 text-center">
                    <span className="mono text-[10px]" style={{ color: A_TERRE }}>{d.n}</span>
                    <h3 className="display text-2xl sm:text-4xl mt-3 mb-4" style={{ fontWeight: 300 }}>{d.t}</h3>
                    <p className="body-font texte leading-relaxed max-w-xl mx-auto" style={{ color: C_TEXTE }}>{d.d}</p>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </section>

        {/* LA MAISON */}
        <section id="maison" className="relative max-w-3xl mx-auto px-8 py-32 text-center">
          <FondAbstrait intensite={0.6} />
          <div className="relative">
            <Reveal><Eyebrow ton={A_TERRE}>{t.tournages.maisonE}</Eyebrow></Reveal>
            <WordReveal className="display text-4xl sm:text-6xl mb-8" style={{ fontWeight: 300 }}>
              {t.tournages.maisonT}
            </WordReveal>
            <Reveal delay={200}>
              <p className="body-font texte leading-relaxed max-w-xl mx-auto" style={{ color: C_TEXTE }}>
                {t.tournages.maison1}
              </p>
              <p className="body-font texte leading-relaxed max-w-xl mx-auto mt-6" style={{ color: C_TEXTE }}>
                {t.tournages.maison2}
              </p>
            </Reveal>
          </div>
        </section>

        {/* EN PRATIQUE */}
        <section id="pratique" className="relative max-w-5xl mx-auto px-8 py-24 text-center">
          <FondAbstrait intensite={0.5} />
          <div className="relative">
            <Reveal><Eyebrow ton={A_OLIVE}>{t.tournages.pratiqueE}</Eyebrow></Reveal>
            <WordReveal className="display text-4xl sm:text-6xl mb-16" style={{ fontWeight: 300 }}>
              {t.tournages.pratiqueT}
            </WordReveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
              {t.atouts.map((a, i) => (
                <Reveal key={i} delay={i * 110}>
                  <div className="text-center">
                    <span className="mono text-[10px]" style={{ color: A_TERRE }}>{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="display text-2xl mt-4 mb-3" style={{ fontWeight: 400 }}>{a.t}</h3>
                    <p className="body-font texte leading-relaxed" style={{ color: C_TEXTE }}>{a.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={300}>
              <p className="body-font texte-sm text-sm mt-12 sm:mt-16 max-w-xl mx-auto" style={{ color: "#5a4f42" }}>
                {t.tournages.pratiqueN}
              </p>
            </Reveal>
          </div>
        </section>
        </main>

        {/* CONTACT */}
        <footer id="contact-t" style={{ background: "#2B2118", color: "#EDE4D3" }}>
          <div className="max-w-3xl mx-auto px-8 py-28 text-center">
            <Reveal>
              <Eyebrow light>{t.tournages.contactE}</Eyebrow>
              <p className="display text-4xl sm:text-6xl leading-tight" style={{ fontWeight: 300 }}>
                {t.tournages.contactT}
              </p>
              <p className="body-font mt-8 max-w-lg mx-auto leading-relaxed" style={{ color: "rgba(237,228,211,.75)" }}>
                {t.tournages.contactP}
              </p>
            </Reveal>
            <Reveal delay={160}>
              <div className="mt-14 space-y-4">
                <a href="mailto:contact@daughterofgaia.com" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                  <Mail size={14} /> contact@daughterofgaia.com
                </a>
                <a href="tel:+21628980970" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                  <Phone size={14} /> +216 28 980 970
                </a>
                <p className="body-font texte-sm text-sm flex items-center justify-center gap-3" style={{ color: "rgba(237,228,211,.82)" }}>
                  <MapPin size={14} /> 64 avenue Fattouma Bourguiba, Soukra, Tunis
                </p>
              </div>
            </Reveal>
            <Reveal delay={280}>
              <button onClick={() => allerA("accueil")}
                className="body-font text-[10px] uppercase tracking-[0.25em] inline-flex items-center gap-3 mt-16 min-h-[44px] px-2 link-u"
                style={{ color: "rgba(237,228,211,.6)" }}>
                <ArrowLeft size={12} /> {t.tournages.retour}
              </button>
            </Reveal>
          </div>
        </footer>
      </div>
    );
  }

  /* ══════════ SITE ══════════ */
  return (
    <div style={{ background: "#EDE4D3", color: "#2B2118", overflowX: "clip" }} className="min-h-screen">
      {styleTag}
      <Rideau />
      <Grain />
      <Progression />

      <main>
      {/* ── HERO ── */}
      <section className="relative h-[100svh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <Diaporama images={[
            { src: P_OUVERTURE, alt: t.hero.alt, pos: "42% center" },
          ]} />
        </div>
        {/* Voile de lisibilite : une ombre douce seulement derriere le texte,
            bords presque clairs. L'ancien degrade assombrissait toute la photo
            (jusqu'a 74 % en bas) et se lisait comme des ombres noires. */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 90% 46% at 50% 50%, rgba(20,14,8,.38) 0%, rgba(20,14,8,.26) 60%, rgba(20,14,8,0) 100%), linear-gradient(to bottom, rgba(20,14,8,.22) 0%, rgba(20,14,8,.06) 25%, rgba(20,14,8,.06) 75%, rgba(20,14,8,.20) 100%)" }} />
        <LumiereFiltree />

        <div className="relative h-full flex flex-col items-center justify-center text-center px-6 pb-20 sm:pb-14"
          ref={heroTexte}>
          {selecteurHero}
          {/* Ce que l'on propose et où, lisible en un coup d'œil : la mention
              tient sur une seule ligne, téléphone compris. */}
          <p className="fi mono uppercase tracking-[0.16em] sm:tracking-[0.4em] text-[11px] sm:text-[12px] mb-6 sm:mb-9 leading-[1.9] whitespace-nowrap"
            style={{ color: "#F6F1E7", animationDelay: "2.4s", textShadow: "0 1px 3px rgba(0,0,0,.55), 0 2px 18px rgba(0,0,0,.5)" }}>
            {t.hero.sur1}{"\u00a0•\u00a0"}{t.hero.lieu}
          </p>

          <h1 className="display leading-[0.94] px-2" style={{ color: "#F6F1E7", fontWeight: 300 }}>
            {/* 12.5vw : mesuré comme la plus grande taille tenant sur une
                seule ligne (le titre demandait 377px pour 327px à 15vw). */}
            <LetterReveal className="block whitespace-nowrap text-[12.5vw] sm:whitespace-normal sm:text-[7.5rem] lg:text-[10rem]" delay={2600}
              style={{ letterSpacing: "-0.015em", textShadow: "0 4px 40px rgba(0,0,0,.35)" }}>
              Daughter of Gaïa
            </LetterReveal>
          </h1>

          {/* La promesse, puis ce que le domaine accueille et où il se trouve. */}
          <p className="fu display text-[1.7rem] sm:text-[2.6rem] leading-[1.2] max-w-2xl mt-6 sm:mt-10 text-balance"
            style={{ color: "#F6F1E7", fontWeight: 400, animationDelay: "3.5s", textShadow: "0 2px 24px rgba(0,0,0,.45)" }}>
            {t.hero.accroche}
          </p>
          <p className="fu body-font texte text-base sm:text-lg max-w-md sm:max-w-xl leading-relaxed mt-4 sm:mt-5 text-balance"
            style={{ color: "rgba(246,241,231,.94)", animationDelay: "3.75s", textShadow: "0 2px 20px rgba(0,0,0,.45)" }}>
            {t.hero.description}
          </p>

          {/* Deux vrais boutons, de même taille. La demande de devis est le
              bouton plein, la découverte du domaine le bouton à contour. */}
          <div className="fu flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-5 mt-8 sm:mt-12 w-full max-w-[320px] sm:max-w-none sm:w-auto"
            style={{ animationDelay: "4s" }}>
            <Magnetique href="#mission" onClick={versSuite} className="btn btn-solid body-font bouton-hero px-9 text-[12px] uppercase tracking-[0.18em] sm:tracking-[0.24em] flex items-center justify-center"
              style={{ border: "1px solid rgba(246,241,231,.8)", color: "#F6F1E7", background: "rgba(30,22,14,.18)", "--btn-fill": "#F6F1E7", "--btn-fill-text": "#2B2118" }}><span>{t.hero.btn1}</span></Magnetique>
            <Magnetique href="#devis" onClick={versDevis} className="btn btn-solid body-font bouton-hero px-9 text-[12px] uppercase tracking-[0.18em] sm:tracking-[0.24em] flex items-center justify-center"
              style={{ border: "1px solid #F6F1E7", background: "#F6F1E7", color: "#2B2118", fontWeight: 400 }}><span>{t.hero.btn2}</span></Magnetique>
          </div>
        </div>

        <div className="absolute bottom-7 inset-x-0 flex justify-center z-10 pointer-events-none">
          <a href="#mission" onClick={versSuite} className="cue pointer-events-auto p-3" aria-label="Faire défiler">
            <ChevronDown size={20} color="rgba(246,241,231,.8)" />
          </a>
        </div>
      </section>

      {/* ── NAV ── */}
      <nav className="sticky top-0 z-40 transition-all duration-700"
        style={{ background: navSolid ? "rgba(237,228,211,.94)" : "rgba(237,228,211,0)", backdropFilter: navSolid ? "blur(8px)" : "none" }}>
        <div className="max-w-6xl mx-auto px-8 py-5 flex flex-col items-center gap-3 transition-opacity duration-500"
          style={{ opacity: navSolid ? 1 : 0, pointerEvents: navSolid ? "auto" : "none" }}>

          <a href="#" className="display text-base tracking-[0.08em] flex items-center min-h-[44px]">Daughter of Gaïa</a>

          <div className="hidden lg:flex items-center gap-8 mono text-[10px] uppercase tracking-[0.2em] leading-none" style={{ color: "#626A4E" }}>
            <a href="#domaine" className="link-u">{t.nav.domaine}</a>
            <a href="#histoire" className="link-u">{t.nav.histoire}</a>
            <a href="#experiences" className="link-u">{t.nav.experiences}</a>
            <a href="#galerie" className="link-u">{t.nav.galerie}</a>
            <a href="#refuge" className="link-u">{t.nav.refuge}</a>
            <button onClick={() => allerA("tournages")} className="link-u uppercase tracking-[0.2em]">{t.nav.tournages}</button>
            <a href="#disponibilites" className="link-u">{t.nav.dispo}</a>
            <a href="#devis" onClick={versDevis} className="link-u" style={{ color: A_TERRE }}>{t.nav.devis}</a>
            {selecteurNav}
          </div>
        </div>
      </nav>

      {/* ── MENU MOBILE ── */}
      <BoutonMenu onClick={() => setMenuOuvert(true)} label={t.nav.ouvrirMenu}
        ouvert={menuOuvert} surFondClair={navSolid} />
      <MenuMobile ouvert={menuOuvert} fermer={() => setMenuOuvert(false)}
        t={t} lang={lang} setLang={setLang}
        entrees={[
          { href: "#domaine", texte: t.nav.domaine },
          { href: "#histoire", texte: t.nav.histoire },
          { href: "#experiences", texte: t.nav.experiences },
          { href: "#galerie", texte: t.nav.galerie },
          { href: "#refuge", texte: t.nav.refuge },
          { href: "#disponibilites", texte: t.nav.dispo },
          { texte: t.nav.tournages, onClick: () => allerA("tournages") },
          { href: "#devis", texte: t.nav.devis, accent: true, onClick: versDevis },
        ]} />

      {/* ── MISSION ── */}
      <section id="mission" className="relative max-w-4xl mx-auto px-8 pt-24 sm:pt-44 pb-16 sm:pb-32 text-center">
        <FondAbstrait intensite={0.9} />
        <div className="relative">
        <Reveal>
          <WordReveal className="display text-3xl sm:text-5xl leading-[1.15]" style={{ fontWeight: 300 }}>
            {t.mission.titre}
          </WordReveal>
        </Reveal>
        <Reveal delay={400}>
          <p className="body-font texte mt-8 sm:mt-10 max-w-xl mx-auto leading-relaxed" style={{ color: C_TEXTE }}>
            {t.mission.texte}
          </p>
        </Reveal>
        </div>
      </section>

      {/* ── VALEURS ── */}
      <section className="max-w-6xl mx-auto px-8 pt-12 sm:pt-28 pb-24 sm:pb-36">
        <div className="relative grid sm:grid-cols-2 xl:grid-cols-4 gap-y-12 sm:gap-y-16 gap-x-10">
          {t.valeurs.map((v, i) => (
            <Reveal key={i} delay={i * 130}>
              <div className="text-center px-2 xl:px-0">
                <RameauOlivier />
                <h3 className="display text-2xl mt-5 mb-3" style={{ fontWeight: 400 }}>{v.t}</h3>
                <p className="body-font texte leading-relaxed" style={{ color: C_TEXTE }}>{v.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── GRANDE PHOTO : LE SOIR ── */}
      <GrandePhoto src={P_GRANDE_SOIR} alt={t.grandesPhotos.soir} pos="center 60%" />

      {/* ── LE DOMAINE ── */}
      <section id="domaine" className="relative py-20 sm:py-24">
        <FondAbstrait intensite={0.55} />
        <div className="relative max-w-3xl mx-auto px-8 text-center">
          <Reveal><Eyebrow ton={A_OLIVE}>{t.domaine.eyebrow}</Eyebrow></Reveal>
          <WordReveal className="display text-4xl sm:text-6xl mb-8" style={{ fontWeight: 300 }}>
            {t.domaine.titre}
          </WordReveal>
          <MaskText delay={160} className="body-font texte leading-relaxed max-w-xl mx-auto" style={{ color: C_TEXTE }}>
            {t.domaine.texte}
          </MaskText>
          <Reveal delay={320}>
            <p className="display italic text-xl sm:text-2xl mt-9 max-w-2xl mx-auto leading-snug text-balance" style={{ color: "#626A4E", fontWeight: 300 }}>
              {t.domaine.citation}
            </p>
          </Reveal>
        </div>

        {/* Diptyque : deux photos verticales cote a cote, meme taille, fin
            espace couleur sable. L'espace couvert garde ainsi sa hauteur (en
            horizontal il perdait le toit et les pas japonais), et le salon de
            jardin orange repond a cote. Choix de la proprietaire.
            Sur telephone, les photos vont d'un bord a l'autre, en 2/3, collees
            l'une a l'autre (pas de marge sur les cotes, donc pas d'espace au
            milieu non plus), a la demande de la proprietaire. Sur ordinateur,
            les marges laterales sont gardees, donc l'espace de 18 px aussi.
            Les deux volets s'ouvrent en meme temps (pas de delai sur la
            seconde) : collees, elles se lisent comme une seule image. */}
        <div className="flex sm:gap-[18px] max-w-[1120px] mx-auto mt-12 sm:mt-16 sm:px-8">
          <VoletsReveal className="relative flex-1 aspect-[2/3] sm:aspect-[3/4] overflow-hidden">
            <Photo src={P_DOMAINE} alt={t.domaine.alt} className="w-full h-full" tone={1} pos="60% center" />
          </VoletsReveal>
          <VoletsReveal className="relative flex-1 aspect-[2/3] sm:aspect-[3/4] overflow-hidden">
            <Photo src={P_DOMAINE_SALON} alt={t.domaine.alt2} className="w-full h-full" tone={1} pos="center 55%" />
          </VoletsReveal>
        </div>

        <div className="relative max-w-5xl mx-auto px-8 mt-12 sm:mt-16">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-10 sm:gap-y-14 gap-x-6 sm:gap-x-8 max-w-3xl mx-auto">
            {t.espaces.map((e, i) => (
              <Reveal key={i} delay={i * 110}>
                <div className="text-center">
                  <p className="display text-3xl sm:text-4xl" style={{ fontWeight: 300 }}>
                    {/^\d/.test(e.v) ? <CountUp value={e.v} delay={i * 160} /> : e.v}
                  </p>
                  <p className="mono text-[9px] uppercase tracking-[0.2em] mt-2.5" style={{ color: "#626A4E" }}>{e.t}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Le decoupage des surfaces, en toutes lettres : « espace couvert
              120 m² » laissait imaginer une salle de reception fermee, alors
              que l'interieur en fait 45 et que tout le reste est dehors. */}
          <Reveal delay={700}>
            <p className="body-font texte-sm text-sm mt-12 sm:mt-16 max-w-2xl mx-auto leading-relaxed text-center" style={{ color: C_TEXTE }}>
              {t.espacesNote}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── HISTOIRE ── */}
      <section id="histoire" className="py-20 sm:py-24">
        <div className="max-w-3xl mx-auto px-8 text-center">
          <Reveal><Eyebrow ton={A_TERRE}>{t.histoire.eyebrow}</Eyebrow></Reveal>
          <WordReveal className="display titre-coupe mb-10" style={{ fontWeight: 300, "--ligne-em": 8.4 }}>
            {t.histoire.titre}
          </WordReveal>
          <Reveal delay={240}>
            <div className="max-w-2xl mx-auto space-y-6 body-font texte leading-relaxed" style={{ color: C_TEXTE }}>
              <p>
                {t.histoire.p0}
              </p>
              <p>
                {t.histoire.p1}
              </p>
              <p>
                {t.histoire.p2}
              </p>
              <p>
                {t.histoire.p3}
              </p>
            </div>
            <p className="display italic citation-ligne mt-10 sm:mt-14 max-w-xl -mx-4 sm:mx-auto" style={{ color: A_TERRE, fontWeight: 300 }}>
              {t.histoire.citation}
            </p>
          </Reveal>
        </div>

        {/* L'image n'est plus agrandie au dela du cadre (reste de l'ancienne
            parallaxe, 64 px rognes en haut et en bas) : l'oreille du cheval
            n'est plus coupee. Version retouchee par la proprietaire (le bout
            de tissu sur la joue et la main tendue sont retires). */}
        <VoletsReveal className={`${CADRE_LARGE} mt-14 sm:mt-20`}>
          <Photo src={P_HISTOIRE} alt={t.histoire.alt} className="w-full h-full" tone={2} pos="56% 32%" />
        </VoletsReveal>
      </section>

      {/* ── EXPÉRIENCES ── */}
      <section id="experiences" className="relative max-w-4xl mx-auto px-8 py-20 sm:py-28 text-center">
        <FondAbstrait intensite={0.7} />
        <div className="relative">
        <Reveal><Eyebrow ton={A_OLIVE}>{t.experiences.eyebrow}</Eyebrow></Reveal>
        <WordReveal className="display text-4xl sm:text-6xl mb-12 sm:mb-16" style={{ fontWeight: 300 }}>
          {t.experiences.titre}
        </WordReveal>
        <div className="space-y-10 sm:space-y-12">
          {t.prestations.map((p, i) => (
            <Reveal key={i} delay={i * 70}>
              <div>
                <span className="mono text-[10px] block mb-3" style={{ color: A_TERRE }}>{String(i + 1).padStart(2, "0")}</span>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <h3 className="display text-2xl sm:text-3xl" style={{ fontWeight: 400 }}>{p.t}</h3>
                  {p.soon && <span className="mono text-[8px] uppercase tracking-[0.2em] px-2 py-1" style={{ color: "#626A4E", background: "#e5dcc8" }}>{t.experiences.bientot}</span>}
                </div>
                <p className="body-font texte mt-3 leading-relaxed max-w-lg mx-auto" style={{ color: C_TEXTE }}>{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <p className="body-font texte-sm text-sm mt-12 sm:mt-16 max-w-xl mx-auto" style={{ color: "#5a4f42" }}>
            {t.experiences.note}
          </p>
        </Reveal>
        </div>
      </section>

      {/* ── BANDEAU ──
          Même vide au-dessus et en dessous (56 px), pour qu'il soit centré
          entre le cadre des expériences et la photo des tournages : la
          photo n'a plus de marge propre au-dessus d'elle. */}
      <div className="overflow-hidden py-10 sm:py-14">
        <div className="marquee flex whitespace-nowrap">
          {[...Array(2)].map((_, k) => (
            <span key={k} className="flex items-center">
              {t.bandeau.map((mot, i) => (
                <span key={i} className="display text-2xl sm:text-4xl flex items-center" style={{ color: "#857C6A", fontWeight: 300 }}>
                  <span className="px-10">{mot}</span>
                  <span style={{ color: "#B5654A", fontSize: ".4em" }}>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── APPEL TOURNAGES ── */}
      <section className="relative w-full overflow-hidden mb-10 sm:mb-16">
        <button onClick={() => allerA("tournages")} className="block w-full text-left group">
          <VoletsReveal className="relative w-full h-[56vh] sm:h-[70vh]">
            <img src={V_PERGOLA} alt={t.decors[0].t} loading="lazy" decoding="async"
              className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
              style={{ objectPosition: "center 55%" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(20,14,8,.30), rgba(20,14,8,.70))" }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
              <Reveal><Eyebrow light>{t.appel.eyebrow}</Eyebrow></Reveal>
              <WordReveal className="display text-4xl sm:text-6xl mb-6 max-w-3xl" style={{ color: "#F6F1E7", fontWeight: 300 }}>
                {t.appel.titre}
              </WordReveal>
              <Reveal delay={200}>
                <p className="body-font texte max-w-lg mx-auto leading-relaxed" style={{ color: "rgba(246,241,231,.9)" }}>
                  {t.appel.texte}
                </p>
                <span className="body-font inline-flex items-center gap-3 mt-9 text-[11px] uppercase tracking-[0.28em] link-u"
                  style={{ color: "#F6F1E7" }}>{t.appel.lien} <ArrowRight size={14} /></span>
              </Reveal>
            </div>
          </VoletsReveal>
        </button>
      </section>

      {/* ── GALERIE ── */}
      <section id="galerie" className="pt-16 sm:pt-24">
        <div className="max-w-4xl mx-auto px-8 text-center">
          <Reveal><Eyebrow ton={A_TERRE}>{t.galerie.eyebrow}</Eyebrow></Reveal>
          <WordReveal className="display text-4xl sm:text-6xl mb-6" style={{ fontWeight: 300 }}>
            {t.galerie.titre}
          </WordReveal>
          <Reveal delay={200}>
            <p className="mono text-[10px] uppercase tracking-[0.24em] mb-4 tick flex items-center justify-center gap-3" style={{ color: "#5a4f42" }}>
              {t.galerie.faire} <ArrowRight size={12} />
            </p>
          </Reveal>
        </div>
        <GalerieHorizontale label={t.galerie.titre} suivante={t.galerie.suivante} precedente={t.galerie.precedente} items={[
          /* Rythme voulu par la proprietaire : jamais deux photos de chevaux
             a la suite, un cheval puis un lieu ; la galerie commence et finit
             par les chevaux. */
          { src: P_G_ALLEE, l: t.galerie.legendes[0], pos: "center 50%" },
          { src: P_G_PALMIER, l: t.galerie.legendes[1], pos: "center 55%" },
          { src: P_G_CHEVAL_TERRASSE, l: t.galerie.legendes[2], pos: "center 60%" },
          { src: P_G_PALMIER_JARDIN, l: t.galerie.legendes[3], pos: "center 60%" },
          { src: P_G_TERRASSE, l: t.galerie.legendes[4], pos: "center 40%" },
          { src: P_G_BOXES, l: t.galerie.legendes[5], pos: "center 45%" },
          /* Le bar en paysage reste sur ordinateur (cadre 3:4 commun, cale
             par opos sur le coin du bar). Sur telephone, ou toutes les photos
             sont verticales, il est remplace par le bar le soir en portrait
             (msrc), pour garder un seul format. */
          { src: P_G_BAR, msrc: P_G_BAR_TEL, l: t.galerie.legendes[6], opos: "42% center", mpos: "center 55%" },
          { src: P_G_PALMIER_CIEL, l: t.galerie.legendes[7], pos: "center 45%" },
          { src: P_G_CHEVAUX_BOIS, l: t.galerie.legendes[8], pos: "center 55%" },
          { src: P_G_COUPE, l: t.galerie.legendes[9], pos: "center 50%" },
          { src: P_G_JARDIN_LUNE, l: t.galerie.legendes[10], pos: "center 55%" },
          { src: P_G_CHEVAUX_COUVERT, l: t.galerie.legendes[11], pos: "center 60%" },
        ]} />
      </section>

      {/* ── LE REFUGE ── */}
      <section id="refuge" className="relative min-h-[92svh] lg:min-h-[85vh] flex items-center overflow-hidden">
        <Projecteur className="absolute inset-0">
          {/* Une photo par format. Sur telephone, le cheval au galop (photo en
              largeur) ne se voyait plus derriere le texte : on montre l'alezan et
              le gris en portrait, grands dans le cadre. L'ordinateur garde le
              galop.
              La photo masquee (display:none) n'est pas telechargee. */}
          <Photo src={P_REFUGE_TEL} alt={t.refuge.altTel} className="w-full h-full lg:hidden" tone={3} zoom pos="center 30%" />
          <Photo src={P_REFUGE} alt={t.refuge.alt} className="w-full h-full hidden lg:block" tone={3} zoom pos="60% 60%" />
          {/* Voile allege (0,44 vers 0,24) : la photo pro est deja sombre. Le
              texte reste au dessus de 5,5:1 sur la partie la plus claire. */}
          <div className="absolute inset-0" style={{ background: "rgba(22,16,10,.24)" }} />
          <div className="absolute inset-0 hidden lg:block" style={{ background: "linear-gradient(to right, rgba(22,16,10,.66) 0%, rgba(22,16,10,.22) 62%, transparent 100%)" }} />
          {/* Telephone : degrade allege (0,26-0,60 vers 0,04-0,36) pour que les
              chevaux se voient ; texte mesure a 5,1:1 au plus faible. */}
          <div className="absolute inset-0 lg:hidden" style={{ background: "linear-gradient(to bottom, rgba(22,16,10,.04) 0%, rgba(22,16,10,.36) 100%)" }} />
          <LumiereFiltree />
        </Projecteur>
        <div className="relative w-full max-w-6xl mx-auto px-8 sm:px-12 py-20 sm:py-28">
          <div className="max-w-xl">
          <Reveal><Eyebrow light>{t.refuge.eyebrow}</Eyebrow></Reveal>
          <WordReveal className="display text-4xl sm:text-6xl mb-8" style={{ color: "#F6F1E7", fontWeight: 300 }}>
            {t.refuge.titre}
          </WordReveal>
          <Reveal delay={200}>
            <p className="body-font texte leading-relaxed" style={{ color: "rgba(246,241,231,.9)" }}>
              {t.refuge.p1}
            </p>
            <p className="body-font texte leading-relaxed mt-5" style={{ color: "rgba(246,241,231,.9)" }}>
              {t.refuge.p2}
            </p>
          </Reveal>
          <Reveal delay={340}>
            <p className="body-font texte leading-relaxed mt-10 sm:mt-12" style={{ color: "rgba(246,241,231,.9)" }}>
              {t.refuge.principes}
            </p>
            <ul className="body-font texte-sm text-sm mt-5 space-y-4" style={{ color: "rgba(246,241,231,.82)" }}>
              {t.refuge.liste.map((x, i) => (
                <li key={i} className="flex items-center gap-3.5"><PictoRefuge i={i} /><span>{x}</span></li>
              ))}
            </ul>
          </Reveal>
          </div>
        </div>
      </section>

      {/* ── DISPONIBILITÉS ── */}
      <section id="disponibilites" className="relative max-w-3xl mx-auto px-8 py-20 sm:py-28 text-center">
        <FondAbstrait intensite={0.6} />
        <div className="relative">
        <Reveal><Eyebrow ton={A_OLIVE}>{t.dispo.eyebrow}</Eyebrow></Reveal>
        <WordReveal className="display text-4xl sm:text-6xl mb-8 sm:mb-10 text-balance" style={{ fontWeight: 300 }}>
          {t.dispo.titre}
        </WordReveal>
        <Reveal delay={150}>
          {loading ? <Loader2 className="animate-spin mx-auto" color="#B5654A" /> : (
            <>
              <div className="flex justify-center">
                <Calendrier blocked={blocked} lang={lang} onDayClick={(k, label, isB) => {
                  if (isB) return; setSelectedDate(label); versDevis();
                }} />
              </div>
              {/* Légende : la même apparence que les dates du calendrier. */}
              <ul className="flex items-center justify-center gap-8 sm:gap-10 mt-2" aria-label={t.dispo.eyebrow}>
                <li className="flex items-center gap-2.5">
                  <span className="body-font text-sm" style={{ color: "#2B2118" }} aria-hidden="true">14</span>
                  <span className="mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "#5a4f42" }}>{t.dispo.libre}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="body-font text-sm line-through" style={{ color: C_RESERVE }} aria-hidden="true">14</span>
                  <span className="mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "#5a4f42" }}>{t.dispo.reservee}</span>
                </li>
              </ul>
              <p className="body-font texte-sm text-sm mt-7 max-w-sm mx-auto leading-relaxed text-balance" style={{ color: C_TEXTE }}>
                {t.dispo.note}
              </p>
            </>
          )}
        </Reveal>
        </div>
      </section>

      {/* ── DEVIS ── */}
      <section id="devis" className="max-w-2xl mx-auto px-8 py-20 sm:py-28 text-center">
        <Reveal><Eyebrow ton={A_TERRE}>{t.devis.eyebrow}</Eyebrow></Reveal>
        <WordReveal className="display titre-coupe mb-6" style={{ fontWeight: 300, "--ligne-em": 7.5 }}>
          {t.devis.titre}
        </WordReveal>
        <Reveal delay={150}>
          <p className="body-font texte mb-10 sm:mb-14 leading-relaxed max-w-lg mx-auto" style={{ color: C_TEXTE }}>
            {t.devis.texte}
          </p>
          {submitted ? (
            <div className="fu py-10">
              <p className="display text-3xl mb-4" style={{ fontWeight: 300 }}>{t.devis.merci}</p>
              <p className="body-font texte leading-relaxed max-w-md mx-auto" style={{ color: C_TEXTE }}>
                {t.devis.confirm1}{selectedDate ? ` ${t.devis.confirm2} ${selectedDate}` : ""}. {t.devis.confirm3}
              </p>
            </div>
          ) : (
            <form onSubmit={envoyerDevis} noValidate className="space-y-8 text-left">
              {/* Leurre : invisible pour les visiteurs, rempli par les robots */}
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off"
                aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)}
                style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, width: 0 }} />
              <div>
                {/* Un <span> et non un <label> : une etiquette ne peut pas
                    designer un bouton. Le nom complet est porte par le bouton. */}
                <span className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.date}</span>
                {/* Bouton et non champ de saisie : la date se choisit dans le
                    calendrier, plus haut. Un clic y renvoie. */}
                <button type="button" id="champ-date" onClick={versCalendrier}
                  aria-label={selectedDate ? `${t.devis.date}, ${selectedDate}, ${t.devis.dateModifier}` : `${t.devis.date}, ${t.devis.datePh}`}
                  aria-describedby={erreurs.date ? "champ-date-erreur" : undefined}
                  className={`champ-date body-font w-full mt-3 px-0 py-3 min-h-[44px] bg-transparent text-sm texte-sm text-center flex items-center justify-center gap-2${selectedDate ? "" : " champ-date-vide"}`}
                  style={erreurs.date ? { borderColor: "#97543E" } : undefined}>
                  <CalendarDays size={13} aria-hidden="true" />
                  <span>{selectedDate || t.devis.datePh}</span>
                </button>
                {messageChamp("date")}
              </div>
              <div className="grid sm:grid-cols-2 gap-8">
                <div><label htmlFor="champ-nom" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.nom}</label>
                  <input id="champ-nom" type="text" required value={form.name} onChange={(e) => majChamp("name", e.target.value)}
                    aria-invalid={erreurs.name ? true : undefined} aria-describedby={erreurs.name ? "champ-nom-erreur" : undefined}
                    className="body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm text-center" style={bordure("name")} />
                  {messageChamp("name")}</div>
                <div><label htmlFor="champ-email" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.email}</label>
                  <input id="champ-email" type="email" required value={form.email} onChange={(e) => majChamp("email", e.target.value)}
                    aria-invalid={erreurs.email ? true : undefined} aria-describedby={erreurs.email ? "champ-email-erreur" : undefined}
                    className="body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm text-center" style={bordure("email")} />
                  {messageChamp("email")}</div>
              </div>
              <div className="grid sm:grid-cols-2 gap-8">
                <div><label htmlFor="champ-tel" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.tel}</label>
                  <input id="champ-tel" type="tel" required autoComplete="tel" value={form.phone} onChange={(e) => majChamp("phone", e.target.value)}
                    aria-invalid={erreurs.phone ? true : undefined} aria-describedby={erreurs.phone ? "champ-tel-erreur" : undefined}
                    className="body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm text-center" style={bordure("phone")} />
                  {messageChamp("phone")}</div>
                <div><label htmlFor="champ-invites" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.invites}</label>
                  <input id="champ-invites" type="number" min="1" required inputMode="numeric" value={form.guests} onChange={(e) => majChamp("guests", e.target.value)}
                    aria-invalid={erreurs.guests ? true : undefined} aria-describedby={erreurs.guests ? "champ-invites-erreur" : undefined}
                    className="body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm text-center" style={bordure("guests")} />
                  {messageChamp("guests")}</div>
              </div>
              <div><label htmlFor="champ-type" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.type}</label>
                {/* Aucune experience preselectionnee : la liste s'ouvre sur une
                    invite, et le choix est demande avant l'envoi. */}
                <select id="champ-type" required value={form.type} onChange={(e) => majChamp("type", e.target.value)}
                  aria-invalid={erreurs.type ? true : undefined} aria-describedby={erreurs.type ? "champ-type-erreur" : undefined}
                  className={`body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm text-center${form.type ? "" : " champ-type-vide"}`} style={bordure("type")}>
                  <option value="" disabled>{t.devis.typePh}</option>
                  {t.prestations.map((p) => <option key={p.t}>{p.t}</option>)}<option>{t.devis.autre}</option>
                </select>
                {messageChamp("type")}</div>
              <div><label htmlFor="champ-projet" className="mono text-[9px] uppercase tracking-[0.25em] block text-center" style={{ color: "#626A4E" }}>{t.devis.projet}</label>
                <textarea id="champ-projet" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t.devis.projetPh}
                  className="body-font w-full mt-3 px-0 py-3 bg-transparent text-sm texte-sm resize-none text-center" style={{ borderBottom: "1px solid #8C816D" }} /></div>
              <div className="text-center pt-4">
                <button type="submit" disabled={envoi === "envoi"}
                  className="btn btn-solid body-font px-12 py-4 min-h-[54px] text-[11px] uppercase tracking-[0.28em] disabled:opacity-60"
                  style={{ background: "#666E51", color: "#F6F1E7" }}>
                  <span className="inline-flex items-center gap-3">
                    {envoi === "envoi" && <Loader2 size={13} className="animate-spin" />}
                    {envoi === "envoi" ? t.devis.envoiEnCours : t.devis.envoyer}
                  </span>
                </button>
                {Object.values(erreurs).some(Boolean) && (
                  <p className="body-font text-sm mt-6 max-w-sm mx-auto text-balance" style={{ color: "#97543E" }} role="alert">
                    {t.devis.manqueResume}
                  </p>
                )}
                {envoi === "erreur" && (
                  <p className="body-font text-sm mt-6 max-w-sm mx-auto" style={{ color: "#97543E" }} role="alert">
                    {t.devis.erreur}{" "}
                    <a href={`mailto:${ADRESSE_DEVIS}`} className="link-u" style={{ color: "#97543E" }}>
                      {ADRESSE_DEVIS}
                    </a>
                  </p>
                )}
              </div>
            </form>
          )}
        </Reveal>
      </section>

      {/* ── GRANDE PHOTO : LE JARDIN ── */}
      <GrandePhoto src={P_GRANDE_JARDIN} alt={t.grandesPhotos.jardin} pos="72% center" />

      {/* ── FAQ ── */}
      <section id="faq" className="relative max-w-2xl mx-auto px-8 py-20 sm:py-28 text-center">
        <FondAbstrait intensite={0.5} />
        <div className="relative">
        <Reveal><Eyebrow ton={A_OLIVE}>{t.faqT.eyebrow}</Eyebrow></Reveal>
        <WordReveal className="display text-4xl sm:text-6xl mb-10 sm:mb-14" style={{ fontWeight: 300 }}>
          {t.faqT.titre}
        </WordReveal>
        <div className="space-y-3">
          {t.faq.map((f, i) => <FaqItem key={i} {...f} i={i} />)}
        </div>
        </div>
      </section>
      </main>

      {/* ── CONTACT ── */}
      <footer id="contact" style={{ background: "#2B2118", color: "#EDE4D3" }}>
        <div className="max-w-4xl mx-auto px-8 py-20 sm:py-28 text-center">
          <Reveal>
            <p className="display text-4xl sm:text-6xl" style={{ fontWeight: 300 }}>Daughter of Gaïa</p>
            {/* Même traitement que le hero : le fort interlettrage faisait
                revenir la mention à la ligne n'importe où sur téléphone. */}
            <p className="mono uppercase tracking-[0.24em] sm:tracking-[0.4em] text-[9px] mt-6 leading-[2]" style={{ color: "rgba(237,228,211,.55)" }}>
              <span className="block sm:inline">{t.hero.sur1}</span>
              <span className="hidden sm:inline">{" • "}</span>
              <span className="block sm:inline">{t.hero.sur2}</span>
            </p>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-14 sm:mt-20 space-y-4">
              <a href="mailto:contact@daughterofgaia.com" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                <Mail size={14} /> contact@daughterofgaia.com
              </a>
              <a href="tel:+21628980970" className="body-font texte-sm text-sm flex items-center justify-center gap-3 link-u w-fit mx-auto min-h-[44px] py-2">
                <Phone size={14} /> +216 28 980 970
              </a>
              <p className="body-font texte-sm text-sm flex items-center justify-center gap-3" style={{ color: "rgba(237,228,211,.82)" }}>
                <MapPin size={14} /> 64 avenue Fattouma Bourguiba, Soukra, Tunis
              </p>
            </div>
          </Reveal>

          <Reveal delay={260}>
            <p className="body-font text-xs mt-10" style={{ color: "rgba(237,228,211,.72)" }}>
              {t.contact.acces}
            </p>
            <div className="mt-12">
              <a href="#devis" onClick={versDevis} className="btn body-font inline-flex items-center justify-center px-10 py-4 min-h-[54px] text-[10px] uppercase tracking-[0.25em]"
                style={{ border: "1px solid rgba(237,228,211,.4)", color: "#EDE4D3" }}><span>{t.contact.devis}</span></a>
            </div>
            <button onClick={() => setAdminOpen(true)} className="mono text-[10px] flex items-center gap-2 mt-14 mx-auto px-4 min-h-[44px] opacity-40 hover:opacity-90 transition-opacity">
              <Lock size={10} /> {t.contact.admin}
            </button>
          </Reveal>
        </div>
      </footer>
    </div>
  );
}
