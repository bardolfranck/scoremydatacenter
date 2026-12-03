// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Suède — 52 fiches, toutes en service. Loi nationale, délai court.
// Texte lu sur riksdagen.se le 2026-10-23.
import type { ProcedureCountry } from "./types";

export const SE: ProcedureCountry = {
  country: "SE",
  decentralised: false,
  inherits: "EU",
  national: {
    authority: {
      fr: "la commune pour le permis de construire, le conseil régional (länsstyrelsen) pour l'autorisation environnementale",
      en: "the municipality for the building permit, the county board (länsstyrelsen) for the environmental permit",
      nl: "de gemeente voor de bouwvergunning, het regionale bestuur (länsstyrelsen) voor de milieuvergunning",
      de: "die Gemeinde für die Baugenehmigung, die Provinzialregierung (länsstyrelsen) für die Umweltgenehmigung",
    },
    windows: {},
    deadlines: [
      {
        text: {
          fr: "Trois semaines pour contester la décision, à compter du jour où elle vous a été communiquée. C'est l'un des délais les plus courts du corpus.",
          en: "Three weeks to contest the decision, from the day it reached you. One of the shortest deadlines in the corpus.",
          nl: "Drie weken om het besluit aan te vechten, te rekenen vanaf de dag waarop het u is meegedeeld. Een van de kortste termijnen van het corpus.",
          de: "Drei Wochen, um die Entscheidung anzufechten, ab dem Tag, an dem sie Ihnen mitgeteilt wurde. Das ist eine der kürzesten Fristen des Korpus.",
        },
        cite: "Förvaltningslag (2017:900), 44 §",
        url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forvaltningslag-2017900_sfs-2017-900/",
        verified: "2026-10-23",
      },
    ],
    documents: [],
  },
};
