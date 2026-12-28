import fs from "fs";
import path from "path";

/* ═══════════════════════════════════════════════════════════════
   Génère une page HTML distincte pour /tournages.

   Le site est une application où tout est construit par JavaScript.
   Sans ce traitement, l'adresse /tournages renverrait le HTML de
   l'accueil : Google y lirait le titre, la description et le texte
   de la page d'accueil, et ne pourrait pas la référencer sur ses
   propres termes. Ici, chaque adresse reçoit son propre HTML.
   ═══════════════════════════════════════════════════════════════ */

const DIST = "dist";
const source = path.join(DIST, "index.html");

if (!fs.existsSync(source)) {
  console.error("dist/index.html introuvable — lancez d'abord la construction du site.");
  process.exit(1);
}

let html = fs.readFileSync(source, "utf-8");

const TITRE = "Daughter of Gaïa, lieu de tournage à La Soukra près de Tunis";
const DESCRIPTION =
  "Décor de tournage à 20 minutes de Tunis, avec des décors extérieurs variés, une maison entièrement filmable, une lumière naturelle toute la journée et des chevaux sur place.";
const URL_PAGE = "https://www.daughterofgaia.com/tournages";

const CONTENU = `
      <div style="max-width:40rem;margin:4rem auto;padding:0 1.5rem;font-family:system-ui,sans-serif;line-height:1.7;color:#2B2118;">
        <h1 style="font-weight:400;">Daughter of Gaïa, lieu de tournage près de Tunis</h1>

        <p>Daughter of Gaïa met une partie de son domaine à disposition des productions, à vingt minutes du centre de Tunis, à La Soukra (Ariana). Un décor déjà en place, avec des décors extérieurs variés, une maison entièrement filmable et de la lumière naturelle toute la journée.</p>

        <p><strong>Ces espaces sont réservés aux productions.</strong> Les événements privés se tiennent dans les autres espaces du domaine.</p>

        <h2 style="font-weight:400;">Les décors extérieurs</h2>
        <p>Parmi eux, le salon de jardin sous la pergola, avec canapés en teck, four à pain en pierre et bougainvilliers en fleur. La piscine et le bar extérieur, arcades en pierre et bassin turquoise, plein sud. Le jardin sous les bougainvilliers, autour d'un olivier centenaire. La pelouse et les palmiers, dégagée et praticable pour les travellings. Le salon sous voûte de brique, plafond à chevrons, marbre et portes cintrées. Un intérieur colonial d'époque, prêt à filmer.</p>

        <h2 style="font-weight:400;">Des chevaux dans le cadre, déjà sur place</h2>
        <p>Des chevaux recueillis vivent sur le domaine et entrent naturellement à l'image. Ils sont déjà chez eux.</p>

        <h2 style="font-weight:400;">Une base technique sur place</h2>
        <p>La maison accueille loges, maquillage, régie, repas d'équipe et stockage du matériel, dans un espace couvert, climatisé et fermé, à quelques pas des décors extérieurs. Le domaine est réservé à une seule production à la fois. Le site entier est à vous. Les tournages se déroulent en journée, les nuitées se passent hors du domaine.</p>

        <h2 style="font-weight:400;">Organiser un repérage</h2>
        <p>Les tournages se déroulent en journée, afin de préserver la tranquillité des animaux et du voisinage. Chaque projet fait l'objet d'une visite technique préalable.</p>
        <p>
          Écrivez-nous à <a href="mailto:contact@daughterofgaia.com">contact@daughterofgaia.com</a>
          ou appelez le <a href="tel:+21628980970">+216 28 980 970</a>.<br />
          64 avenue Fattouma Bourguiba, La Soukra, Tunis.
          <a href="https://www.daughterofgaia.com/">Découvrir le domaine</a>
        </p>
      </div>`;

/* Questions propres au tournage. La page d'accueil a les siennes, tournées
   vers l'événementiel : les reprendre ici décrirait un contenu absent de
   cette page. */
const FAQ_TOURNAGE = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "La maison est-elle aussi louée pour des événements privés ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "La maison et ses décors sont réservés aux tournages et aux prises de vue. Les événements privés se tiennent dans les autres espaces du domaine.",
      },
    },
    {
      "@type": "Question",
      name: "Où se situe le lieu de tournage ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "À La Soukra, dans le gouvernorat de l'Ariana, à une vingtaine de minutes du centre de Tunis, au 64 avenue Fattouma Bourguiba.",
      },
    },
    {
      "@type": "Question",
      name: "Quels décors sont disponibles ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Plusieurs décors extérieurs, parmi lesquels un salon de jardin sous pergola avec four à pain en pierre, une piscine avec bar en brique et arcades, un jardin sous bougainvilliers autour d'un olivier centenaire et une pelouse dégagée bordée de palmiers. S'y ajoute un intérieur colonial sous voûte de brique, avec marbre et portes cintrées.",
      },
    },
    {
      "@type": "Question",
      name: "Des animaux peuvent-ils apparaître à l'image ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Oui. Des chevaux recueillis vivent sur le domaine et entrent naturellement dans le cadre. Ils sont déjà chez eux.",
      },
    },
    {
      "@type": "Question",
      name: "Quelles installations techniques sont prévues ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "La maison accueille loges, maquillage, régie, repas d'équipe et stockage du matériel, dans un espace couvert, climatisé et fermé, à quelques pas des décors extérieurs. Les tournages se déroulent en journée, les nuitées se passent hors du domaine.",
      },
    },
    {
      "@type": "Question",
      name: "Plusieurs tournages peuvent-ils avoir lieu en même temps ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Le domaine est réservé à une seule production à la fois. Vous êtes les seuls sur place.",
      },
    },
    {
      "@type": "Question",
      name: "Comment organiser un repérage ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Chaque projet fait l'objet d'une visite technique préalable. Envoyez vos dates, la nature du projet et le nombre de personnes attendues à contact@daughterofgaia.com ou appelez le +216 28 980 970. Les tournages se déroulent en journée.",
      },
    },
  ],
};

/* Remplacements ciblés. Chacun est vérifié : si un motif ne correspond
   plus (après une refonte du gabarit), on s'arrête plutôt que de
   produire une page à moitié juste. */
const remplacements = [
  [/<title>[^<]*<\/title>/, `<title>${TITRE}</title>`],
  [/(<meta name="description" content=")[^"]*(")/, `$1${DESCRIPTION}$2`],
  [/(<link rel="canonical" href=")[^"]*(")/, `$1${URL_PAGE}$2`],
  [/(<meta property="og:url" content=")[^"]*(")/, `$1${URL_PAGE}$2`],
  [/(<meta property="og:title" content=")[^"]*(")/, `$1Daughter of Gaïa, lieu de tournage près de Tunis$2`],
  [/(<meta property="og:description" content=")[^"]*(")/, `$1${DESCRIPTION}$2`],
  [/(<meta name="twitter:title" content=")[^"]*(")/, `$1Daughter of Gaïa, lieu de tournage près de Tunis$2`],
  [/(<meta name="twitter:description" content=")[^"]*(")/, `$1${DESCRIPTION}$2`],
  [/<noscript>.*?<\/noscript>/s, `<noscript>${CONTENU}\n    </noscript>`],
];

let echecs = 0;
for (const [re, remplacement] of remplacements) {
  if (!re.test(html)) {
    console.error("Motif introuvable :", re);
    echecs++;
    continue;
  }
  html = html.replace(re, remplacement);
}

/* Remplacement du bloc de questions, traité à part : une expression
   régulière couvrant plusieurs blocs de données structurées avalait aussi
   la fiche d'établissement. On repère donc chaque bloc individuellement. */
const blocs = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
const blocFaq = blocs.find((b) => b[1].includes('"FAQPage"'));

if (!blocFaq) {
  console.error("Bloc de questions introuvable dans le gabarit.");
  echecs++;
} else {
  html =
    html.slice(0, blocFaq.index) +
    `<script type="application/ld+json">\n${JSON.stringify(FAQ_TOURNAGE, null, 2)}\n    </script>` +
    html.slice(blocFaq.index + blocFaq[0].length);
}

/* La fiche d'établissement est recopiée depuis l'accueil. Le parking y est
   listé parmi les équipements, ce qui relève de l'offre événementielle : on
   le retire de la page tournages. */
const blocLieu = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .find((b) => b[1].includes('"EventVenue"'));

if (!blocLieu) {
  console.error("Fiche d'etablissement introuvable dans le gabarit.");
  echecs++;
} else {
  try {
    const lieu = JSON.parse(blocLieu[1]);
    const avant = (lieu.amenityFeature || []).length;
    lieu.amenityFeature = (lieu.amenityFeature || []).filter(
      (a) => !/parking/i.test(a.name || "")
    );
    if (avant === lieu.amenityFeature.length) {
      console.warn("Aucun equipement 'parking' a retirer (deja absent ?)");
    }
    html =
      html.slice(0, blocLieu.index) +
      `<script type="application/ld+json">\n${JSON.stringify(lieu, null, 2)}\n    </script>` +
      html.slice(blocLieu.index + blocLieu[0].length);
  } catch (e) {
    console.error("Fiche d'etablissement illisible :", e.message);
    echecs++;
  }
}

if (echecs > 0) {
  console.error(`\n${echecs} remplacement(s) impossible(s) — page non generee.`);
  process.exit(1);
}

const sortie = path.join(DIST, "tournages.html");
fs.writeFileSync(sortie, html, "utf-8");

const mots = (CONTENU.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean)).length;
console.log(`${sortie} genere — titre propre, ${mots} mots indexables`);

/* ═══════════════════════════════════════════════════════════════
   Page /visite : la visite en images réservée aux professionnels.

   Elle n'est liée nulle part sur le site et ne figure ni dans le plan
   du site ni dans robots.txt (qui est public et la signalerait). Elle
   demande aux moteurs de ne pas l'indexer. Son HTML propre sert surtout
   l'aperçu de partage : WhatsApp lit le titre, la description et la
   photo directement dans ce fichier, sans exécuter le JavaScript.
   ═══════════════════════════════════════════════════════════════ */

const V_TITRE = "Daughter of Gaïa, visite privée du domaine";
const V_DESCRIPTION =
  "Le domaine espace par espace, en images. L'arrivée, le jardin, la terrasse couverte, l'intérieur, la cuisine, les sanitaires et le côté des chevaux.";
const V_URL = "https://www.daughterofgaia.com/visite";
const V_IMAGE = "https://www.daughterofgaia.com/images/visite-partage.jpg";
const V_IMAGE_ALT = "La terrasse couverte et son bar éclairés le soir, face au jardin du domaine Daughter of Gaïa";

const V_CONTENU = `
      <div style="max-width:40rem;margin:4rem auto;padding:0 1.5rem;font-family:system-ui,sans-serif;line-height:1.7;color:#2B2118;">
        <h1 style="font-weight:400;">Daughter of Gaïa, visite privée du domaine</h1>
        <p>Cette visite en images a besoin de JavaScript pour s'afficher. Pour organiser une visite sur place, écrivez-nous à <a href="mailto:contact@daughterofgaia.com">contact@daughterofgaia.com</a> ou appelez le <a href="tel:+21628980970">+216 28 980 970</a>.</p>
      </div>`;

let vHtml = fs.readFileSync(source, "utf-8");
const vRemplacements = [
  [/<title>[^<]*<\/title>/, `<title>${V_TITRE}</title>`],
  [/(<meta name="robots" content=")[^"]*(")/, `$1noindex, nofollow$2`],
  [/(<meta name="description" content=")[^"]*(")/, `$1${V_DESCRIPTION}$2`],
  [/(<link rel="canonical" href=")[^"]*(")/, `$1${V_URL}$2`],
  [/(<meta property="og:url" content=")[^"]*(")/, `$1${V_URL}$2`],
  [/(<meta property="og:title" content=")[^"]*(")/, `$1${V_TITRE}$2`],
  [/(<meta property="og:description" content=")[^"]*(")/, `$1${V_DESCRIPTION}$2`],
  [/(<meta property="og:image" content=")[^"]*(")/, `$1${V_IMAGE}$2`],
  [/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${V_IMAGE_ALT}$2`],
  [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${V_TITRE}$2`],
  [/(<meta name="twitter:description" content=")[^"]*(")/, `$1${V_DESCRIPTION}$2`],
  [/(<meta name="twitter:image" content=")[^"]*(")/, `$1${V_IMAGE}$2`],
  [/<noscript>.*?<\/noscript>/s, `<noscript>${V_CONTENU}\n    </noscript>`],
];
let vEchecs = 0;
for (const [re, remplacement] of vRemplacements) {
  if (!re.test(vHtml)) {
    console.error("Motif introuvable (visite) :", re);
    vEchecs++;
    continue;
  }
  vHtml = vHtml.replace(re, remplacement);
}
/* Les données structurées décrivent l'établissement pour Google : sans
   objet sur une page qui ne doit pas être indexée. */
vHtml = vHtml.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");

if (vEchecs > 0) {
  console.error(`\n${vEchecs} remplacement(s) impossible(s) — page visite non generee.`);
  process.exit(1);
}
const vSortie = path.join(DIST, "visite.html");
fs.writeFileSync(vSortie, vHtml, "utf-8");
console.log(`${vSortie} genere — page privee, non indexee`);
