// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// La BANDE DE DOCUMENTATION d'un indice pays (`solide` / `moyenne` / `faible`), dite dans
// la langue du lecteur.
//
// 🔴 POURQUOI UNE TABLE ICI (relecture native DE, R2, 2026-12-03). L'infobulle de la carte
// des indices et la ligne pays de l'accueil écrivaient `doc ${band}` : le CODE de la bande,
// en français, sur toutes les éditions — « doc faible » sous une carte allemande ou anglaise.
// La carte OG en avait sa propre copie, fr et en seulement, et IndicesPage la sienne (la
// bande seule, sous la colonne « Documentation »). Une notion, un fichier.
//
// L'étiquette est une phrase entière par langue, pas « préfixe + mot » : l'anglais place
// l'adjectif devant (« weak doc »), le néerlandais et l'allemand derrière un nom.
// Le français garde exactement le texte servi jusqu'ici (« doc faible »).

import type { LangueDeclaree } from "./langues";

export type BandeDoc = "solide" | "moyenne" | "faible";

/** La bande SEULE, pour une cellule dont la colonne dit déjà « Documentation » (IndicesPage). */
export const BANDE_DOC: Record<LangueDeclaree, Record<BandeDoc, string>> = {
  fr: { solide: "solide", moyenne: "moyenne", faible: "faible" },
  en: { solide: "solid", moyenne: "medium", faible: "weak" },
  nl: { solide: "degelijk", moyenne: "gemiddeld", faible: "zwak" },
  de: { solide: "solide", moyenne: "durchschnittlich", faible: "dünn" },
  es: { solide: "sólida", moyenne: "media", faible: "escasa" },
};

/** La bande seule ; une bande inconnue est une faute de données. */
export function bandeDoc(lang: LangueDeclaree, bande: string): string {
  const e = (BANDE_DOC[lang] as Record<string, string>)[bande];
  if (!e) throw new Error(`documentation : bande « ${bande} » sans libellé (${lang})`);
  return e;
}

/** L'étiquette complète, pour un texte où rien ne dit « documentation » (infobulle, accueil, OG). */
export const ETIQUETTE_DOC: Record<LangueDeclaree, Record<BandeDoc, string>> = {
  fr: { solide: "doc solide", moyenne: "doc moyenne", faible: "doc faible" },
  en: { solide: "solid doc", moyenne: "medium doc", faible: "weak doc" },
  nl: { solide: "documentatie degelijk", moyenne: "documentatie gemiddeld", faible: "documentatie zwak" },
  de: { solide: "Datenlage solide", moyenne: "Datenlage durchschnittlich", faible: "Datenlage dünn" },
  es: { solide: "documentación sólida", moyenne: "documentación media", faible: "documentación escasa" },
};

/** L'étiquette d'une bande ; une bande inconnue est une faute de données, pas un texte à servir. */
export function etiquetteDoc(lang: LangueDeclaree, bande: string): string {
  const e = (ETIQUETTE_DOC[lang] as Record<string, string>)[bande];
  if (!e) throw new Error(`documentation : bande « ${bande} » sans étiquette (${lang})`);
  return e;
}
