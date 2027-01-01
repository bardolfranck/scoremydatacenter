// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// Single source of truth for the site navigation — pages must not hand-roll
// their own copy (four pages diverging silently is how menus rot).
//
// The header groups the sections (Franck 2026-07-22): 11 flat entries were too
// many to sit in one row. Four heads follow the visitor's path — Explore (show
// me the data) → Understand (can I trust it?) → Library (go deeper) → the
// Observatory (who are you?). A node with `children` renders as a dropdown;
// a bare link (Bibliothèque) stays flat. Order the children by importance.
import { cheminDePage } from "./routes";

export interface NavLink {
  href: string;
  label: string;
}
export interface NavGroup {
  label: string;
  children: NavLink[];
}
export type NavNode = NavLink | NavGroup;

export function isGroup(n: NavNode): n is NavGroup {
  return (n as NavGroup).children !== undefined;
}

export const FR_NAV: NavNode[] = [
  { label: "Explorer", children: [
    { href: "/fr/carte/", label: "Carte" },
    { href: "/fr/classement/", label: "Classement" },
    // Le portrait est un OUTIL D'EXPLORATION, pas de la pédagogie : la page explique les
    // deux lectures d'un site et finit par envoyer chercher le sien. Sous « Comprendre »
    // elle aurait expliqué une page ; sous « Explorer » elle en ouvre 6 566.
    { href: "/fr/portrait-du-site/", label: "Portrait du site" },
    { href: "/fr/indices/", label: "Indices pays" },
    { href: "/fr/chiffres/", label: "Les chiffres" },
  ]},
  { label: "Comprendre", children: [
    // Pages de CONCEPT (une page = un concept), placées avant la pédagogie longue : elles
    // définissent les mots que le reste du site emploie.
    { href: "/fr/acceptabilite-data-center/", label: "L'acceptabilité" },
    { href: "/fr/notation-data-center/", label: "La notation" },
    { href: "/fr/nuisances-data-center/", label: "Les nuisances" },
    { href: "/fr/comprendre/", label: "Comprendre les data centers" },
    { href: "/fr/normes/", label: "Les normes · où on se situe" },
    { href: "/fr/methodologie/", label: "Méthode" },
    { href: "/fr/la-note-pas-a-pas/", label: "La note, pas à pas" },
    { href: "/fr/sources/", label: "Sources & licences" },
    { href: "/fr/glossaire/", label: "Glossaire" },
    { href: "/fr/#faq", label: "FAQ" },
  ]},
  // « Comparer » RETIRÉ DU MENU (Franck 2026-10-02) — la page, le moteur, les artefacts par
  // pays et la projection restent en place et continuent d'être construits à chaque build :
  // /fr/comparer et /compare répondent toujours. Seule l'entrée de menu disparaît. Pour la
  // remettre, décommenter la ligne ci-dessous (et son équivalent anglais) ; rien d'autre.
  // ⭐ REMIS AU MENU LE 2026-10-16, le jour où le comparateur est revenu en production sur
  // puissance × typologie. Il avait été retiré le 2026-10-02 parce qu'il comparait des
  // territoires ; il compare désormais des objets de même taille et de même métier.
  // ⚠️ Sans cette ligne la page répondait mais n'était atteignable que par son URL — une
  // page en production que personne ne peut trouver est une page qui n'existe pas.
  // ⚠️ LE `?v=2` CONTOURNE UNE REDIRECTION MORTE QUI SURVIT DANS LES NAVIGATEURS.
  // Entre le 2026-10-05 et le 2026-10-15, pendant que le comparateur était hors production,
  // le site a servi `/fr/comparer/ → /fr/carte/ 301`. Un 301 est une redirection PERMANENTE :
  // le navigateur la mémorise et la rejoue sans jamais redemander au serveur. Retirer la
  // règle n'efface donc rien chez ceux qui l'ont déjà reçue — tout visiteur venu dans cette
  // fenêtre de dix jours atterrit encore sur la carte en cliquant « Comparer ». Côté serveur
  // la page répond 200 : il n'y a rien à corriger là, et rien qui permette d'annuler un 301.
  // Le cache est indexé sur l'URL COMPLÈTE : une requête différente suffit à l'esquiver, sans
  // changer la page ni son adresse canonique. À retirer quand ces caches auront expiré.
  { href: "/fr/comparer/?v=2", label: "Comparer" },
  { href: "/fr/actu/", label: "Actu" },
  // « Publications » (Franck 2026-12-17) : DEUX entrées fixes, deux pages-listes. Une enquête
  // ou un rapport de plus s'ajoute à sa page, jamais au menu — quatre langues à rouvrir à
  // chaque parution, c'est comme ça qu'un menu se désynchronise. Les rapports gardent
  // l'adresse /fr/bibliotheque/ : liens déjà partagés et référencement.
  { label: "Publications", children: [
    { href: "/fr/enquetes/", label: "Enquêtes" },
    { href: "/fr/bibliotheque/", label: "Rapports" },
  ]},
  { label: "L'observatoire", children: [
    { href: "/fr/qui-sommes-nous/", label: "Qui sommes-nous ?" },
    { href: "/fr/#open", label: "Modèle ouvert" },
    { href: "/fr/developpeurs/", label: "API développeurs" },
    { href: "/fr/#contact", label: "Contact" },
  ]},
];

// Same action → same destination as FR (i18n §13): Map and Ranking are real EN
// pages, not homepage anchors or FR fallbacks.
export const EN_NAV: NavNode[] = [
  { label: "Explore", children: [
    { href: "/map/", label: "Map" },
    { href: "/ranking/", label: "Ranking" },
    { href: "/site-portrait/", label: "Site portrait" },
    { href: "/indices/", label: "Country index" },
    { href: "/figures/", label: "Figures" },
  ]},
  { label: "Understand", children: [
    { href: "/acceptability-of-data-centers/", label: "Acceptability" },
    { href: "/data-center-rating/", label: "Rating" },
    { href: "/data-center-nuisances/", label: "Nuisances" },
    { href: "/understand/", label: "Understanding data centers" },
    { href: "/standards/", label: "The standards · where we sit" },
    { href: "/methodology/", label: "Method" },
    { href: "/the-grade-step-by-step/", label: "A grade, step by step" },
    { href: "/sources/", label: "Sources & licenses" },
    { href: "/glossary/", label: "Glossary" },
    { href: "/#faq", label: "FAQ" },
  ]},
  // Remise au menu le 2026-10-16 avec le retour du comparateur en production — voir FR.
  { href: "/compare/", label: "Compare" },
  { href: "/news/", label: "News" },
  // Same two fixed entries as FR. The investigations are written in French for now: the
  // English list page says so on each card rather than pretending to a translation.
  { label: "Publications", children: [
    { href: "/investigations/", label: "Investigations" },
    { href: "/intelligence/", label: "Reports" },
  ]},
  { label: "Observatory", children: [
    { href: "/who-we-are/", label: "Who we are" },
    { href: "/#open", label: "Open model" },
    { href: "/developers/", label: "Developer API" },
    { href: "/#contact", label: "Contact" },
  ]},
];

// Le menu néerlandais. Les MOTS viennent de rapports-SMDC (c'est de la prose, et le mot
// commande l'URL : « geluid » dans le lien parce que c'est le mot cherché) ; la STRUCTURE et
// les routes sont au harnais. Les adresses `/nl/…` ne répondent pas encore : aucune page
// néerlandaise n'est servie tant que `nl` est en préparation. Ce menu existe pour la préviz
// et pour que le câblage des routes ait sa cible écrite.
//
// 🔴 LES RAPPORTS N'Y SONT PAS. La bibliothèque est hors du périmètre de traduction signé,
// et je n'ai pas de slug néerlandais pour eux : en inventer serait écrire des adresses que
// personne n'a décidées. Le groupe ne garde donc que son entrée générale, et ils manquent
// SCIEMMENT — un trou déclaré vaut mieux qu'une route fabriquée. (Ils étaient quatre ; le
// rapport Pays-Bas est retiré depuis le 2026-10-07 et n'est plus annoncé dans aucun menu —
// un chiffre écrit dans un commentaire se périme, cf. `config/reportStatus.ts`.)
// 🔴 SIX ENTRÉES ONT ÉTÉ RETIRÉES D'ICI LE 2026-11-06 : carte, chiffres clés, note pas à
// pas, actu, qui sommes-nous, développeurs. La CARTE est revenue le même jour, traduite. Elles annonçaient des pages qui N'EXISTENT PAS
// en néerlandais — 404, en haut de chaque page de l'édition, ~650 fois chacune dans le site
// servi. Trouvé par Franck en cliquant.
//
// Pourquoi retirer plutôt que renvoyer vers l'anglais : une entrée de menu en néerlandais
// qui ouvre une page anglaise ne dit pas qu'elle change de langue. Le sélecteur de langue,
// lui, le dit. ⚠️ C'est une décision éditoriale réversible : le jour où ces pages sont
// écrites en néerlandais, les entrées reviennent — avec leur colonne dans `FAMILLES`.
export const NL_NAV: NavNode[] = [
  { label: "Verkennen", children: [
    { href: "/nl/kaart/", label: "Kaart" },
    { href: "/nl/ranglijst/", label: "Ranglijst" },
    { href: "/nl/portret-van-de-site/", label: "Portret van de site" },
    { href: "/nl/indices/", label: "Landenindex" },
  ]},
  { label: "Begrijpen", children: [
    { href: "/nl/acceptatie-datacenter/", label: "Maatschappelijke acceptatie" },
    { href: "/nl/beoordeling-datacenter/", label: "De beoordeling" },
    { href: "/nl/hinder-datacenter/", label: "Geluid en hinder" },
    { href: "/nl/datacenters-begrijpen/", label: "Datacenters begrijpen" },
    { href: "/nl/normen/", label: "De normen · waar wij staan" },
    { href: "/nl/methodologie/", label: "Methode" },
    { href: "/nl/bronnen/", label: "Bronnen & licenties" },
    { href: "/nl/glossarium/", label: "Glossarium" },
    { href: "/nl/#faq", label: "FAQ" },
  ]},
  { href: "/nl/vergelijken/", label: "Vergelijken" },
  { label: "Rapporten", children: [
    { href: "/nl/bibliotheek/", label: "Alle rapporten" },
  ]},
  { label: "Het observatorium", children: [
    { href: "/nl/over-ons/", label: "Over ons" },
    { href: "/nl/#open", label: "Open model" },
    { href: "/nl/#contact", label: "Contact" },
  ]},
];

// Le menu ALLEMAND — EN PRÉPARATION (2026-12-01). Les MOTS viennent de l'agent natif
// (livraison `_held-de-site-2026-12-01`, clé `nav` de l'accueil) ; la STRUCTURE est celle du
// menu néerlandais, entrée pour entrée. Aucune page ne le sert tant que `de` est en
// préparation.
// 🔴 En attendant les routes /de/, chaque entrée mène à la page ANGLAISE de la même famille
// (`cheminDePage("de", …)` retombe sur `EDITION_DE_REPLI`). C'est l'inverse du choix fait
// pour le néerlandais servi, qui RETIRE une entrée sans page plutôt que d'ouvrir l'anglais :
// à trancher le jour de la mise en ligne, entrée par entrée, quand les pages /de/ existeront.
export const DE_NAV: NavNode[] = [
  { label: "Entdecken", children: [
    { href: `${cheminDePage("de", "carte")}`, label: "Karte" },
    { href: `${cheminDePage("de", "classement")}`, label: "Rangliste" },
    { href: `${cheminDePage("de", "portrait-explainer")}`, label: "Standortporträt" },
    { href: `${cheminDePage("de", "indices")}`, label: "Länderindizes" },
  ]},
  { label: "Verstehen", children: [
    { href: `${cheminDePage("de", "acceptabilite")}`, label: "Gesellschaftliche Akzeptanz" },
    { href: `${cheminDePage("de", "notation")}`, label: "Die Bewertung" },
    { href: `${cheminDePage("de", "nuisances")}`, label: "Lärm und Belästigungen" },
    { href: `${cheminDePage("de", "comprendre")}`, label: "Rechenzentren verstehen" },
    { href: `${cheminDePage("de", "normes")}`, label: "Die Normen · wo wir stehen" },
    { href: `${cheminDePage("de", "methodologie")}`, label: "Methodik" },
    { href: `${cheminDePage("de", "sources")}`, label: "Quellen & Lizenzen" },
    { href: `${cheminDePage("de", "glossaire")}`, label: "Glossar" },
    { href: `${cheminDePage("de", "accueil")}#faq`, label: "FAQ" },
  ]},
  { href: `${cheminDePage("de", "comparer")}?v=2`, label: "Vergleichen" },
  { label: "Berichte", children: [
    { href: `${cheminDePage("de", "bibliotheque")}`, label: "Alle Berichte" },
  ]},
  { label: "Die Beobachtungsstelle", children: [
    { href: `${cheminDePage("de", "qui-sommes-nous")}`, label: "Wer wir sind" },
    { href: `${cheminDePage("de", "accueil")}#open`, label: "Offenes Modell" },
    { href: `${cheminDePage("de", "accueil")}#contact`, label: "Kontakt" },
  ]},
];

// Le menu ESPAGNOL — EN PRÉPARATION (2027-01-01). Les MOTS viennent de l'agent natif (livraison
// `echange-es`, clé `nav` de l'accueil) ; la STRUCTURE est celle du menu allemand, entrée pour
// entrée. Aucune page ne le sert tant que `es` est en préparation, et chaque entrée mène à la
// page ANGLAISE de la même famille (`cheminDePage("es", …)` retombe sur `EDITION_DE_REPLI`) —
// les slugs /es/ proposés par le rédacteur attendent le lot des routes.
export const ES_NAV: NavNode[] = [
  { label: "Explorar", children: [
    { href: `${cheminDePage("es", "carte")}`, label: "Mapa" },
    { href: `${cheminDePage("es", "classement")}`, label: "Clasificación" },
    { href: `${cheminDePage("es", "portrait-explainer")}`, label: "Retrato del emplazamiento" },
    { href: `${cheminDePage("es", "indices")}`, label: "Índices por país" },
  ]},
  { label: "Entender", children: [
    { href: `${cheminDePage("es", "acceptabilite")}`, label: "La aceptación social" },
    { href: `${cheminDePage("es", "notation")}`, label: "La calificación" },
    { href: `${cheminDePage("es", "nuisances")}`, label: "Las molestias" },
    { href: `${cheminDePage("es", "comprendre")}`, label: "Entender los centros de datos" },
    { href: `${cheminDePage("es", "normes")}`, label: "Las normas · dónde nos situamos" },
    { href: `${cheminDePage("es", "methodologie")}`, label: "Metodología" },
    { href: `${cheminDePage("es", "sources")}`, label: "Fuentes y licencias" },
    { href: `${cheminDePage("es", "glossaire")}`, label: "Glosario" },
    { href: `${cheminDePage("es", "accueil")}#faq`, label: "FAQ" },
  ]},
  { href: `${cheminDePage("es", "comparer")}?v=2`, label: "Comparar" },
  { label: "Informes", children: [
    { href: `${cheminDePage("es", "bibliotheque")}`, label: "Todos los informes" },
  ]},
  { label: "El observatorio", children: [
    { href: `${cheminDePage("es", "qui-sommes-nous")}`, label: "Quiénes somos" },
    { href: `${cheminDePage("es", "accueil")}#open`, label: "Modelo abierto" },
    { href: `${cheminDePage("es", "accueil")}#contact`, label: "Contacto" },
  ]},
];
