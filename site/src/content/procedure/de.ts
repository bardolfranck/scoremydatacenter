// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Allemagne — 313 fiches, dont 309 EN SERVICE. C'est donc la voie de réclamation qui
// compte ici, pas la fenêtre de consultation.
//
// La loi est FÉDÉRALE (BImSchG, VwGO) ; seul l'organe qui l'applique est régional — le
// Regierungspräsidium du Land. Pas de fichier par Land, donc : la même loi s'applique en
// Bavière et en Rhénanie, et dupliquer seize fois le même article produirait seize copies
// qui divergeraient. Textes lus sur gesetze-im-internet.de le 2026-10-23.
//
// ⚠️ PÉRIMÈTRE : un data center n'est pas en soi une installation soumise à autorisation
// BImSchG. Ce qui l'y fait entrer, ce sont ses GROUPES ÉLECTROGÈNES de secours — et c'est
// précisément par là que le dossier devient public. Voir notre registre de projets DE.
import type { ProcedureCountry } from "./types";

export const DE: ProcedureCountry = {
  country: "DE",
  decentralised: false,
  inherits: "EU",
  frame: {
    fr: "En Allemagne la loi est fédérale et l'instruction régionale : c'est le Regierungspräsidium du Land qui délivre l'autorisation. Un data center y entre généralement par ses groupes électrogènes de secours, soumis à la loi sur les immissions.",
    en: "In Germany the law is federal and the review regional: the Land's Regierungspräsidium issues the permit. A data centre usually enters that regime through its standby generators, caught by the immission-control act.",
    nl: "In Duitsland is de wet federaal en de behandeling regionaal: het Regierungspräsidium van het Land verleent de vergunning. Een datacenter komt er doorgaans binnen via zijn noodstroomaggregaten, die onder de immissiewet vallen.",
    de: "In Deutschland ist das Gesetz ein Bundesgesetz, der Vollzug liegt bei den Ländern: Das Regierungspräsidium des Landes erteilt die Genehmigung. Ein Rechenzentrum fällt in der Regel über seine Notstromaggregate unter das Bundes-Immissionsschutzgesetz (BImSchG).",
  },
  national: {
    authority: {
      fr: "le Regierungspräsidium du Land (autorisation d'immissions), la commune pour le permis de construire",
      en: "the Land's Regierungspräsidium (immission-control permit), the municipality for the building permit",
      nl: "het Regierungspräsidium van het Land (immissievergunning), de gemeente voor de bouwvergunning",
      de: "das Regierungspräsidium des Landes (immissionsschutzrechtliche Genehmigung), die Gemeinde für die Baugenehmigung",
    },
    windows: {
      permitting: {
        text: {
          fr: "Le dossier est mis à disposition du public pendant un mois après l'annonce, et les objections peuvent être déposées jusqu'à deux semaines après la fin de cette mise à disposition — un mois pour les installations relevant de la directive sur les émissions industrielles.",
          en: "The file is made available to the public for one month after the announcement, and objections can be raised until two weeks after that display period ends — one month for installations under the industrial-emissions directive.",
          nl: "Het dossier ligt na de aankondiging een maand ter inzage voor het publiek, en bezwaren kunnen worden ingediend tot twee weken na afloop van die terinzagelegging — een maand voor installaties die onder de richtlijn industriële emissies vallen.",
          de: "Die Unterlagen werden nach der Bekanntmachung einen Monat lang öffentlich ausgelegt, und Einwendungen können bis zwei Wochen nach Ablauf der Auslegungsfrist erhoben werden – bei Anlagen nach der Industrieemissions-Richtlinie bis einen Monat danach.",
        },
        cite: "BImSchG § 10 Abs. 3",
        url: "https://www.gesetze-im-internet.de/bimschg/__10.html",
        verified: "2026-10-23",
      },
    },
    deadlines: [
      {
        text: {
          fr: "Le recours contre l'autorisation doit être introduit dans le mois qui suit sa notification. Passé ce délai, elle devient définitive.",
          en: "An action against the permit must be brought within one month of its notification. After that it becomes final.",
          nl: "Het beroep tegen de vergunning moet worden ingesteld binnen een maand na de kennisgeving. Na die termijn wordt ze onherroepelijk.",
          de: "Die Klage gegen die Genehmigung muss innerhalb eines Monats nach ihrer Bekanntgabe erhoben werden. Nach Ablauf dieser Frist wird die Genehmigung bestandskräftig.",
        },
        cite: "VwGO § 74 Abs. 1",
        url: "https://www.gesetze-im-internet.de/vwgo/__74.html",
        verified: "2026-10-23",
      },
    ],
    documents: [],
  },
};
