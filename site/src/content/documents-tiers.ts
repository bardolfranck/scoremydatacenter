// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Le bloc « Contributions et recours de tiers » de la fiche (Franck 2026-11-30, Fouju), un bloc
// par langue (i18n §13). Les objections ARGUMENTÉES, déposées dans une procédure officielle
// (recours, enquête publique, concertation, audience) par une organisation identifiée : ce sont
// LEURS déclarations, montrées comme telles, à côté de celles du porteur — jamais dans la note,
// et nous ne jugeons pas qui a raison.
//
// 🔴 `roles` et `types` couvrent EXACTEMENT les énumérations de
// `identity.third_party_documents` (data/schema/datacenter.schema.json). Garde :
// engine/tests/test_documents_tiers.py.

import type { LangueDeclaree } from "./langues";

const FR = {
  titre: "Contributions et recours de tiers",
  intro: "Déposés dans une procédure officielle (recours, enquête publique, concertation) par une organisation identifiée. Ce sont leurs arguments, reliés à leur source : nous ne jugeons pas qui a raison.",
  nonPublie: "non publié par son auteur — cité dans un",
  documentOfficiel: "document officiel",
  verifie: "lien vérifié le {date}",
  indisponible: "lien indisponible depuis le {date}",
  accessibleDepuis: "accessible depuis {pays}",
  roles: {
    association: "association",
    local_authority: "collectivité",
    expert_firm: "cabinet d'expertise",
  },
  types: {
    court_filing: "Recours",
    inquiry_contribution: "Contribution à l'enquête publique",
    consultation_contribution: "Contribution à la concertation",
    expert_report: "Contre-expertise",
    hearing_submission: "Dépôt à une audience publique",
  },
  datePattern: "{j}/{m}/{a}",
};

const EN: typeof FR = {
  titre: "Third-party submissions and appeals",
  intro: "Lodged in an official procedure (appeal, public inquiry, consultation) by an identified organisation. These are their arguments, linked to their source: we do not judge who is right.",
  nonPublie: "not published by its author — cited in an",
  documentOfficiel: "official document",
  verifie: "link checked on {date}",
  indisponible: "link unavailable since {date}",
  accessibleDepuis: "accessible from {pays}",
  roles: {
    association: "association",
    local_authority: "local authority",
    expert_firm: "expert firm",
  },
  types: {
    court_filing: "Appeal",
    inquiry_contribution: "Public inquiry submission",
    consultation_contribution: "Consultation submission",
    expert_report: "Counter-expertise",
    hearing_submission: "Public hearing submission",
  },
  datePattern: "{a}-{m}-{j}",
};

const NL: typeof FR = {
  titre: "Inbreng en beroepen van derden",
  intro: "Ingediend in een officiële procedure (beroep, openbaar onderzoek, inspraak) door een herkenbare organisatie. Het zijn hun argumenten, gekoppeld aan hun bron: wij oordelen niet wie gelijk heeft.",
  nonPublie: "niet gepubliceerd door de indiener — vermeld in een",
  documentOfficiel: "officieel document",
  verifie: "link gecontroleerd op {date}",
  indisponible: "link niet beschikbaar sinds {date}",
  accessibleDepuis: "alleen toegankelijk vanuit {pays}",
  roles: {
    association: "vereniging",
    local_authority: "overheid",
    expert_firm: "adviesbureau",
  },
  types: {
    court_filing: "Beroep",
    inquiry_contribution: "Zienswijze",
    consultation_contribution: "Inspraakreactie",
    expert_report: "Contra-expertise",
    hearing_submission: "Inbreng op een openbare hoorzitting",
  },
  datePattern: "{j}-{m}-{a}",
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par un agent natif (livraison
// `_held-de-site*-2026-12-01`), câblé ici dans la structure du néerlandais. AUCUNE page ne
// le sert : `de` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la décision de
// Franck.
const DE: typeof FR = {
  titre: "Stellungnahmen und Rechtsbehelfe Dritter",
  intro: "Von einer identifizierten Organisation in einem amtlichen Verfahren eingereicht (Rechtsbehelf, öffentliches Beteiligungsverfahren, Dialogverfahren). Es handelt sich um ihre Argumente, verknüpft mit ihrer Quelle: Wir beurteilen nicht, wer recht hat.",
  nonPublie: "vom Verfasser nicht veröffentlicht – zitiert in einem",
  documentOfficiel: "amtlichen Dokument",
  verifie: "Link geprüft am {date}",
  indisponible: "Link nicht erreichbar seit {date}",
  accessibleDepuis: "abrufbar aus {pays}",
  roles: {
    association: "Verein",
    local_authority: "Gebietskörperschaft",
    expert_firm: "Gutachterbüro",
  },
  types: {
    court_filing: "Rechtsbehelf",
    inquiry_contribution: "Stellungnahme im öffentlichen Beteiligungsverfahren",
    consultation_contribution: "Beitrag zum Dialogverfahren",
    expert_report: "Gegengutachten",
    hearing_submission: "Eingabe im Rahmen einer Öffentlichkeitsbeteiligung",
  },
  datePattern: "{j}.{m}.{a}",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  titre: "Aportaciones y recursos de terceros",
  intro: "Presentados en un procedimiento oficial (recurso, información pública, participación pública) por una organización identificada. Son sus argumentos, enlazados a su fuente: no juzgamos quién tiene razón.",
  nonPublie: "no publicado por su autor — citado en un",
  documentOfficiel: "documento oficial",
  verifie: "enlace verificado el {date}",
  indisponible: "enlace no disponible desde el {date}",
  accessibleDepuis: "accesible desde {pays}",
  roles: {
    association: "asociación",
    local_authority: "entidad local",
    expert_firm: "gabinete pericial",
  },
  types: {
    court_filing: "Recurso",
    inquiry_contribution: "Alegaciones en la información pública",
    consultation_contribution: "Aportación a la participación pública",
    expert_report: "Contrainforme pericial",
    hearing_submission: "Escrito presentado en una audiencia pública",
  },
  datePattern: "{j}/{m}/{a}",
};

/** La copie du bloc « Contributions et recours de tiers » : `DOCUMENTS_TIERS[lang]`. */
export const DOCUMENTS_TIERS: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
