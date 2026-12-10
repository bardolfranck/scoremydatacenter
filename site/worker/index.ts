// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// Routeur Worker : rejoue ce que faisait Cloudflare Pages Functions, SANS toucher aux
// handlers de functions/. Les deux hébergements coexistent jusqu'à la bascule : un seul
// jeu de handlers, deux façons de les servir.
//
// CE QUE PAGES FAISAIT (mesuré sur `wrangler pages dev`, pas deviné) :
//  - correspondance sur le chemin, insensible à la casse et à UNE barre finale
//    (/api/carte/site, /api/carte/site/ et /API/carte/site servent le handler) ;
//  - correspondance sur la MÉTHODE exacte : HEAD ne tombe pas dans onRequestGet ;
//  - tout ce qui ne correspond à aucune route (chemin inconnu, méthode sans handler) est
//    renvoyé au serveur de fichiers statiques via next() — d'où le 404.html pour
//    GET /api/nope et le 405 vide d'un POST sur une route GET.
// Ici ce `next()` est env.ASSETS.fetch(request).
//
// 🔴 LA REDIRECTION DE BARRE FINALE RESTE PERMANENTE. Pages répond 308 à /fr/dc/x (→ /fr/dc/x/),
// la couche de fichiers d'un Worker répond 307, sans réglage possible. Une 307 dit aux
// moteurs « provisoire, gardez l'ancienne adresse ». wrangler.worker.jsonc fait donc passer
// par ici les adresses sans barre ni extension, et `fichiers()` relaie leur 307 en 308.
// Nos propres redirections (`_redirects`) sont toutes en 301 : toute 307 venue des fichiers
// est une redirection de forme d'adresse.

import * as classement from "../functions/api/classement";
import * as carteRecherche from "../functions/api/carte/recherche";
import * as carteSite from "../functions/api/carte/site";
import * as carteVoisins from "../functions/api/carte/voisins";
import * as veilleSite from "../functions/api/veille/site";
import * as reportConfirm from "../functions/api/report/confirm";
import * as reportDownload from "../functions/api/report/download";
import * as reportSubscribe from "../functions/api/report/subscribe";
import * as reportUnsubscribe from "../functions/api/report/unsubscribe";
import * as accesDemande from "../functions/api/acces/demande";
import * as accesLien from "../functions/api/acces/lien";
import * as accesMoi from "../functions/api/acces/moi";
import * as accesDeconnexion from "../functions/api/acces/deconnexion";
import * as accesSupprimer from "../functions/api/acces/supprimer";
import * as accesPro from "../functions/api/acces/pro";
import * as accesAdmin from "../functions/api/acces/admin";
import { estAdmin } from "../functions/_shared/acces";
import { siteDe, moteurVerifie, pageLimite } from "./garde";
import { siteParRang, veilleParRang } from "../functions/_shared/carte";
import { servirFiche } from "./verrou";
export { GardeIp } from "./garde-do";

type Env = {
  ASSETS: Fetcher;
  DB: D1Database;
  REPORTS_BUCKET: R2Bucket;
  RESEND_API_KEY: string;
  GARDE_IP: DurableObjectNamespace<import("./garde-do").GardeIp>;
  // IP exemptées du garde (nos postes), séparées par des virgules ; variable, pas un secret.
  GARDE_IPS_LIBRES?: string;
  // Connexion par lien e-mail (lot 1) : routes /api/acces/* en 404 tant que ce n'est pas "1".
  ACCES_ACTIF?: string;
  // Sel des clés anti-abus des demandes de lien (secret facultatif).
  ACCES_SEL?: string;
  // E-mails admin exemptés de la garde quand leur session est valide (décision Franck
  // 2026-12-09, « solution 2 » : tient sous VPN, là où une IP fixe ne tient pas).
  GARDE_ADMINS?: string;
  // Fiche technique sous inscription (lot 3) : valeurs verrouillées, clé « v1:<chemin> ».
  VERROU: KVNamespace;
  // Lot 4 (Franck 2026-12-10) : quota de fiches techniques distinctes par mois et par compte
  // (absent → 10) et seuil du 🚩 de la page admin (absent → 15). Variables, jamais en dur.
  MAX_SHEET?: string;
  ALERTE_JOUR?: string;
};

// GARDE ANTI-ASPIRATION (2026-11-22, v2 2026-12-09, voir garde.ts) : les SITES DISTINCTS
// consultés (pages de toutes langues, détail carte, veille) sont comptés par IP. Moteurs VÉRIFIÉS et nos IP exemptés. Une panne du compteur laisse PASSER
// (on ne casse jamais le site pour une erreur de comptage).
// Le rang `?t=N` de la carte se ramène à l'identifiant du site : carte + fiche = 1 unité.
const resoudre = (liste: "carte" | "veille", t: string): string | null => {
  const f = liste === "carte" ? siteParRang(t) : veilleParRang(t);
  return f ? String(f.properties.id) : null;
};

async function garde(request: Request, env: Env, url: URL): Promise<Response | null> {
  const site = siteDe(request.method, url, resoudre);
  if (!site) return null;
  const pathname = url.pathname;
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (!ip) return null;
  const libres = (env.GARDE_IPS_LIBRES || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (libres.includes(ip)) return null;
  const cf = (request as unknown as { cf?: { verifiedBotCategory?: string; asn?: number } }).cf;
  if (moteurVerifie(request.headers.get("user-agent") || "", cf)) return null;
  // Session admin (GARDE_ADMINS) : jamais murée. Sans cookie, aucune lecture D1 ; avec un
  // cookie, une lecture par page comptée. Une panne de la base vaut « pas admin ».
  if (await estAdmin(request, env)) return null;
  try {
    const v = await env.GARDE_IP.get(env.GARDE_IP.idFromName(ip)).verifier(site, Date.now());
    return v.ok ? null : pageLimite(pathname, v.reessayerDans);
  } catch {
    return null;
  }
}

// Contexte identique à celui de Pages (EventContext), pour que les handlers n'y voient rien.
type Ctx = {
  request: Request;
  functionPath: string;
  waitUntil: (p: Promise<unknown>) => void;
  passThroughOnException: () => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
  env: Env;
  params: Record<string, string | string[]>;
  data: Record<string, unknown>;
};
type Handler = (ctx: Ctx) => Response | Promise<Response>;
type Methods = { onRequestGet?: unknown; onRequestPost?: unknown };

// Table statique chemin → handlers. Les chemins sont ceux de functions/, sans barre finale.
const ROUTES: Record<string, Methods> = {
  "/api/classement": classement,
  "/api/carte/recherche": carteRecherche,
  "/api/carte/site": carteSite,
  "/api/carte/voisins": carteVoisins,
  "/api/veille/site": veilleSite,
  "/api/report/confirm": reportConfirm,
  "/api/report/download": reportDownload,
  "/api/report/subscribe": reportSubscribe,
  "/api/report/unsubscribe": reportUnsubscribe,
  "/api/acces/demande": accesDemande,
  "/api/acces/lien": accesLien,
  "/api/acces/moi": accesMoi,
  "/api/acces/deconnexion": accesDeconnexion,
  "/api/acces/supprimer": accesSupprimer,
  "/api/acces/pro": accesPro,
  "/api/acces/admin": accesAdmin,
};

const METHODES: Record<string, keyof Methods> = { GET: "onRequestGet", POST: "onRequestPost" };

async function fichiers(env: Env, request: Request): Promise<Response> {
  const r = await env.ASSETS.fetch(request);
  if (r.status !== 307) return r;
  return new Response(null, { status: 308, headers: r.headers });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const mur = await garde(request, env, url);
    if (mur) return mur;
    // Fiche technique (lot 3) : ouverte pour une session, ou pour tous tant que ACCES_ACTIF
    // est éteint ; verrouillée sinon. Voir worker/verrou.ts.
    const fiche = await servirFiche(request, env, url);
    if (fiche) return fiche;
    // Pages : casse ignorée, une barre finale tolérée, pas plus.
    const cle = pathname.toLowerCase().replace(/(?<=.)\/$/, "");
    const handler = ROUTES[cle]?.[METHODES[request.method]] as Handler | undefined;

    // Pas de route pour ce couple chemin+méthode → fichiers statiques, comme next() sous Pages.
    if (!handler) return fichiers(env, request);

    return handler({
      request,
      functionPath: cle,
      waitUntil: (p) => ctx.waitUntil(p),
      passThroughOnException: () => ctx.passThroughOnException(),
      next: (input, init) => env.ASSETS.fetch(input ?? request, init),
      env,
      params: {},
      data: {},
    });
  },
};
