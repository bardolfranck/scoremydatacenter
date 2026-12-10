// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// FICHE TECHNIQUE SOUS INSCRIPTION — lot 3 (Franck 2026-12-09).
//
// La fiche servie par les fichiers statiques est DÉJÀ verrouillée : ses <smdc-v> sont vides
// (scripts/verrou_extraire.py) et le 🔒 voisin s'affiche. Ce module, pour une fiche :
//  - ACCES_ACTIF éteint → réinsère les valeurs pour TOUS (le site reste celui d'avant) et
//    retire l'encadré (ses routes répondent 404) ;
//  - ACCES_ACTIF allumé + session valide → réinsère les valeurs, remplace l'encadré par la
//    ligne « connecté », fait glisser le cookie ;
//  - ACCES_ACTIF allumé, sans session → la page telle quelle : 🔒 + encadré.
// 🔴 Fail-closed : valeurs absentes de KV, KV ou D1 en panne → la page verrouillée. Jamais
// l'inverse : aucun chemin d'erreur n'ajoute une valeur.

import type { LangueDeclaree } from "../src/content/langues.ts";
import { VERROU } from "../src/content/verrou.ts";
import { accesActif, sessionDe, type EnvAcces, type Session } from "../functions/_shared/acces.ts";

/** /dc/x/tech/, /fr/dc/x/tech/, /nl/dc/x/tech/, /de/dc/x/tech/ — la fiche technique (lot 2 :
 * le portrait a pris /dc/x/). */
export const FICHE = /^\/(?:(fr|nl|de)\/)?dc\/[^/]+\/tech\/$/;

export type EnvVerrou = EnvAcces & { ASSETS: Fetcher; VERROU: KVNamespace };
export type Valeurs = Record<string, string>;

export function langueDeFiche(pathname: string): LangueDeclaree | null {
  const m = pathname.match(FICHE);
  if (!m) return null;
  return ((m[1] as LangueDeclaree | undefined) ?? "en") as LangueDeclaree;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function ligneConnecte(lang: LangueDeclaree): string {
  const v = VERROU[lang];
  return `<p class="verrou-connecte" id="acces">✓ ${esc(v.connecte)}<button type="button" data-verrou-deconnexion>${esc(v.deconnexion)}</button></p>`;
}

/** Réinsère les valeurs dans la page verrouillée. `session` null = interrupteur éteint. */
export function ouvrir(page: Response, valeurs: Valeurs, lang: LangueDeclaree, session: Session | null): Response {
  const rw = new HTMLRewriter()
    .on("smdc-v[k]", {
      element(e) {
        const v = valeurs[e.getAttribute("k") || ""];
        if (typeof v === "string") e.setInnerContent(v, { html: true });
      },
    })
    .on("[data-verrou-appel]", { element: (e) => e.remove() })
    .on("[data-verrou-encadre]", {
      element(e) {
        if (session) e.replace(ligneConnecte(lang), { html: true });
        else e.remove();
      },
    });
  const r = rw.transform(page);
  const h = new Headers(r.headers);
  // Une page ouverte n'est jamais gardée : ni par un cache partagé, ni par le navigateur
  // (sinon la version d'un inscrit resterait affichée après déconnexion).
  h.set("cache-control", "private, no-store");
  h.delete("etag");
  h.delete("last-modified");
  h.append("vary", "Cookie");
  if (session) h.append("set-cookie", session.cookie);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

/** Sert une fiche technique, ouverte ou verrouillée. null = pas une fiche (route suivante). */
export async function servirFiche(request: Request, env: EnvVerrou, url: URL): Promise<Response | null> {
  if (request.method !== "GET") return null;
  const lang = langueDeFiche(url.pathname);
  if (!lang) return null;

  const actif = accesActif(env);
  let session: Session | null = null;
  if (actif) {
    try {
      session = await sessionDe(request, env);
    } catch {
      session = null; // D1 en panne : page verrouillée
    }
  }
  const aOuvrir = !actif || !!session;

  // Une page à ouvrir est demandée SANS en-têtes conditionnels : un 304 ferait réafficher au
  // navigateur la version verrouillée qu'il a en cache.
  // 🔴 `redirect: "manual"` : une Request neuve SUIT les redirections par défaut. L'ancienne
  // adresse d'une fiche fusionnée (`/dc/vieux/*` → `/dc/neuf/:splat`, _redirects) servait
  // alors la page de la survivante en 200 SOUS L'ANCIENNE ADRESSE, verrouillée (ses valeurs
  // sont rangées sous la nouvelle) — au lieu du 301. Trouvé au test local du lot 2.
  let req = request;
  if (aOuvrir) {
    const h = new Headers(request.headers);
    h.delete("if-none-match");
    h.delete("if-modified-since");
    req = new Request(request.url, { method: "GET", headers: h, redirect: "manual" });
  }
  const page = await env.ASSETS.fetch(req);
  const type = page.headers.get("content-type") || "";
  if (page.status !== 200 || !type.includes("text/html")) return page;

  if (!aOuvrir) {
    const h = new Headers(page.headers);
    h.append("vary", "Cookie");
    return new Response(page.body, { status: page.status, statusText: page.statusText, headers: h });
  }

  let valeurs: Valeurs | null = null;
  try {
    valeurs = await env.VERROU.get<Valeurs>(`v1:${url.pathname}`, "json");
  } catch {
    valeurs = null;
  }
  if (!valeurs) return page; // fail-closed : la page verrouillée
  return ouvrir(page, valeurs, lang, session);
}
