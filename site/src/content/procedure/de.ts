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
    fr: "En Allemagne la loi est fédérale, mais chaque Land désigne l'autorité compétente : selon le Land, l'administration d'arrondissement (Landratsamt, ville-arrondissement) ou l'échelon régional (Regierungspräsidium, Bezirksregierung). Un grand data center relève de la loi sur les immissions par ses groupes électrogènes de secours lorsque leur puissance thermique cumulée atteint 50 MW (procédure formelle) ; en dessous, les groupes de secours ne sont pas soumis à autorisation, mais restent soumis aux règles des moyennes installations de combustion (44. BImSchV).",
    en: "In Germany the law is federal, but each Land designates the competent authority: depending on the Land, the district administration (Landratsamt, district-free city) or the regional tier (Regierungspräsidium, Bezirksregierung). A large data centre falls under the immission-control act through its standby generators once their combined thermal input reaches 50 MW (formal procedure); below that, standby generators need no permit but remain subject to the rules for medium combustion plants (44. BImSchV).",
    nl: "In Duitsland is de wet federaal, maar elk Land wijst de bevoegde autoriteit aan: naargelang het Land het districtsbestuur (Landratsamt, kreisfreie Stadt) of het regionale niveau (Regierungspräsidium, Bezirksregierung). Een groot datacenter valt onder de immissiewet via zijn noodstroomaggregaten zodra hun samengeteld thermisch vermogen 50 MW bereikt (formele procedure); daaronder zijn noodstroomaggregaten niet vergunningplichtig, maar blijven ze onderworpen aan de regels voor middelgrote stookinstallaties (44. BImSchV).",
    de: "In Deutschland ist das Gesetz ein Bundesgesetz, doch jedes Land bestimmt die zuständige Behörde: je nach Land die Kreisverwaltung (Landratsamt, kreisfreie Stadt) oder die Mittelbehörde (Regierungspräsidium, Bezirksregierung). Ein großes Rechenzentrum fällt über seine Notstromaggregate unter das Bundes-Immissionsschutzgesetz (BImSchG), wenn deren Feuerungswärmeleistung insgesamt 50 MW erreicht (förmliches Verfahren); darunter sind die Notstromaggregate nicht genehmigungsbedürftig, unterliegen aber weiterhin den Vorschriften für mittelgroße Feuerungsanlagen (44. BImSchV).",
  },
  national: {
    authority: {
      fr: "selon le Land, l'administration d'arrondissement ou l'échelon régional (Regierungspräsidium, Bezirksregierung) pour l'autorisation d'immissions ; le service de contrôle des constructions de l'arrondissement ou de la ville, avec l'accord de la commune, pour le permis de construire — inclus dans l'autorisation d'immissions quand celle-ci est requise",
      en: "depending on the Land, the district administration or the regional tier (Regierungspräsidium, Bezirksregierung) for the immission-control permit; the district or city building-control authority, with the municipality's consent, for the building permit — included in the immission-control permit where one is required",
      nl: "naargelang het Land het districtsbestuur of het regionale niveau (Regierungspräsidium, Bezirksregierung) voor de immissievergunning; de bouwtoezichthouder van het district of de stad, met instemming van de gemeente, voor de bouwvergunning — begrepen in de immissievergunning wanneer die vereist is",
      de: "je nach Land die Kreisverwaltung oder die Mittelbehörde (Regierungspräsidium, Bezirksregierung) für die immissionsschutzrechtliche Genehmigung; die untere Bauaufsichtsbehörde des Landkreises oder der Stadt, im Einvernehmen mit der Gemeinde, für die Baugenehmigung – die in der immissionsschutzrechtlichen Genehmigung eingeschlossen ist, wenn diese erforderlich ist",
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
          fr: "Le recours doit être introduit dans le mois qui suit la notification (ou la publication officielle) de l'autorisation, ou de la décision sur recours administratif quand il y en a une. Passé ce délai, elle devient définitive.",
          en: "An action must be brought within one month of the notification (or official publication) of the permit, or of the decision on the administrative objection where there is one. After that it becomes final.",
          nl: "Het beroep moet worden ingesteld binnen een maand na de kennisgeving (of de officiële bekendmaking) van de vergunning, of van de beslissing op het administratief bezwaar als er een is. Na die termijn wordt ze onherroepelijk.",
          de: "Die Klage muss innerhalb eines Monats nach der Bekanntgabe (oder öffentlichen Bekanntmachung) der Genehmigung erhoben werden, oder nach Zustellung des Widerspruchsbescheids, wenn ein Widerspruchsverfahren stattfindet. Nach Ablauf dieser Frist wird die Genehmigung bestandskräftig.",
        },
        cite: "VwGO § 74 Abs. 1 ; BImSchG § 10 Abs. 8",
        url: "https://www.gesetze-im-internet.de/vwgo/__74.html",
        verified: "2026-12-03",
      },
    ],
    documents: [],
  },
};
