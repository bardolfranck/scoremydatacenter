// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Autriche — 9 fiches, toutes en service. État fédéral : le droit de la construction
// appartient aux Länder, et il n'y a donc PAS de délai fédéral pour le permis lui-même.
// Mais le délai de recours devant le tribunal administratif, lui, est fédéral et vaut
// contre les décisions des autorités des Länder : c'est ce qu'on publie, et rien de plus.
// Texte lu sur ris.bka.gv.at le 2026-10-23.
import type { ProcedureCountry } from "./types";

export const AT: ProcedureCountry = {
  country: "AT",
  decentralised: false,
  inherits: "EU",
  frame: {
    fr: "En Autriche, le droit de la construction appartient aux Länder : le permis et ses conditions se lisent dans le Baurecht du Land. Le délai de recours devant le tribunal administratif, lui, est fédéral.",
    en: "In Austria building law belongs to the Länder: the permit and its conditions are read in that Land's Baurecht. The deadline to appeal to the administrative court, however, is federal.",
    nl: "In Oostenrijk ligt het bouwrecht bij de Länder: de vergunning en haar voorwaarden staan in het Baurecht van het Land. De beroepstermijn bij de bestuursrechter is daarentegen federaal.",
    de: "In Österreich ist das Baurecht Landessache: Die Baubewilligung und ihre Auflagen ergeben sich aus dem Baurecht des Landes. Die Frist für die Beschwerde an das Verwaltungsgericht ist dagegen bundesrechtlich geregelt.",
  },
  national: {
    authority: {
      fr: "le maire (ou le magistrat des villes statutaires), puis, selon le Land, un appel devant un organe collégial de la commune (conseil municipal, Gemeindevorstand ou Stadtsenat), et enfin le tribunal administratif du Land",
      en: "the mayor (or the magistrate in statutory cities), then, depending on the Land, an appeal to a collegial body of the municipality (municipal council, Gemeindevorstand or Stadtsenat), and finally the Land's administrative court",
      nl: "de burgemeester (of de magistraat in statutaire steden), daarna, naargelang het Land, een beroep bij een collegiaal orgaan van de gemeente (gemeenteraad, Gemeindevorstand of Stadtsenat), en ten slotte de bestuursrechter van het Land",
      de: "der Bürgermeister (bzw. der Magistrat in Statutarstädten), dann, je nach Land, eine Berufung an ein Kollegialorgan der Gemeinde (Gemeinderat, Gemeindevorstand oder Stadtsenat) und schließlich das Landesverwaltungsgericht",
    },
    windows: {},
    deadlines: [
      {
        text: {
          fr: "Quatre semaines à compter de la notification pour former un recours devant le tribunal administratif ; il se dépose auprès de l'autorité qui a rendu la décision. Lorsqu'un appel administratif (Berufung) est encore ouvert, le délai est de deux semaines.",
          en: "Four weeks from notification to bring an appeal before the administrative court; it is lodged with the authority that issued the decision. Where an administrative appeal (Berufung) is still open, the deadline is two weeks.",
          nl: "Vier weken vanaf de kennisgeving om beroep in te stellen bij de bestuursrechter; het wordt ingediend bij de autoriteit die het besluit nam. Staat nog een administratief beroep (Berufung) open, dan is de termijn twee weken.",
          de: "Vier Wochen ab Zustellung, um Beschwerde beim Verwaltungsgericht zu erheben; sie wird bei der Behörde eingebracht, die den Bescheid erlassen hat. Ist gegen den Bescheid noch eine Berufung im Verwaltungsweg zulässig, beträgt die Frist zwei Wochen.",
        },
        cite: "VwGVG § 7 Abs. 4",
        url: "https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20008255&Paragraf=7",
        verified: "2026-10-23",
      },
    ],
    documents: [],
  },
};
