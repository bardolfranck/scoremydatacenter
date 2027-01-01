// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// LA NOMINATION WSA (Franck, 2026-12-09) — textes validés par Franck, posés TELS QUELS.
//
// 🔴 Règles (Franck, via agent-partenariats) :
//   - jamais « lauréat » / « winner » : c'est une nomination nationale ;
//   - aucun badge sur les fiches de sites, rien dans le pied de page partagé ;
//   - le libellé du tampon reste en ANGLAIS dans toutes les langues ;
//   - lien vers wsa-global.org, sans mention de l'édition affichée sur leur site ;
//   - rien dans les données structurées `award` (Google le lirait comme un prix gagné) ;
//   - le logo officiel n'est jamais retouché (redimensionné seulement).
//
// Une seule table : le tampon (accueil), le bloc complet (qui-sommes-nous) et la ligne
// (page développeurs) lisent tous ici.
import type { LangueDeclaree } from "./langues";

export const WSA_URL = "https://wsa-global.org/";
export const WSA_LOGO = "/assets/wsa/wsa-national-nominee-2026.png";

/** Tampon de l'accueil — en anglais partout. `green` est en vert ODD 13 (#3F7E44). */
export const WSA_TAMPON = {
  before: "Best digital solution from France",
  green: "Environment & Green Energy",
  after: "World Summit Awards 2026",
} as const;

/** Phrase complète : FR pour le français, EN ailleurs. */
const PHRASE_FR =
  "Sélectionnée par les {wsa}, concours du Sommet mondial de l'ONU et engagé pour les Objectifs de développement durable, comme meilleure solution numérique de France en Environnement et Énergie verte, ScoreMyDataCenter représente la France face au monde en 2027.";
const PHRASE_EN =
  "Selected by the {wsa}, the UN World Summit's competition committed to the Sustainable Development Goals, as the best digital solution from France in Environment & Green Energy, ScoreMyDataCenter represents France on the world stage in 2027.";

/** NL et DE : traductions validées par Franck (« oui NL DE », 2026-12-09). */
const PHRASE_NL =
  "Door de {wsa}, de wedstrijd van de VN-Wereldtop die zich inzet voor de Duurzame Ontwikkelingsdoelen, geselecteerd als beste digitale oplossing van Frankrijk in Milieu en Groene Energie, vertegenwoordigt ScoreMyDataCenter Frankrijk op het wereldtoneel in 2027.";
const PHRASE_DE =
  "Von den {wsa}, dem Wettbewerb des UN-Weltgipfels im Dienst der Ziele für nachhaltige Entwicklung, als beste digitale Lösung Frankreichs in Umwelt und grüne Energie ausgewählt, vertritt ScoreMyDataCenter Frankreich 2027 auf der Weltbühne.";

const PHRASE_ES =
  "Seleccionada por los {wsa}, el concurso de la Cumbre Mundial de la ONU comprometido con los Objetivos de Desarrollo Sostenible, como mejor solución digital de Francia en Medio Ambiente y Energía Verde, ScoreMyDataCenter representa a Francia ante el mundo en 2027.";

/** Ligne de crédibilité. Accord au féminin en FR, comme la phrase complète (la solution). */
const LIGNE_FR = "Sélectionnée par une experte nationale indépendante, devant un jury international";
const LIGNE_EN = "Selected by an independent national expert · now before an international jury";
const LIGNE_NL = "Geselecteerd door een onafhankelijke nationale expert · nu voor een internationale jury";
const LIGNE_DE = "Ausgewählt von einer unabhängigen nationalen Expertin · jetzt vor einer internationalen Jury";

const LIGNE_ES = "Seleccionada por una experta nacional independiente · ahora ante un jurado internacional";

type WsaTextes = {
  phrase: string;
  /** Langue réelle de la phrase. */
  phraseLang: string;
  ligne: string;
  logoAlt: string;
};
const LOGO_ALT = "World Summit Awards — National Nominee 2026";

export const WSA_TEXTES: Record<LangueDeclaree, WsaTextes> = {
  fr: { phrase: PHRASE_FR, phraseLang: "fr", ligne: LIGNE_FR, logoAlt: LOGO_ALT },
  en: { phrase: PHRASE_EN, phraseLang: "en", ligne: LIGNE_EN, logoAlt: LOGO_ALT },
  nl: { phrase: PHRASE_NL, phraseLang: "nl", ligne: LIGNE_NL, logoAlt: LOGO_ALT },
  de: { phrase: PHRASE_DE, phraseLang: "de", ligne: LIGNE_DE, logoAlt: LOGO_ALT },
  es: { phrase: PHRASE_ES, phraseLang: "es", ligne: LIGNE_ES, logoAlt: LOGO_ALT },
};

export function wsaTextes(lang: LangueDeclaree): WsaTextes {
  return WSA_TEXTES[lang];
}
