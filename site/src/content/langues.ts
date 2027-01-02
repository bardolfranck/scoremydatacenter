// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Les langues vivantes du site, à UN seul endroit. Chaque table de chaînes s'y réfère, pour
// qu'ouvrir une langue soit une décision prise une fois et non une liste à rallonger partout.
//
// « Vivante » veut dire SERVIE : une langue en cours d'écriture n'entre ici qu'au moment où
// ses tables sont complètes, sinon les gardes de parité réclameraient des clés qui n'existent
// pas encore et la suite serait rouge pendant tout le temps de la rédaction.

// 🔴 LE NÉERLANDAIS EST PASSÉ VIVANT LE 2026-11-06, sur décision de Franck (« l'accueil
// doit proposer FR et NL »). Ce qui l'a permis : sa dette de prose est à ZÉRO sur les
// surfaces dues — 151 fiches, les six pages nommées, les indices, la carte et le
// comparateur. Les trois surfaces qui restent dans une autre langue sont des EXEMPTIONS
// déclarées, nommées et datées dans `check_langue_servie.py` : la bibliothèque, son index
// et les titres d'actu de l'accueil.
//
// Ce que cette ligne change, et c'est pour ça qu'elle est une décision : chaque page du
// site offre désormais le néerlandais dans son sélecteur et le déclare dans son cluster
// hreflang — mais SEULEMENT là où `FAMILLES` porte une colonne `nl`. Les six pages qui ne
// sont pas écrites en néerlandais ne l'offrent pas, et c'est la table de routes qui le
// dit, pas une exception.
//
// 🔴 L'ALLEMAND EST PASSÉ VIVANT LE 2026-12-03, sur décision de Franck (« go ouvre /de/
// maintenant »). Ce qui l'a permis : tables complètes écrites par un agent natif, relecture
// native L6 appliquée (#441, #443), portillon d'édition (`editionOuverte`) déjà câblé — la
// bascule ouvre toutes les routes `/de/` d'un coup — et les synthèses des 391 fiches
// CH/DE/AT/LU post-éditées (lot `_held-de-postedit-sonnet-2026-12-03`, contrôle natif 29/30).
export const LANGUES_VIVANTES = ["fr", "en", "nl", "de"] as const;
export type Langue = (typeof LANGUES_VIVANTES)[number];

// Les langues EN PRÉPARATION : leurs tables existent, leurs clés sont gardées comme celles
// des langues vivantes, mais aucune page ne les sert. C'est l'état dans lequel une langue
// s'écrit — et il est DÉCLARÉ, pas implicite, pour qu'on sache ce qui est en cours.
//
// 🔴 Faire passer une langue d'ici à `LANGUES_VIVANTES` est la décision qui la met en ligne.
// `test_une_langue_ne_devient_vivante_que_traduite` l'empêche tant que ses valeurs sont
// encore celles du français : sans ce garde, ouvrir le néerlandais publierait 740 chaînes
// françaises sur des pages néerlandaises — exactement la façon dont l'anglais a décroché,
// mais dans l'autre sens et en une seule fois.
// Vide du 2026-11-06 au 2026-12-01 : le néerlandais est servi. La liste est restée déclarée
// — c'est l'état dans lequel la langue suivante devait s'écrire, et un garde qui ne trouve
// plus la déclaration ne garde rien.
//
// 🔴 L'ALLEMAND Y ENTRE LE 2026-12-01, et c'est la langue suivante. Ses tables sont
// COMPLÈTES dès l'entrée — vingt-trois modules et trois tables de pages « Comprendre »,
// écrits par un agent natif (livraisons `_held-de-site-2026-12-01`, `-b-` et `-c-`), pas
// une copie du français à traduire ensuite comme l'était le néerlandais le 2026-11-02. Ce
// qui lui manque n'est pas de la prose : ce sont ses ROUTES. Aucune page `/de/` n'existe,
// `FAMILLES` n'a pas de colonne `de`, et chaque lien des tables allemandes part donc vers la
// page ANGLAISE de la même famille (`cheminDePage` retombe sur `EDITION_DE_REPLI`).
// La faire passer vivante — bâtir les pages, remplir les colonnes, l'offrir au sélecteur et
// au hreflang — est la décision de Franck, pas une conséquence de ce câblage.
// Vide du 2026-12-03 au 2027-01-01 : l'allemand est servi. La liste est restée déclarée, pour
// la langue suivante.
//
// 🔴 L'ESPAGNOL Y ENTRE LE 2027-01-01, même chemin que l'allemand. Ses tables sont COMPLÈTES
// dès l'entrée — vingt-neuf modules, les pages « Comprendre », la copie des pages
// (`pages-es.ts`) et les libellés des producteurs, écrits par un agent natif (livraison
// `echange-es`, lots A, B et L1), pas une copie du français à traduire ensuite. Ce qui lui
// manque, ce sont ses ROUTES : aucune page `/es/`, aucune colonne `es` dans `FAMILLES`, donc
// ni sitemap, ni hreflang, ni sélecteur. Chaque lien des tables espagnoles part vers la page
// ANGLAISE de la même famille (`cheminDePage` retombe sur `EDITION_DE_REPLI`).
// La faire passer vivante est la décision de Franck, pas une conséquence de ce câblage.
// Les routes sont bâties le 2027-01-02 (`pages/es/`, colonne `es` de `FAMILLES`), derrière le
// portillon d'édition : rien n'en sort tant que `es` reste ici, la préviz seule les rend.
export const LANGUES_EN_PREPARATION = ["es"] as const;

/** Toutes les langues qui ont une table, servies ou non. */
export const LANGUES_DECLAREES = [...LANGUES_VIVANTES, ...LANGUES_EN_PREPARATION] as const;
export type LangueDeclaree = (typeof LANGUES_DECLAREES)[number];

// 🔴 OÙ VIT CHAQUE LANGUE, déclaré une fois. Le layout disait `lang === "en" ? "/" : "/fr/"` :
// un ternaire binaire, juste tant qu'il n'y a que deux langues, et qui renvoie le lecteur
// néerlandais vers l'accueil FRANÇAIS dès qu'il y en a trois. Un ternaire ne dit pas qu'il
// ignore un cas, il en choisit un [[absence-ressemble-a-zero]].
// `de` est déclarée ici dès sa préparation (2026-12-01) : la racine dit où l'édition VIVRA.
// Rien n'y répond encore — aucune page `pages/de/` — et rien n'y renvoie : les liens des
// tables allemandes passent par `cheminDePage`, qui retombe sur l'anglais.
// `es` de même, dès sa préparation (2027-01-01) : aucune page `pages/es/`, aucun lien vers elle.
export const RACINE: Record<LangueDeclaree, string> = { en: "/", fr: "/fr/", nl: "/nl/", de: "/de/", es: "/es/" };

// ──────────────────────────────────────────────────────────────────────────────────────────
// QUELLES FICHES UNE ÉDITION COUVRE — « 151 fiches NL. point final » (Franck, 2026-11-05)
// ──────────────────────────────────────────────────────────────────────────────────────────
// 🔴 TROUVÉ PAR UN PLAFOND, LE 2026-11-06. Le néerlandais bâtissait une page pour CHAQUE
// fiche du monde : 3 292 pages, dont 1 702 américaines, qui servaient de la prose anglaise
// sous une adresse néerlandaise. Personne n'y liait — mais le sitemap les déclarait toutes
// à Google, et `dist` passait de 17 445 à 24 047 fichiers : au-dessus de la limite de
// 20 000 de Cloudflare Pages, qui a refusé la publication entière.
//
// LA DOCTRINE EST ANTÉRIEURE AU PLAFOND, c'est elle qui tranche : la prose d'une langue est
// due sur les fiches de SON pays, et une fiche étrangère servie en anglais dans l'édition
// néerlandaise est VOULUE, pas une dette. Une édition de pays ne mirroite donc pas le
// corpus : elle couvre son pays.
//
// `"tous"` n'est pas un défaut, c'est une DÉCISION : le français et l'anglais sont les deux
// éditions de référence et couvrent le corpus entier. Une langue de pays liste ses préfixes
// d'identifiant — jamais déduits du code de langue, qui coïncide pour `nl` et se trompe
// pour `en`. La Flandre a été tranchée le 2026-11-06 : la Belgique est servie en NL ET
// en FR, décision de Franck — voir le commentaire de la colonne `nl`.
export const PAYS_DE_LA_LANGUE: Record<LangueDeclaree, readonly string[] | "tous"> = {
  fr: "tous",
  en: "tous",
  // 🔴 LA BELGIQUE EST ENTRÉE LE 2026-11-06, sur décision de Franck — et c'est une décision
  // ÉDITORIALE, pas une conséquence technique. Les 42 fiches belges sont traduites ; les
  // servir en néerlandais veut dire qu'un site WALLON aura une page néerlandaise. C'est
  // défendable (le néerlandais est langue officielle en Belgique, et la Flandre pèse la
  // moitié du corpus belge) et ça restait son arbitrage : l'édition française couvre déjà
  // la Belgique, donc aucun lecteur ne perd sa langue — il en gagne une.
  nl: ["nl", "be"],
  // 🔴 L'ALLEMAND COUVRIRA DES PAYS ENTIERS, décision de Franck du 2026-12-01 : l'Allemagne,
  // l'Autriche, la Suisse et le Luxembourg — sans découpe par commune ni par canton. La
  // Suisse entre donc TOUT ENTIÈRE, ses fiches romandes et tessinoises comprises, comme la
  // Wallonie est entrée dans l'édition néerlandaise : l'édition française les couvre déjà,
  // aucun lecteur ne perd sa langue. Déclaré dès la préparation ; rien n'est servi tant que
  // `de` n'est pas vivante.
  de: ["de", "at", "ch", "lu"],
  // 🔴 L'ESPAGNOL COUVRIRA DES PAYS ENTIERS, décision de Franck du 2027-01-01 : l'Espagne et
  // les États-Unis — sans découpe par État ni par comté. Les fiches américaines entrent donc
  // TOUTES, comme la Suisse entière est entrée dans l'édition allemande : l'édition anglaise
  // les couvre déjà, aucun lecteur ne perd sa langue — le lecteur hispanophone en gagne une.
  // Déclaré dès la préparation ; rien n'est servi tant que `es` n'est pas vivante.
  // Le CHILI y entre le 2027-01-01, décision de Franck (« go Chili ») : pays hispanophone,
  // porte de l'Amérique latine, couvert en entier dès son ouverture au corpus.
  es: ["es", "us", "cl"],
};

// ──────────────────────────────────────────────────────────────────────────────────────────
// LES TABLES QU'UNE LANGUE EN PRÉPARATION N'A PAS ENCORE — DETTE DÉCLARÉE, TEMPORAIRE
// ──────────────────────────────────────────────────────────────────────────────────────────
// 🔴 DÉCLARÉ LE 2026-12-01, avec l'allemand, et REMBOURSÉ LE MÊME JOUR. La méthode, les
// normes et les sources passent AUSSI en allemand (Franck, 2026-12-01) : leurs tables
// manquaient au premier câblage et sont arrivées avec le LOT C de l'agent natif (avec
// `questions`, `understand-blocks`, `what-is-a-dc` et la table de MethodWalkthrough). Ce
// n'est donc PAS une exemption : c'est du travail qui reste, déclaré pour qu'on sache lequel,
// et qui BLOQUE la mise en ligne tant qu'il court — `test_une_langue_ne_devient_vivante_que_
// traduite` refuse une langue vivante qui figure ici. Vide aujourd'hui ; la table reste
// déclarée pour la langue suivante, comme `LANGUES_EN_PREPARATION` l'a été.
//
// Pourquoi une liste et pas un `de: EN` muet dans chaque module : une copie de l'anglais
// nommée `DE` passerait le garde de traduction (elle diffère du français) tout en servant
// de l'anglais sous pavillon allemand. Les trois modules nomment leur repli provisoire
// (`REPLI_ANGLAIS_DE`) et les gardes de parité lisent CETTE liste. Elle ne peut que
// raccourcir : quand une table arrive, son entrée part, et le garde refuse une entrée dont la
// table existe déjà. Les identifiants sont ceux des familles de `config/routes.ts` — et le
// nom de leur module dans `content/`.
export const TABLES_EN_ATTENTE: Partial<Record<LangueDeclaree, readonly string[]>> = {
  // de: vide depuis le lot C (2026-12-01).
  // 🔴 es (2027-01-01) : DEUX tables au départ, et aucune n'est dans `content/`. La première
  // livraison de l'agent natif (`echange-es`) ne les portait pas ; pas de copie de l'anglais à
  // leur place, et tant que l'entrée court, la mise en ligne de `es` est refusée.
  //  - `acces-textes` : REMBOURSÉE le même jour (lot C) — bloc `es` écrit par l'agent natif
  //    dans `functions/_shared/acces-textes.ts`. `langueDe` ne rend toujours qu'une langue
  //    vivante : « es » reçoit `en` tant que l'espagnol n'est pas en ligne.
  //  - `indicatorValues` : REMBOURSÉE le même jour (lot C) — 71 libellés sur 71, dont
  //    `F6/oui` et `F7/oui`, livrés à part par l'agent natif.
  // es : vide depuis le lot C (2027-01-01).
};

/** L'édition de cette langue publie-t-elle la fiche `id` ? */
export function langueCouvreLaFiche(lang: LangueDeclaree, id: string): boolean {
  const pays = PAYS_DE_LA_LANGUE[lang];
  if (pays === "tous") return true;
  return pays.includes(String(id).split("-", 1)[0]);
}

/**
 * Les pays que l'édition d'une langue couvre — ou `null` quand elle couvre le corpus entier.
 *
 * 🔴 CE QUI EST SERVI N'EST PAS CE QUI EST VISIBLE. `PAYS_DE_LA_LANGUE` décide depuis le
 * 2026-11-06 quelles fiches une édition publie ; rien ne le DISAIT au lecteur. Un visiteur
 * français qui cliquait « NL » arrivait sur une édition où les fiches américaines sont en
 * anglais, sans avoir été averti que cette édition couvre deux pays et non le monde. Une
 * restriction éditoriale qu'on applique sans l'annoncer se lit comme une page incomplète.
 *
 * Cette fonction existe pour que l'ANNONCE dérive de la DÉCISION, et d'elle seule : le
 * sélecteur de langue n'a aucune liste à lui. Une édition de pays supplémentaire reçoit
 * son aperçu sans qu'on rouvre le gabarit, et une édition de référence n'en reçoit pas —
 * c'est `null` qui le dit, pas un test sur le code de langue.
 */
export function paysDeLEdition(langue: LangueDeclaree): readonly string[] | null {
  const pays = PAYS_DE_LA_LANGUE[langue];
  return pays === "tous" ? null : pays;
}

/** Les fiches que l'édition d'une langue publie. Le tri d'origine est conservé. */
export function fichesDeLaLangue<T extends { id: string }>(
  lang: LangueDeclaree,
  fiches: readonly T[],
): T[] {
  if (PAYS_DE_LA_LANGUE[lang] === "tous") return [...fiches];
  return fiches.filter((f) => langueCouvreLaFiche(lang, f.id));
}

// 🔴 CE QUI RESTE À TRANCHER AVANT QUE LE NÉERLANDAIS SOIT SERVI : `altHref`/`altLabel`.
// Tout le site suppose DEUX langues — « l'autre langue », au singulier. Chaque page passe un
// `altHref` unique, et `Base.astro` construit son cluster hreflang sur cette paire. À trois
// langues, « l'autre » devient « les autres » : c'est un sélecteur, pas un lien, et le
// hreflang doit lister les trois. Ce n'est pas un détail d'affichage — un hreflang qui ment
// déclare à Google qu'une page néerlandaise est la version anglaise d'une page française.
// Décision de structure : elle appartient à Franck, pas au harnais de préviz.

// ──────────────────────────────────────────────────────────────────────────────────────────
// LE PLURIEL EST UNE RÈGLE DE LANGUE, PAS UN `s` À COLLER
// ──────────────────────────────────────────────────────────────────────────────────────────
// Le français met zéro au SINGULIER (« 0 site »), l'anglais et le néerlandais au PLURIEL
// (« 0 sites », « 0 sites »). Un `n > 1 ? "sites" : "site"` dans un gabarit n'est donc pas
// une commodité : c'est la règle du français, appliquée au néerlandais, en silence. La règle
// se déclare par langue ; les FORMES vivent dans la table de chaînes, avec le reste de la
// prose, parce que ce sont des mots.
// ──────────────────────────────────────────────────────────────────────────────────────────
// LES FORMATS SONT UNE PROPRIÉTÉ DE LA LANGUE, PAS UN `lang === "fr"`
// ──────────────────────────────────────────────────────────────────────────────────────────
// 🔴 Trouvé le 2026-11-05, et c'est la troisième langue qui l'a révélé : la virgule décimale
// s'écrivait `lang === "fr" ? String(s).replace(".", ",") : String(s)` — dans la carte des
// indices, dans la page des indices, et le `fr-FR`/`en-GB` du comparateur. Or le NÉERLANDAIS
// MET AUSSI LA VIRGULE. Le ternaire ne dit pas qu'il ignore un cas : il en choisit un
// [[absence-ressemble-a-zero]]. Un indice à 80,5 se serait affiché « 80.5 » à un lecteur
// néerlandais — pas une erreur, pas un blanc, juste faux.
//
// Déclarer le format PAR LANGUE le rend vrai pour la langue suivante sans qu'on y pense, et
// c'est ce que le ternaire ne peut pas faire. `test_langues_ts_declare_chaque_langue` refuse
// une table de cette section qui oublierait une langue déclarée.
// Nom de chaque langue DANS cette langue (endonyme), pour le menu des langues de l'en-tête
// (Franck 2026-12-15) : un lecteur cherche « Deutsch », pas « Allemand » ni « DE ».
export const NOM_NATIF: Record<LangueDeclaree, string> = {
  fr: "Français",
  en: "English",
  nl: "Nederlands",
  de: "Deutsch",
  es: "Español",
};

export const LOCALE: Record<LangueDeclaree, string> = {
  fr: "fr-FR",
  en: "en-GB",
  nl: "nl-NL",
  // Une seule locale pour DE/AT/CH/LU : virgule décimale, point des milliers.
  de: "de-DE",
  // Une seule locale pour l'Espagne et les États-Unis : l'édition est celle de l'Espagne
  // (virgule décimale, point des milliers).
  es: "es-ES",
};

// 🔴 « ET » EST UN MOT DE LA LANGUE, PAS UN SÉPARATEUR. Énumérer deux pays demande une
// conjonction — « Pays-Bas et Belgique », « Netherlands and Belgium », « Nederland en
// België » — et elle se serait écrite dans le gabarit, en dur, donc en français pour toute
// langue nouvelle. Même famille que la virgule décimale et l'espace avant les deux-points :
// une propriété de la langue, déclarée une fois. Le séparateur des éléments NON FINAUX en
// est une autre : le français et l'anglais mettent une virgule, et une langue peut en
// décider autrement.
export const CONJONCTION_LISTE: Record<LangueDeclaree, string> = {
  fr: "et",
  en: "and",
  nl: "en",
  de: "und",
  es: "y",
};

/** `mots` énumérés avec la conjonction de `lang` : « a », « a et b », « a, b et c ». */
export function listeDeMots(lang: LangueDeclaree, mots: readonly string[]): string {
  if (mots.length <= 1) return mots[0] ?? "";
  return `${mots.slice(0, -1).join(", ")} ${CONJONCTION_LISTE[lang]} ${mots[mots.length - 1]}`;
}

export const SEPARATEUR_DECIMAL: Record<LangueDeclaree, string> = {
  fr: ",",
  en: ".",
  nl: ",",
  de: ",",
  es: ",",
};

/** `s` écrit avec la virgule (ou le point) de `lang`. */
// 🔴 L'ESPACE AVANT LES DEUX-POINTS EST UNE RÈGLE DE TYPOGRAPHIE, PAS UN `lang === "fr"`.
// Le français met une espace fine insécable avant « : », l'anglais et le néerlandais n'en
// mettent pas. Ça s'écrivait `lang === "fr" ? " :" : ":"` dans le comparateur — donc une
// règle du français appliquée au néerlandais par défaut, ce qui tombe juste ici et tombera
// faux à la langue suivante (l'espagnol, le portugais). Même famille que la virgule décimale
// et le motif de date : une propriété de la langue, déclarée une fois.
export const ESPACE_INSECABLE_AVANT_DEUX_POINTS: Record<LangueDeclaree, boolean> = {
  fr: true,
  en: false,
  nl: false,
  de: false,
  es: false,
};

/** « : » précédé de l'espace fine quand la langue l'exige. */
export function deuxPoints(lang: LangueDeclaree): string {
  return ESPACE_INSECABLE_AVANT_DEUX_POINTS[lang] ? "\u202f:" : ":";
}

// 🔴 LE MOTIF DE DATE, DÉCLARÉ COMME LA VIRGULE (2026-11-06). Il s'écrivait
// `lang === "fr" ? "d/m/y" : "y-m-d"` : le néerlandais recevait donc la forme ISO
// anglo-saxonne, alors qu'il écrit 06-11-2026. Même famille que le séparateur décimal —
// une propriété de la langue, pas un cas particulier du français.
// L'allemand écrit 01.12.2026 : un QUATRIÈME motif, et c'est exactement ce que la table
// devait permettre — une ligne, pas un ternaire de plus.
export const MOTIF_DATE: Record<LangueDeclaree, "j/m/a" | "a-m-j" | "j-m-a" | "j.m.a"> = {
  fr: "j/m/a",
  en: "a-m-j",
  nl: "j-m-a",
  de: "j.m.a",
  // L'espagnol écrit 01/01/2027, comme le français : même motif, pas un cinquième.
  es: "j/m/a",
};

/** Une date ISO (`2026-11-06`) écrite dans la forme de la langue. */
export function dateCourte(lang: LangueDeclaree, iso: string | null): string {
  if (!iso) return "";
  const [a, m, j] = iso.split("-");
  switch (MOTIF_DATE[lang]) {
    case "j/m/a": return `${j}/${m}/${a}`;
    case "j-m-a": return `${j}-${m}-${a}`;
    case "j.m.a": return `${j}.${m}.${a}`;
    default: return `${a}-${m}-${j}`;
  }
}

/**
 * Les GUILLEMETS de la langue, ouvrant et fermant (relecture native DE, C9, 2026-12-03).
 * Les questions-types de la checklist étaient servies « … » sur toutes les éditions : un
 * lecteur allemand lit „…“, un anglais “…”. Le français garde exactement ce qu'il servait
 * (espace ordinaire à l'intérieur, comme le gabarit l'écrivait).
 */
export const GUILLEMETS: Record<LangueDeclaree, readonly [string, string]> = {
  fr: ["« ", " »"],
  en: ["\u201c", "\u201d"],
  nl: ["\u201c", "\u201d"],
  de: ["\u201e", "\u201c"],
  // L'espagnol compose « … » sans espace intérieure (RAE), contrairement au français.
  es: ["\u00ab", "\u00bb"],
};

/**
 * Le TIRET d'incise ou de liste, espaces comprises (relecture native DE, C10/C11, 2026-12-03).
 * Les gabarits communs écrivaient « — » (cadratin) pour toutes les langues ; l'allemand
 * écrit le demi-cadratin espacé « – » (DIN 5008). FR, EN et NL gardent le cadratin servi.
 */
export const TIRET: Record<LangueDeclaree, string> = {
  fr: " \u2014 ",
  en: " \u2014 ",
  nl: " \u2014 ",
  de: " \u2013 ",
  es: " \u2014 ",
};

export function entreGuillemets(lang: LangueDeclaree, texte: string): string {
  const [o, f] = GUILLEMETS[lang];
  return `${o}${texte}${f}`;
}

export function nombreDecimal(lang: LangueDeclaree, s: number | string): string {
  return String(s).replace(".", SEPARATEUR_DECIMAL[lang]);
}

export type FormePluriel = "un" | "autres";

export const REGLE_PLURIEL: Record<LangueDeclaree, (n: number) => FormePluriel> = {
  fr: (n) => (Math.abs(n) < 2 ? "un" : "autres"),
  en: (n) => (Math.abs(n) === 1 ? "un" : "autres"),
  nl: (n) => (Math.abs(n) === 1 ? "un" : "autres"),
  de: (n) => (Math.abs(n) === 1 ? "un" : "autres"),
  es: (n) => (Math.abs(n) === 1 ? "un" : "autres"),
};

/**
 * La forme à servir pour `n`, choisie par la règle de la langue.
 *
 * La table écrit `{ un: "…{n} site…", autres: "…{n} sites…" }` — DEUX phrases entières, pas
 * un radical et une terminaison : une langue a le droit de tourner sa phrase autrement au
 * singulier, et « 1 site » n'est pas partout « {n} site ». Le trou `{n}` reste dans les deux
 * formes, et c'est l'appelant qui le remplit avec SON format de nombre (l'espace fine
 * insécable du français n'est pas celle du néerlandais).
 */
export function pluriel(
  lang: LangueDeclaree,
  n: number,
  formes: Record<FormePluriel, string>,
): string {
  return formes[REGLE_PLURIEL[lang](n)];
}

/**
 * La copie d'un composant pour `lang`, avec repli DÉCLARÉ sur l'anglais.
 *
 * 🔴 Huit composants portent encore leur copie EN DUR, par langue, dans le composant —
 * ~301 chaînes hors des tables gardées. Tant qu'elles y sont, `T[lang]` rend `undefined`
 * pour toute langue nouvelle, et la page ne s'affiche pas mal : **elle ne se construit
 * pas**. L'accueil néerlandais est tombé exactement là (`Cannot read properties of
 * undefined (reading 'eyebrow')`), et aucun garde de parité ne pouvait le voir : ils
 * lisent `content/`, pas les composants.
 *
 * Ce repli n'est pas la réparation — la réparation est de sortir ces chaînes dans un
 * module de `TABLES_MODULES`, où la parité se vérifie. Il évite qu'un bloc manquant
 * EMPÊCHE la page d'exister, et le bandeau de préviz dit lesquels sont encore en anglais.
 */
export function copie<T>(table: Record<string, T>, lang: string): T {
  const bloc = table[lang];
  // 🔴 BLOC PRÉSENT MAIS INCOMPLET (2026-12-03). Le comparateur néerlandais avait 50 clés
  // sur 61 : `t.projets` rendait `undefined`, et la page servait « Wat er is geworden van
  // deze 5 undefined » — sans erreur. Un bloc absent se replie (ci-dessus) ; un bloc PRÉSENT
  // doit être complet, et le build s'arrête sinon, au lieu de servir le trou.
  if (bloc && typeof bloc === "object" && table.fr && typeof table.fr === "object") {
    const manque = Object.keys(table.fr as object).filter((k) => !(k in (bloc as object)));
    if (manque.length) throw new Error(`copie(${lang}) : ${manque.length} clé(s) absente(s) du bloc ${lang} — ${manque.join(", ")}`);
  }
  return bloc ?? table.en;
}

/**
 * La valeur d'un champ de DONNÉE pour `lang`, avec repli DÉCLARÉ : langue → anglais → français.
 *
 * 🔴 POURQUOI CETTE FONCTION EXISTE, ET POURQUOI L'ORDRE N'EST PAS UN DÉTAIL. Cinq composants
 * portaient chacun leur propre version de ce repli, et tous les cinq terminaient sur le
 * FRANÇAIS : `obj?.[lang] ?? obj?.fr ?? ""`. Avec deux langues, cette seconde branche n'est
 * JAMAIS prise — `lang` vaut `fr` ou `en`, et les deux clés existent. C'était donc du code
 * mort depuis le premier jour, qui s'exécute pour la première fois le jour où une troisième
 * langue arrive. Et ce jour-là il sert du **français** à un lecteur néerlandais : sans erreur,
 * sans blanc, sans que rien ne crie [[absence-ressemble-a-zero]].
 *
 * L'anglais d'abord, donc, parce que c'est la traduction fidèle de référence et la langue que
 * ce lecteur a le plus de chances de lire. Le français n'est PAS une langue de secours
 * universelle : c'est la langue d'un des pays du corpus. Il reste en dernier ressort pour les
 * enregistrements anciens qui ne portent que `fr`, pas comme un choix éditorial.
 *
 * Ce repli vaut aussi pour ce qui n'est pas de la prose : l'URL d'une **carte de contexte
 * annotée** est un champ par langue comme un autre, et une fiche néerlandaise montrant une
 * photo satellite annotée en français est le même défaut, en image.
 *
 * ⚠️ Il ne répare QUE le repli qui mente. Deux autres familles cassent sur une langue neuve et
 * ne se réparent pas par une chaîne : le repli qui EFFACE (`?? ""`, un libellé ICPE qui devient
 * muet) et l'absence de tout repli (`undefined` rendu, ou la page qui ne se construit pas).
 * Celles-là réclament la colonne de la langue, pas un ordre de secours.
 */
export function donnee<T>(objet: Record<string, T> | null | undefined, lang: string): T | "" {
  if (!objet) return "";
  return objet[lang] ?? objet.en ?? objet.fr ?? "";
}
