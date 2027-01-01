// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// 🔴 UNE PUISSANCE NUE SE LIT COMME UNE MESURE. Trouvé le 2026-11-07 en vérifiant les
// 6 000 MW du projet Matador avant de les écrire dans un titre : le chiffre n'a aucune
// source, et la fiche l'affichait quand même comme un fait. Mesuré ensuite sur le corpus
// servi — 3 292 fiches, accesseur :
//
//   · 349 fiches portent une puissance ;
//   · **aucune n'est mesurée** — 133 « annoncé », 92 « estimé », 124 sans rien ;
//   · l'affichage ne distinguait QUE « estimé » (DcFiche.astro, Ranking.astro) ;
//   · les quatre plus gros chiffres de la page d'accueil (10 000, 10 000, 9 000, 6 000 MW)
//     sont précisément dans le lot SANS qualificatif.
//
// Donc 257 fiches sur 349 servaient un chiffre de presse avec l'autorité d'une mesure, dont
// les quatre que la page d'accueil met en vitrine. Le commentaire de `DcFiche.astro` énonçait
// pourtant déjà la règle — « un chiffre non mesuré n'est jamais servi comme un fait nu » —
// et sa mise en œuvre ne couvrait qu'un cas sur trois.
//
// POURQUOI LE TROU EXISTAIT : il est PAR PAYS, pas par fait. La France qualifie 218 de ses
// 221 puissances, Israël 7 sur 7 ; les États-Unis 0 sur 85, les Pays-Bas 0 sur 36. Le champ
// n'est pas optionnel par nature, il est oublié par deux sondes — et un oubli ressemble à
// une mesure ([[absence-ressemble-a-zero]]). Combler la donnée est le travail des filières ;
// l'affichage, lui, peut cesser de mentir tout de suite, sans rien inventer.
//
// ⚠️ LE QUATRIÈME ÉTAT A DÉJÀ UN NOM, et on ne lui en donne pas un second : `engine/
// puissance.py` écrit `"origine": power_mw_status or "non_documente"`. On réutilise ce mot.
// Deux vocabulaires pour un même état, c'est une liste à deux endroits
// ([[liste-a-deux-endroits-ment]]).
//
// CE QUI N'EST PAS DE L'AFFICHAGE : le comparateur. Il ne lit JAMAIS `power_mw` mais un
// GROUPE (`engine/puissance.py`), précisément pour que la provenance n'ait aucun effet sur
// une comparaison. Rien ici ne le concerne.

import { fmtInt, fmtDec, type Lang } from "./stats";

/** Les quatre états possibles de la provenance d'une puissance. `non_documente` inclus :
 *  c'est le mot qu'écrit déjà `engine/puissance.py` quand le champ est absent. */
export type OriginePuissance = "measured" | "announced" | "estimated" | "non_documente";

type Libelle = { fr: string; en: string; nl?: string; de?: string; es?: string };

// Le libellé dit la PROVENANCE, jamais un jugement sur le chiffre : « annoncé » est un fait
// vérifiable (quelqu'un l'a annoncé), « non documenté » est l'aveu d'un trou chez nous.
// `measured` n'a pas de libellé : une mesure est le cas normal, et le signaler suggérerait
// que les autres sont normales aussi.
const LIBELLES: Record<Exclude<OriginePuissance, "measured">, Libelle> = {
  announced: { fr: "annoncé", en: "announced", nl: "aangekondigd", de: "angekündigt", es: "anunciado" },
  estimated: { fr: "estimé", en: "estimated", nl: "geschat", de: "geschätzt", es: "estimado" },
  // ⚠️ COURT, parce que le même mot va dans six endroits dont deux sont étroits (les
  // vignettes d'accueil, la carte sociale). Un libellé long y aurait appelé une version
  // abrégée, donc deux vocabulaires pour un état [[liste-a-deux-endroits-ment]]. Et il dit
  // ce qui est vrai de NOUS — aucune source enregistrée — pas de l'exploitant, qui n'a
  // peut-être rien caché.
  non_documente: { fr: "non sourcé", en: "unsourced", nl: "bron onbekend", de: "ohne Quelle", es: "sin fuente" },
};

// Le libellé du plafond. Le néerlandais vient du moteur à glossaire (`smdc-fr-nl`), pas de mon
// intuition : la table NL est servie et une relecture native y a déjà rattrapé mes erreurs.
// 🔴 LA PREMIÈRE VERSION NE MONTRAIT QUE LE PLAFOND, et elle a raté son deuxième cas en une
// journée. Écrite pour Matador — point retenu 6 000, fourchette {6 000, 17 000} — elle
// n'affichait la borne haute que si elle dépassait le point. Arrive Singapour :
// `sg-airtrunk-sgp1` porte {60, 78} et sert **78**, le HAUT, parce que la règle de prudence
// retient le maximum (minorer la puissance d'un projet le rendrait moins impactant). Donc
// max == point, mon test « max > retenu » rendait null, et la fiche cachait que l'annonce
// disait « 60 à 78 ». Le cas symétrique de celui pour lequel j'avais codé.
//
// LA RÈGLE DEVIENT UNE : on affiche la fourchette ANNONCÉE telle qu'elle est, dès que ses deux
// bornes diffèrent. Le point retenu reste devant — et la redondance apparente (« 6 000 MW …
// fourchette 6 000 à 17 000 ») est INFORMATIVE : elle montre à quelle extrémité de l'annonce
// nous nous sommes placés. Trois cas de figure auraient donné trois libellés, donc trois
// traductions et un vocabulaire éclaté [[liste-a-deux-endroits-ment]].
const PLAGE: Libelle = {
  fr: "fourchette annoncée : {min} à {max} MW",
  en: "announced range: {min} to {max} MW",
  nl: "aangekondigd bereik: {min} tot {max} MW", de: "angekündigte Spanne: {min} bis {max} MW", es: "rango anunciado: {min} a {max} MW",
};

// Une fourchette ESTIMÉE n'est pas « annoncée » (Franck 2026-11-25, puissance d'après les MWth
// des groupes de secours du permis) : le même gabarit avec le mot faux affirmerait une annonce
// qui n'existe pas.
const PLAGE_ESTIMEE: Libelle = {
  fr: "fourchette estimée : {min} à {max} MW",
  en: "estimated range: {min} to {max} MW",
  nl: "geschat bereik: {min} tot {max} MW", de: "geschätzte Spanne: {min} bis {max} MW", es: "rango estimado: {min} a {max} MW",
};

export function libellePlage(lang: string, origine?: OriginePuissance): string {
  const table = origine === "estimated" ? PLAGE_ESTIMEE : PLAGE;
  return table[lang as keyof Libelle] ?? table.en;
}

// L'infobulle d'une estimation d'après le permis : elle dit d'OÙ vient le chiffre et ce qu'on
// en a fait, jamais comment — ni coefficient ni formule (règle interne, savoir-faire).
const INFOBULLE_ESTIMATION: Libelle = {
  fr: "Puissance électrique estimée d'après la puissance thermique des groupes de secours autorisée par le permis {ref}, en tenant compte du rendement des groupes et de leur redondance. Fourchette pour le site autorisé (toutes phases).",
  en: "Electrical capacity estimated from the thermal input of the backup generators authorised by permit {ref}, taking into account generator efficiency and redundancy. Range for the authorised site (all phases).",
  nl: "Elektrisch vermogen geschat op basis van het thermisch vermogen van de noodstroomaggregaten vergund in vergunning {ref}, rekening houdend met het rendement en de redundantie van de aggregaten. Bandbreedte voor de vergunde locatie (alle fasen).", de: "Elektrische Leistung, geschätzt anhand der thermischen Leistung der Notstromaggregate, die mit der Genehmigung {ref} zugelassen sind, unter Berücksichtigung des Wirkungsgrads der Aggregate und ihrer Redundanz. Spanne für den genehmigten Standort (alle Phasen).", es: "Potencia eléctrica estimada a partir de la potencia térmica de los grupos electrógenos de emergencia autorizados en la autorización {ref}, teniendo en cuenta el rendimiento y la redundancia de los grupos. Banda para el emplazamiento autorizado (todas las fases).",
};

export function infobulleEstimation(lang: string, ref: string): string {
  return (INFOBULLE_ESTIMATION[lang as keyof Libelle] ?? INFOBULLE_ESTIMATION.en).replace("{ref}", ref);
}

/** La provenance d'une puissance SERVIE — jamais `undefined`, parce qu'un champ absent est
 *  un état, pas une absence d'état. */
export function originePuissance(statut: unknown): OriginePuissance {
  const v = String(statut ?? "").trim();
  return v === "measured" || v === "announced" || v === "estimated" ? v : "non_documente";
}

/** Le mot à afficher à côté du chiffre, « » pour une mesure. Repli sur la valeur BRUTE
 *  tant qu'une langue manque — comme `libelleFait` : une langue à moitié remplie se lirait
 *  sinon comme une langue complète. */
export function libelleOrigine(origine: OriginePuissance, lang: string): string {
  if (origine === "measured") return "";
  const l = LIBELLES[origine];
  return l[lang as keyof Libelle] ?? origine;
}

// Une estimation est un flottant de modèle (0,518008551…) : on l'arrondit pour que le
// chiffre SE LISE comme approximatif — la perte de précision est le message. Deux chiffres
// significatifs, alignés sur l'arrondi de la source (idempotent : source ≈ affichage).
const arrondirEstimation = (v: number) => Number(v.toPrecision(2));

// ⚠️ ET LE NOMBRE S'ÉCRIT DANS LA LANGUE QUI LE LIT. Les surfaces ne s'accordaient pas :
// la page chiffres passait par `fmtInt` (« 6 000 »), la fiche et le classement
// interpolaient la valeur brute (« 6000 »), et `Math.round` sur l'accueil rendait « 1 MW »
// pour une estimation de 0,518. Une seule écriture ici — c'est la même leçon que
// [[prose-unite-reecrite-fait-faux]] vue par l'autre bout : on ne réécrit pas l'unité, mais
// on écrit le nombre comme la langue l'écrit (virgule ≠ point, relevé en néerlandais).
const ecrire = (v: number, lang: Lang | string): string => {
  const l = lang as Lang;
  // Arrondi d'abord à deux décimales, PUIS choix de la forme : 2,999 s'arrondit à 3 et
  // s'écrit « 3 MW », pas « 3,0 MW » (relecture codeur de #443).
  const r = Math.round(v * 100) / 100;
  if (r % 1 === 0) return fmtInt(r, l);
  // Au plus deux décimales, sans zéro de traîne : « 1,5 MW », pas « 1,50 MW » (relecture
  // native DE, C19, 2026-12-03 — vrai dans toutes les langues).
  return fmtDec(r, l, Math.round(r * 100) % 10 === 0 ? 1 : 2);
};

// 🔴 LA FOURCHETTE ÉTAIT DANS LA DONNÉE ET NULLE PART À L'ÉCRAN (Franck 2026-11-07). Le projet
// Matador porte `identity.power_mw_range = {min: 6000, max: 17000}` — le dépôt SEC parle d'un
// campus « jusqu'à 11 GW », l'annonce de mars 2026 de 17 GW — et la fiche n'affichait que le
// point retenu, 6 000 MW. Même défaut que la provenance deux heures plus tôt, d'un étage
// au-dessus : la donnée en sait plus que la page n'en dit.
//
// ⚠️ LE POINT RESTE EN TÊTE, ET CE N'EST PAS UN DÉTAIL DE MISE EN PAGE. La note de ce site est
// calculée sur la valeur RETENUE (L2 = 6000/200393×1000 = 29,94), pas sur le haut de la
// fourchette. Afficher « 6 000 à 17 000 MW » en tête laisserait croire que la note porte sur
// 17 GW. On montre donc ce qu'on a retenu, puis le plafond annoncé, nommé comme tel.
const plageAnnoncee = (plage: unknown): { min: number; max: number } | null => {
  if (!plage || typeof plage !== "object") return null;
  const { min, max } = plage as { min?: unknown; max?: unknown };
  if (typeof min !== "number" || typeof max !== "number") return null;
  if (!isFinite(min) || !isFinite(max)) return null;
  // Une fourchette dégénérée (« 40 à 40 ») n'annonce rien : on ne sert pas deux fois un nombre.
  // Une fourchette inversée est une donnée fausse, pas un affichage à deviner — on se taît et
  // c'est au schéma de la refuser.
  return max > min ? { min, max } : null;
};

/** Ce qu'une surface affiche pour une puissance : le chiffre, le mot de sa provenance, et le
 *  plafond annoncé quand la source en donne un.
 *  UNE seule dérivation pour les six surfaces qui servaient leur propre version. */
export function puissanceServie(
  powerMw: unknown,
  statut: unknown,
  lang: Lang | string,
  plage?: unknown,
): { valeur: string; origine: OriginePuissance; libelle: string; plafond: string | null } | null {
  // `isFinite` global plutôt que `Number.isFinite` : la cible TS du site ne garantit pas ES2015.
  const n = typeof powerMw === "number" && isFinite(powerMw) && powerMw > 0 ? powerMw : null;
  if (n === null) return null;
  const origine = originePuissance(statut);
  const brut = origine === "estimated" ? arrondirEstimation(n) : n;
  const valeur = `${origine === "estimated" ? "~" : ""}${ecrire(brut, lang)} MW`;
  const bornes = plageAnnoncee(plage);
  const plafond = bornes === null ? null : libellePlage(String(lang), origine)
    .replace("{min}", ecrire(bornes.min, lang))
    .replace("{max}", ecrire(bornes.max, lang));
  return { valeur, origine, libelle: libelleOrigine(origine, String(lang)), plafond };
}
