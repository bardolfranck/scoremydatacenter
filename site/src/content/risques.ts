// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Bloc « Risques » de la fiche technique (GO d'affichage Franck 2026-12-17, spec agent-RD).
// Ici, SEULEMENT les titres que nous écrivons. Les libellés des risques (« Hors des zones
// cartographiées », « Non évaluable », « Risque existant à l'adresse — modéré »…), l'info-bulle,
// la phrase de portrait, les mentions du bas viennent de la DONNÉE (calibration/risques/,
// data-pipeline-FR), mot pour mot : le front ne les réécrit pas (décision Franck).
//
// 🔴 FRANÇAIS SEULEMENT, et c'est voulu : traduire les termes Géorisques attend une décision
// de Franck. La table est donc partielle ; une langue absente ici n'affiche pas le bloc.
// 🔴 Vocabulaire interdit : « note ESG », « score de risque », « non évalué », « pas de risque ».
import type { LangueDeclaree } from "./langues";

export type TextesRisques = {
  titre: string;
  subit: string;
  porte: string;
  /** `{rubrique}`, `{nature}`, `{quantite}`, `{unite}`, `{regime}` : la ligne du registre ICPE. */
  detail: string;
  sources: string;
  /** `{date}` = date de lecture des sources. */
  luLe: string;
  rapport: string;
};

const FR: TextesRisques = {
  titre: "Risques",
  subit: "Ce que le site subit",
  porte: "Ce que le site fait porter au territoire",
  detail: "Rubrique {rubrique} ({nature}) : {quantite} {unite}, régime : {regime}",
  sources: "Sources",
  luLe: "lues le {date}",
  rapport: "Rapport Géorisques à l'adresse",
};

export const RISQUES: Partial<Record<LangueDeclaree, TextesRisques>> = { fr: FR };
