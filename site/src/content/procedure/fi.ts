// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Finlande — 37 fiches, toutes en service.
// Texte lu sur finlex.fi le 2026-10-23.
import type { ProcedureCountry } from "./types";

export const FI: ProcedureCountry = {
  country: "FI",
  decentralised: false,
  inherits: "EU",
  national: {
    authority: {
      fr: "la commune pour le permis de construire, l'agence régionale (aluehallintovirasto) pour l'autorisation environnementale",
      en: "the municipality for the building permit, the regional agency (aluehallintovirasto) for the environmental permit",
      nl: "de gemeente voor de bouwvergunning, het regionale agentschap (aluehallintovirasto) voor de milieuvergunning",
      de: "die Gemeinde für die Baugenehmigung, die regionale Behörde (aluehallintovirasto) für die Umweltgenehmigung",
    },
    windows: {},
    deadlines: [
      {
        text: {
          fr: "Trente jours pour former un recours écrit contre la décision, à compter de sa notification. Le recours ne peut se fonder que sur l'illégalité de la décision.",
          en: "Thirty days to lodge a written appeal against the decision, from its notification. The appeal may only be founded on the decision being unlawful.",
          nl: "Dertig dagen om schriftelijk beroep in te stellen tegen het besluit, te rekenen vanaf de kennisgeving. Het beroep kan alleen op de onrechtmatigheid van het besluit worden gegrond.",
          de: "Dreißig Tage, um gegen die Entscheidung schriftlich Beschwerde einzulegen, ab ihrer Zustellung. Die Beschwerde kann nur auf die Rechtswidrigkeit der Entscheidung gestützt werden.",
        },
        cite: "Laki oikeudenkäynnistä hallintoasioissa (808/2019), 13 §",
        url: "https://finlex.fi/fi/lainsaadanto/2019/808",
        verified: "2026-10-23",
      },
    ],
    documents: [],
  },
};
