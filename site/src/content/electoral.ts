// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Volet « Électoral » du portrait (spec R&D 2026-11-29 ; GO Franck 2026-11-29 FR, 2026-11-30 NL/US).
//
// 🔴 TEXTE FIXE, LE MÊME SUR TOUTES LES FICHES. Il constate ; il ne commente pas. Interdit
// ici : un mot qui commente un vote, un rapprochement avec la note, la contestation ou un
// autre site. Les libellés de colonnes, de listes et de nuances restent ceux de la source
// officielle, dans sa langue : les traduire serait déjà les interpréter.

import type { LangueDeclaree } from "./langues";

const FR = {
  locale: "fr-FR",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: true,
  title: "Électoral",
  // Le texte d'en-tête dépend du PAYS de la fiche (sa source officielle), pas de la langue seule.
  pays: {
    FR: {
      lead: "Résultats officiels des derniers scrutins dans la commune du site, recopiés du ministère de l'Intérieur. Ils décrivent le territoire : ils n'entrent ni dans la note ni dans aucun indicateur.",
      officialLabels: "",
    },
    NL: {
      lead: "Résultats officiels des derniers scrutins dans la commune (gemeente) du site, recopiés des fichiers de la Kiesraad, le conseil électoral néerlandais. Ils décrivent le territoire : ils n'entrent ni dans la note ni dans aucun indicateur.",
      officialLabels: "Les intitulés de colonnes et les noms de listes sont ceux des fichiers officiels, en néerlandais.",
    },
  } as Record<string, { lead: string; officialLabels: string }>,
  plusieurs: {
    document: "Un document officiel situe le site sur plusieurs communes : un bloc par commune, sans addition.",
    limite: "Le point du site est approximatif et proche d'une limite communale : chaque commune concernée est publiée, sans addition.",
  },
  type: {
    municipales: "Municipales", legislatives: "Législatives", europeennes: "Européennes",
    presidentielle: "Présidentielle", regionales: "Régionales", departementales: "Départementales",
    tweede_kamer: "Seconde Chambre (Tweede Kamer)", europees_parlement: "Européennes",
    provinciale_staten: "États provinciaux (Provinciale Staten)", waterschap: "Offices de l'eau (waterschappen)",
    gemeenteraad: "Conseil municipal (gemeenteraad)",
  } as Record<string, string>,
  tour: { T1: "1er tour", T2: "2nd tour", unique: "tour unique" },
  statut: {
    elus_au_premier_tour: "Élu(e)s au 1er tour : pas de second tour.",
    pas_de_scrutin: "Pas de scrutin dans cette commune.",
    pas_de_second_tour: "Pas de second tour dans cette commune.",
    scrutin_non_encore_publie: "Résultats officiels pas encore publiés : aucun chiffre affiché.",
    a_verifier: "Résultats en cours de vérification : aucun chiffre affiché.",
    non_certifie: "Résultats pas encore certifiés : aucun chiffre affiché.",
  } as Record<string, string>,
  variante: {
    herindelingsverkiezing: "Élection tenue en raison d'une fusion de communes (herindelingsverkiezing).",
  } as Record<string, string>,
  plusieursWaterschappen: "La commune vote dans plusieurs offices de l'eau : un bloc par office, sans addition.",
  participation: "Participation",
  resultats: "Résultats",
  source: "Source",
  updated: "mis à jour le",
  accessed: "consulté le",
  dateSource: "Date du scrutin :",
};

const EN: typeof FR = {
  locale: "en-GB",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: false,
  title: "Elections",
  pays: {
    FR: {
      lead: "Official results of the latest elections in the site's municipality, copied from the French Ministry of the Interior. They describe the area: they enter neither the grade nor any indicator.",
      officialLabels: "Column headings, lists and political labels are the Ministry's own, in French.",
    },
    NL: {
      lead: "Official results of the latest elections in the site's municipality (gemeente), copied from the files of the Kiesraad, the Dutch Electoral Council. They describe the area: they enter neither the grade nor any indicator.",
      officialLabels: "Column headings and list names are those of the official files, in Dutch.",
    },
  },
  plusieurs: {
    document: "An official document places the site in several municipalities: one block per municipality, never added up.",
    limite: "The site's location is approximate and close to a municipal boundary: each municipality concerned is published, never added up.",
  },
  type: {
    municipales: "Municipal", legislatives: "Legislative", europeennes: "European",
    presidentielle: "Presidential", regionales: "Regional", departementales: "Departmental",
    tweede_kamer: "House of Representatives (Tweede Kamer)", europees_parlement: "European",
    provinciale_staten: "Provincial (Provinciale Staten)", waterschap: "Water boards (waterschappen)",
    gemeenteraad: "Municipal council (gemeenteraad)",
  },
  tour: { T1: "1st round", T2: "2nd round", unique: "single round" },
  statut: {
    elus_au_premier_tour: "Elected in the 1st round: no second round.",
    pas_de_scrutin: "No election held in this municipality.",
    pas_de_second_tour: "No second round in this municipality.",
    scrutin_non_encore_publie: "Official results not yet published: no figures shown.",
    a_verifier: "Results under verification: no figures shown.",
    non_certifie: "Results not yet certified: no figures shown.",
  },
  variante: {
    herindelingsverkiezing: "Election held because of a municipal merger (herindelingsverkiezing).",
  },
  plusieursWaterschappen: "The municipality votes in several water boards: one block per board, never added up.",
  participation: "Turnout",
  resultats: "Results",
  source: "Source",
  updated: "updated",
  accessed: "accessed",
  dateSource: "Election date:",
};

const NL: typeof FR = {
  locale: "nl-NL",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: false,
  title: "Verkiezingen",
  pays: {
    FR: {
      lead: "Officiële uitslagen van de laatste verkiezingen in de gemeente van de site, overgenomen van het Franse ministerie van Binnenlandse Zaken. Ze beschrijven het gebied: ze tellen niet mee in het cijfer en in geen enkele indicator.",
      officialLabels: "Kolomkoppen, lijsten en politieke labels zijn die van het ministerie, in het Frans.",
    },
    NL: {
      lead: "Officiële uitslagen van de laatste verkiezingen in de gemeente van de site, overgenomen uit de bestanden van de Kiesraad. Ze beschrijven het gebied: ze tellen niet mee in het cijfer en in geen enkele indicator.",
      officialLabels: "",
    },
  },
  plusieurs: {
    document: "Een officieel document plaatst de site in meerdere gemeenten: één blok per gemeente, nooit opgeteld.",
    limite: "De locatie van de site is bij benadering en ligt dicht bij een gemeentegrens: elke betrokken gemeente wordt gepubliceerd, nooit opgeteld.",
  },
  type: {
    municipales: "Gemeenteraad", legislatives: "Parlement", europeennes: "Europees",
    presidentielle: "Presidentieel", regionales: "Regionaal", departementales: "Departementaal",
    tweede_kamer: "Tweede Kamer", europees_parlement: "Europees Parlement",
    provinciale_staten: "Provinciale Staten", waterschap: "Waterschappen",
    gemeenteraad: "Gemeenteraad",
  },
  tour: { T1: "1e ronde", T2: "2e ronde", unique: "enkele ronde" },
  statut: {
    elus_au_premier_tour: "Gekozen in de 1e ronde: geen tweede ronde.",
    pas_de_scrutin: "Geen verkiezing in deze gemeente.",
    pas_de_second_tour: "Geen tweede ronde in deze gemeente.",
    scrutin_non_encore_publie: "Officiële uitslag nog niet gepubliceerd: geen cijfers getoond.",
    a_verifier: "Uitslag wordt gecontroleerd: geen cijfers getoond.",
    non_certifie: "Uitslag nog niet gecertificeerd: geen cijfers getoond.",
  },
  variante: {
    herindelingsverkiezing: "Herindelingsverkiezing: verkiezing vanwege een gemeentelijke herindeling.",
  },
  plusieursWaterschappen: "De gemeente stemt in meerdere waterschappen: één blok per waterschap, nooit opgeteld.",
  participation: "Opkomst",
  resultats: "Uitslagen",
  source: "Bron",
  updated: "bijgewerkt op",
  accessed: "geraadpleegd op",
  dateSource: "Datum van de verkiezing:",
};

export const ELECTORAL: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL };
