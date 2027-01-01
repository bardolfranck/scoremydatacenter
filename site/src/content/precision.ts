// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// PRÉCISION DÉCLARÉE D'UNE COORDONNÉE (décision Franck 2026-12-10, fiches US gardées).
// `coordinates_precision` (identité de la fiche, gate PRÉCISION ⇔ GEO_WAIVERS_LOCALITE /
// GEO_WAIVERS_ADRESSE) : absent = point au niveau du bâtiment. Présent = la photo servie est
// la vue satellite BRUTE (aucune carte annotée n'est dessinée autour d'un tel point, hold
// `carte`), et la légende dit ce qu'elle montre. Une table par langue.
import type { LangueDeclaree } from "./langues";

export type Precision = "commune" | "county" | "district" | "address";

export const PRECISION_LEGENDE: Record<LangueDeclaree, Record<Precision, string>> = {
  fr: {
    commune: "Vue de la commune : l'emplacement exact du site n'est pas connu.",
    county: "Vue du comté : l'emplacement exact du site n'est pas connu.",
    district: "Vue du district : l'emplacement exact du site n'est pas connu.",
    address: "Position approchée de l'adresse : le bâtiment exact n'est pas identifié.",
  },
  en: {
    commune: "View of the town: the site's exact location is not known.",
    county: "View of the county: the site's exact location is not known.",
    district: "View of the district: the site's exact location is not known.",
    address: "Approximate position of the address: the exact building is not identified.",
  },
  nl: {
    commune: "Beeld van de gemeente: de precieze locatie van de site is niet bekend.",
    county: "Beeld van de county: de precieze locatie van de site is niet bekend.",
    district: "Beeld van het district: de precieze locatie van de site is niet bekend.",
    address: "Benaderde positie van het adres: het precieze gebouw is niet geïdentificeerd.",
  },
  de: {
    commune: "Ansicht der Gemeinde: Der genaue Standort ist nicht bekannt.",
    county: "Ansicht des Countys: Der genaue Standort ist nicht bekannt.",
    district: "Ansicht des Bezirks: Der genaue Standort ist nicht bekannt.",
    address: "Ungefähre Position der Adresse: Das genaue Gebäude ist nicht identifiziert.",
  },
  es: {
    commune: "Vista del municipio: la ubicación exacta del emplazamiento no se conoce.",
    county: "Vista del condado: la ubicación exacta del emplazamiento no se conoce.",
    district: "Vista del distrito: la ubicación exacta del emplazamiento no se conoce.",
    address: "Posición aproximada de la dirección: el edificio exacto no está identificado.",
  },
};

/** La légende de la précision déclarée, ou null (point au niveau du bâtiment, ou valeur
 * inconnue : on ne légende pas ce qu'on ne sait pas nommer). */
export function legendePrecision(lang: LangueDeclaree, p: unknown): string | null {
  return typeof p === "string" && p in PRECISION_LEGENDE[lang] ? PRECISION_LEGENDE[lang][p as Precision] : null;
}
