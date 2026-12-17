// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// LES ENQUÊTES — une liste, lue par la page « Enquêtes » et par le bloc « À la une » de
// l'accueil (Franck, 2026-12-17). Une enquête de plus = une entrée en TÊTE de cette liste,
// et rien d'autre : ni le menu, ni l'accueil ne se rouvrent.
//
// Les enquêtes elles-mêmes sont des documents AUTONOMES, servis depuis
// `public/fr/enquetes/<slug>/` (import : `scripts/importer_enquete_colossus2.py`). Elles sont
// écrites en français ; la page anglaise le DIT sur chaque carte plutôt que de laisser
// croire à une traduction. Une langue sans colonne ici n'affiche ni liste ni bloc d'accueil :
// une absence déclarée, pas un lien vers une page qui n'existe pas.
import type { LangueDeclaree } from "./langues";

export interface Enquete {
  slug: string;
  /** Date de publication, ISO. La plus récente vient en tête de liste. */
  date: string;
  /** Langue dans laquelle l'enquête est écrite. */
  langue: LangueDeclaree;
  /** L'enquête complète, par langue (Colossus 2 : traduite en anglais, Franck 2026-12-17).
   *  Une langue sans la sienne retombe sur celle de la langue de l'enquête, annoncée. */
  href: Partial<Record<LangueDeclaree, string>>;
  /** Version courte (le « teaser »), par langue : une langue qui a SA version courte y mène
   *  (Colossus 2 : anglais, Franck 2026-12-17) ; les autres retombent sur celle de la langue
   *  de l'enquête, annoncée comme telle. */
  hrefCourt?: Partial<Record<LangueDeclaree, string>>;
  /** Carte de partage (1200×630, titre DANS l'image), par langue : og:image et vignette
   *  d'accueil, où le titre n'est écrit qu'en lecteur d'écran. */
  image: Partial<Record<LangueDeclaree, string>>;
  /** La même carte SANS texte (600×630), pour la page Enquêtes, qui écrit déjà le titre. */
  vignette: Partial<Record<LangueDeclaree, string>>;
  titre: Partial<Record<LangueDeclaree, string>>;
  chapo: Partial<Record<LangueDeclaree, string>>;
  /** Le bouton de la vignette d'accueil, propre à chaque enquête (il mène à la version courte). */
  appel?: Partial<Record<LangueDeclaree, string>>;
}

export const ENQUETES: Enquete[] = [
  {
    slug: "colossus-2",
    date: "2026-12-17",
    langue: "fr",
    href: { fr: "/fr/enquetes/colossus-2/", en: "/investigations/colossus-2/full/" },
    hrefCourt: { fr: "/fr/enquetes/colossus-2/en-bref/", en: "/investigations/colossus-2/" },
    image: {
      fr: "/fr/enquetes/colossus-2/media/colossus-2-partage-charte.jpg",
      en: "/fr/enquetes/colossus-2/media/colossus-2-share-charte.jpg",
    },
    vignette: {
      fr: "/fr/enquetes/colossus-2/media/colossus-2-vignette-fr.jpg",
      en: "/fr/enquetes/colossus-2/media/colossus-2-vignette-en.jpg",
    },
    titre: {
      fr: "Le nuage de l’usine d’IA d’Elon Musk vu de l’espace",
      en: "The cloud over Elon Musk’s AI factory, seen from space",
    },
    chapo: {
      fr: "Une frontière, 69 turbines et un panache qui grandit. Un an de pollution observé depuis l’espace, près de Memphis.",
      en: "A state line, 69 turbines and a growing plume. One year of pollution observed from space, near Memphis.",
    },
    appel: { fr: "Voir le panache →", en: "See the plume →" },
  },
];

/** La version courte à proposer dans `lang` : la sienne si elle existe, sinon celle de la
 *  langue de l'enquête. `langue` dit dans quelle langue elle est écrite (pour `hreflang`). */
type Version = { href: string; langue: LangueDeclaree };
function version(table: Partial<Record<LangueDeclaree, string>> | undefined, e: Enquete,
                 lang: LangueDeclaree): Version | null {
  const propre = table?.[lang];
  if (propre) return { href: propre, langue: lang };
  const origine = table?.[e.langue];
  return origine ? { href: origine, langue: e.langue } : null;
}
export function versionCourte(e: Enquete, lang: LangueDeclaree): Version | null {
  return version(e.hrefCourt, e, lang);
}
/** L'enquête complète à proposer dans `lang` — elle existe toujours dans sa langue d'origine. */
export function versionComplete(e: Enquete, lang: LangueDeclaree): Version {
  return version(e.href, e, lang)!;
}

export interface MotsEnquetes {
  title: string;
  description: string;
  tagline: string;
  heading: string;
  /** Introduction, en trois morceaux : le terme du milieu porte une infobulle (Franck,
   *  2026-12-17). Le lien vers la FAQ OSINT viendra avec ses deux entrées. */
  lead: { avant: string; terme: string; bulle: string; apres: string };
  /** Lien vers l'entrée de FAQ qui définit le terme (Franck 2026-12-17). */
  faq: { texte: string; href: string };
  lire: string;
  court: string;
  /** Étiquette posée sur une enquête écrite dans une autre langue que la page. */
  enLangue: Partial<Record<LangueDeclaree, string>>;
  locale: string;
  aLaUne: string;
  toutes: string;
  /** Lien direct vers l'enquête longue, sous le bouton de la vignette d'accueil. */
  ouComplete: string;
  footLine: string;
}

export const MOTS_ENQUETES: Partial<Record<LangueDeclaree, MotsEnquetes>> = {
  fr: {
    // Titre et description portent les termes OSINT (Franck, 2026-12-17, via agent-comm) :
    // « OSINT environnemental », « OSINT data center » (la niche est vide), ECOSINT. Le titre
    // de l'ENQUÊTE, lui, ne bouge pas : il est validé et vise le grand public.
    title: "Enquêtes OSINT environnemental sur les data centers — ScoreMyDataCenter",
    description:
      "OSINT data center : les enquêtes de ScoreMyDataCenter appliquent l’OSINT environnemental (ECOSINT) aux data centers, à partir de registres publics et d’images satellite. Colossus 2, l’usine d’IA d’Elon Musk près de Memphis, vue depuis l’espace.",
    tagline: "Observatoire indépendant",
    heading: "Les enquêtes",
    lead: {
      avant: "Une enquête d’",
      terme: "OSINT environnemental",
      bulle: "Renseignement en sources ouvertes : uniquement des informations publiques (registres officiels, images satellite, données de l’État).",
      apres: " part d’un site et d’une question, et va chercher la réponse dans des données ouvertes. Chacune publie ses sources, sa méthode et ses données brutes en annexe.",
    },
    faq: { texte: "Qu’est-ce que l’OSINT environnemental ? →", href: "/fr/#faq-osint" },
    lire: "Lire l’enquête →",
    court: "La version courte",
    enLangue: {},
    locale: "fr-FR",
    aLaUne: "À la une · enquête",
    toutes: "Toutes les enquêtes →",
    ouComplete: "ou l’enquête complète",
    footLine: "Les enquêtes · ScoreMyDataCenter · méthodologie ouverte · données ODbL · scoremydatacenter.org",
  },
  en: {
    title: "Environmental OSINT investigations into data centers — ScoreMyDataCenter",
    description:
      "Data center OSINT: ScoreMyDataCenter investigations apply environmental OSINT (ECOSINT) to data centers, from public registers and satellite imagery. Colossus 2, Elon Musk’s AI factory near Memphis, seen from space.",
    tagline: "Independent observatory",
    heading: "Investigations",
    lead: {
      avant: "An ",
      terme: "environmental OSINT",
      bulle: "Open-source intelligence: public information only (official registers, satellite imagery, government data).",
      apres: " investigation starts from one site and one question, and looks for the answer in open data. Each one publishes its sources, its method and its raw data in an appendix.",
    },
    faq: { texte: "What is environmental OSINT? →", href: "/#faq-osint" },
    lire: "Read the investigation →",
    court: "The short version",
    enLangue: { fr: "In French" },
    locale: "en-GB",
    aLaUne: "Featured · investigation",
    toutes: "All investigations →",
    ouComplete: "or the full investigation",
    footLine: "Investigations · ScoreMyDataCenter · open methodology · ODbL data · scoremydatacenter.org",
  },
};

/** Chemin de la page-liste, par langue — le même que `config/routes.ts` (famille `enquetes`). */
export const LISTE_ENQUETES: Partial<Record<LangueDeclaree, string>> = {
  fr: "/fr/enquetes/",
  en: "/investigations/",
};

export const enquetesRecentes = (): Enquete[] =>
  [...ENQUETES].sort((a, b) => b.date.localeCompare(a.date));
