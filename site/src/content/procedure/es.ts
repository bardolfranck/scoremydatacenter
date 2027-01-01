// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Espagne — 68 fiches. L'évaluation environnementale relève des communautés autonomes,
// mais le DÉLAI de recours, lui, est national : la loi de 1998 sur la juridiction
// contentieuse-administrative s'applique quel que soit l'auteur de l'acte. C'est donc un
// fichier national, pas dix-sept.
// Texte lu sur boe.es le 2026-10-23.
import type { ProcedureCountry } from "./types";

export const ES: ProcedureCountry = {
  country: "ES",
  decentralised: false,
  inherits: "EU",
  frame: {
    fr: "En Espagne l'autorisation environnementale est délivrée par la communauté autonome, mais le délai pour la contester est fixé par la loi nationale.",
    en: "In Spain the environmental authorisation is issued by the autonomous community, but the deadline to challenge it is set by national law.",
    nl: "In Spanje verleent de autonome gemeenschap de milieuvergunning, maar de termijn om haar aan te vechten staat in de nationale wet.",
    de: "In Spanien erteilt die Autonome Gemeinschaft die Umweltgenehmigung, die Frist für ihre Anfechtung legt jedoch das nationale Gesetz fest.",
    es: "En España la autorización ambiental la concede la comunidad autónoma, pero el plazo para impugnarla lo fija la ley estatal.",
  },
  national: {
    authority: {
      fr: "la communauté autonome pour l'autorisation environnementale, la commune pour la licence d'urbanisme",
      en: "the autonomous community for the environmental authorisation, the municipality for the planning licence",
      nl: "de autonome gemeenschap voor de milieuvergunning, de gemeente voor de stedenbouwkundige vergunning",
      de: "die Autonome Gemeinschaft für die Umweltgenehmigung, die Gemeinde für die Baulizenz (licencia urbanística)",
      es: "la comunidad autónoma para la autorización ambiental, el ayuntamiento para la licencia urbanística",
    },
    windows: {},
    deadlines: [
      {
        text: {
          fr: "Deux mois pour former un recours contentieux-administratif contre une décision expresse, à compter du lendemain de sa notification ou de sa publication. Si l'administration n'a pas répondu, aucun délai ne court tant qu'elle n'a pas statué (Tribunal constitutionnel, STC 52/2014).",
          en: "Two months to bring a contentious-administrative appeal against an express decision, from the day after it is notified or published. Where the authority stayed silent, no deadline runs until it has ruled (Constitutional Court, STC 52/2014).",
          nl: "Twee maanden om tegen een uitdrukkelijk besluit bestuursrechtelijk beroep (recurso contencioso-administrativo) in te stellen, te rekenen vanaf de dag na de kennisgeving of de publicatie. Heeft de overheid niet geantwoord, dan loopt er geen termijn zolang ze geen beslissing heeft genomen (Constitutioneel Hof, STC 52/2014).",
          de: "Zwei Monate für eine verwaltungsgerichtliche Klage (recurso contencioso-administrativo) gegen eine ausdrückliche Entscheidung, ab dem Tag nach ihrer Zustellung oder Veröffentlichung. Hat die Verwaltung nicht geantwortet, läuft keine Frist, solange sie nicht entschieden hat (Verfassungsgericht, STC 52/2014).",
          es: "Dos meses para interponer un recurso contencioso-administrativo contra una resolución expresa, a contar desde el día siguiente a su notificación o publicación. Si la administración no ha respondido, no corre plazo alguno mientras no haya resuelto (Tribunal Constitucional, STC 52/2014).",
        },
        cite: "Ley 29/1998, art. 46.1 ; STC 52/2014, FJ 5",
        url: "https://hj.tribunalconstitucional.es/es/Resolucion/Show/23903",
        verified: "2026-12-03",
      },
    ],
    documents: [],
  },
};
