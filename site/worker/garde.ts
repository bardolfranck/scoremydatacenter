// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// GARDE ANTI-ASPIRATION (décision Franck 2026-11-22). Mesuré ce jour-là : la seule limite
// était celle de la zone Cloudflare, environ 5 pages par 10 s, blocage de 10 s. Une IP
// patiente aspirait les 3 516 fiches en 2 h. Franck : « rends ça prohibitif en temps », sans
// gêner un lecteur ; l'usage en volume est un usage PRO, par l'API payante.
//
// Règle, PAR IP — v2 (Franck, 2026-12-09 : « les mêmes règles partout ») :
//  - on compte des SITES DISTINCTS, pas des pages : la fiche, le portrait, toute autre
//    sous-page (/tech/, la fiche technique), le détail carte (/api/carte/site, /api/veille/site) et
//    TOUTES les langues d'un même identifiant font UNE unité ; revoir un site déjà compté
//    dans les 24 h ne coûte rien ;
//  - 15 sites distincts par heure, 30 par jour ;
//  - v1 ne reconnaissait que fr/ et nl/ : /de/dc/x/ et /de/dc/x/portraet/ passaient sous le
//    mur (mesuré par agent-API le 2026-12-09). Toute langue à deux lettres est comptée ;
//  - au dépassement, blocage qui DOUBLE à chaque récidive : 30 min, 1 h, 2 h, 4 h… plafond
//    7 jours ; 7 jours sans récidive remettent le compteur à zéro (une IP partagée n'est pas
//    punie à vie).
//
// Ce fichier est PUR (aucune API Cloudflare) : il se teste avec `node --test`.

export const SITES_PAR_HEURE = 15;
export const SITES_PAR_JOUR = 30;

export const MINUTE = 60_000;
export const HEURE = 60 * MINUTE;
export const JOUR = 24 * HEURE;
export const BLOCAGE_INITIAL = 30 * MINUTE;
export const BLOCAGE_MAX = 7 * JOUR;
export const AMNISTIE = 7 * JOUR;

export type Etat = {
  vus: Record<string, number>; // site distinct → horodatage de sa 1re visite (24 dernières heures)
  recidives: number;
  derniereRecidive: number;
  bloqueJusqua: number;
};

export const ETAT_VIDE: Etat = { vus: {}, recidives: 0, derniereRecidive: 0, bloqueJusqua: 0 };

export type Verdict = { ok: true; etat: Etat } | { ok: false; etat: Etat; reessayerDans: number };

/** La durée du blocage pour la n-ième récidive (n ≥ 1) : 30 min × 2^(n-1), plafonnée. */
export function dureeBlocage(n: number): number {
  return Math.min(BLOCAGE_INITIAL * 2 ** Math.max(0, n - 1), BLOCAGE_MAX);
}

/** Décide pour UNE requête sur le site `site`. Rend le nouvel état à enregistrer.
 *  (Un état v1, qui portait `hits`, repart à zéro : seuls les blocages en cours survivent.) */
export function decider(etat: Etat, site: string, maintenant: number): Verdict {
  const e: Etat = {
    vus: Object.fromEntries(Object.entries(etat.vus || {}).filter(([, t]) => maintenant - t < JOUR)),
    recidives: etat.recidives || 0,
    derniereRecidive: etat.derniereRecidive || 0,
    bloqueJusqua: etat.bloqueJusqua || 0,
  };
  if (e.bloqueJusqua > maintenant) {
    return { ok: false, etat: e, reessayerDans: e.bloqueJusqua - maintenant };
  }
  if (e.recidives && maintenant - e.derniereRecidive > AMNISTIE) e.recidives = 0;
  if (site in e.vus) return { ok: true, etat: e }; // déjà compté : gratuit
  const jour = Object.values(e.vus);
  const heure = jour.filter((t) => maintenant - t < HEURE).length;
  if (heure >= SITES_PAR_HEURE || jour.length >= SITES_PAR_JOUR) {
    e.recidives += 1;
    e.derniereRecidive = maintenant;
    const d = dureeBlocage(e.recidives);
    e.bloqueJusqua = maintenant + d;
    return { ok: false, etat: e, reessayerDans: d };
  }
  e.vus[site] = maintenant;
  return { ok: true, etat: e };
}

/** Résout un rang de carte (`?t=N`) en identifiant de site, ou null s'il n'existe pas. */
export type Resolveur = (liste: "carte" | "veille", t: string) => string | null;

const PAGE_SITE = /^\/(?:[a-z]{2}\/)?dc\/([^/]+)\/(?:[a-z]+\/)?$/;

/** Le site que consulte cette requête (GET seulement), ou null si elle n'est pas comptée.
 *  Page, sous-page, carte, veille et langues d'un même site rendent la MÊME clé. Un rang de
 *  carte qui ne mène à rien n'est pas compté : il ne livre rien (404). */
export function siteDe(method: string, url: URL, resoudre: Resolveur): string | null {
  if (method !== "GET") return null;
  const p = url.pathname.toLowerCase();
  const m = PAGE_SITE.exec(p);
  if (m) return decodeURIComponent(m[1]);
  const api = /^\/api\/(carte|veille)\/site\/?$/.exec(p);
  if (!api) return null;
  const q = url.searchParams;
  if (api[1] === "carte" && q.get("id")) return q.get("id")!.toLowerCase();
  const t = q.get("t");
  if (t === null) return null;
  const id = resoudre(api[1] as "carte" | "veille", t);
  return id ? id.toLowerCase() : null;
}

// Moteurs de recherche exemptés — le référencement en dépend. On ne croit PAS l'agent
// utilisateur seul (n'importe qui écrit « Googlebot ») : il faut soit la catégorie de robot
// vérifié de Cloudflare, soit l'agent ET le réseau (ASN) du moteur.
const MOTEURS: Array<{ ua: RegExp; asn: number[] }> = [
  { ua: /Googlebot|Google-InspectionTool|GoogleOther/i, asn: [15169, 396982] },
  { ua: /bingbot|BingPreview|msnbot/i, asn: [8075] },
];

export function moteurVerifie(ua: string, cf: { verifiedBotCategory?: string; asn?: number } | undefined): boolean {
  const cat = cf?.verifiedBotCategory || "";
  if (/search engine/i.test(cat)) return true;
  return MOTEURS.some((m) => m.ua.test(ua) && m.asn.includes(Number(cf?.asn)));
}

type LangueMur = "fr" | "en" | "nl" | "de";
const MESSAGES: Record<LangueMur, { titre: string; corps: string; apres: (min: number) => string }> = {
  fr: {
    titre: "Limite de consultation atteinte",
    corps: "Vous avez consulté beaucoup de fiches en peu de temps. Pour un usage en volume (analyse de portefeuille, intégration), ScoreMyDataCenter propose un accès professionnel par API.",
    apres: (n) => `Réessayez dans ${n} min.`,
  },
  en: {
    titre: "Browsing limit reached",
    corps: "You have viewed many site pages in a short time. For volume use (portfolio analysis, integration), ScoreMyDataCenter offers professional API access.",
    apres: (n) => `Try again in ${n} min.`,
  },
  nl: {
    titre: "Raadpleeglimiet bereikt",
    corps: "U hebt in korte tijd veel sitepagina's bekeken. Voor gebruik op grote schaal (portefeuilleanalyse, integratie) biedt ScoreMyDataCenter professionele API-toegang.",
    apres: (n) => `Probeer het over ${n} min opnieuw.`,
  },
  de: {
    titre: "Abrufgrenze erreicht",
    corps: "Sie haben in kurzer Zeit viele Standortseiten aufgerufen. Für eine Nutzung in größerem Umfang (Portfolioanalyse, Integration) bietet ScoreMyDataCenter einen professionellen API-Zugang.",
    apres: (n) => `Versuchen Sie es in ${n} Min. erneut.`,
  },
};

export function pageLimite(pathname: string, reessayerDans: number): Response {
  const prefixe = /^\/([a-z]{2})\//.exec(pathname)?.[1] ?? "";
  const lang: LangueMur = prefixe in MESSAGES ? (prefixe as LangueMur) : "en";
  const m = MESSAGES[lang];
  const apres = m.apres(Math.ceil(reessayerDans / MINUTE));
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${m.titre} — ScoreMyDataCenter</title><style>body{font-family:system-ui,sans-serif;max-width:560px;margin:12vh auto;padding:0 16px;color:#1b2430;line-height:1.5}a{color:#1d5fa8}</style></head><body><h1>${m.titre}</h1><p>${m.corps}</p><p><a href="mailto:contact@scoremydatacenter.org">contact@scoremydatacenter.org</a></p><p>${apres}</p></body></html>`;
  return new Response(html, {
    status: 429,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "retry-after": String(Math.ceil(reessayerDans / 1000)),
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
