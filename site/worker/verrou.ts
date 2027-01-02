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
//
// LOT 4 (Franck 2026-12-10) — QUOTA : une session ouvre au plus MAX_SHEET fiches DISTINCTES
// par mois civil (functions/_shared/quota.ts). Sous le quota : valeurs + pastille
// verte/orange/rouge « n / max », décompte exact au survol. Au-delà : page verrouillée,
// l'encadré devient « quota atteint » + « Offre Pro → ». Admins (GARDE_ADMINS) non comptés.
// Une requête de préchargement (Sec-Purpose: prefetch) n'est jamais comptée : verrouillée.

import type { LangueDeclaree } from "../src/content/langues.ts";
import { OFFRE_PRO, VERROU } from "../src/content/verrou.ts";
import { accesActif, sessionDe, type Session } from "../functions/_shared/acces.ts";
import {
  MAX_SHEET_DEFAUT, compterFiche, couleur, maxSheet, siteDeFiche, type Decompte, type EnvQuota,
} from "../functions/_shared/quota.ts";

/** /dc/x/tech/, /fr/dc/x/tech/, /nl/dc/x/tech/, /de/dc/x/tech/, /es/dc/x/tech/ — la fiche technique
 * (lot 2 : le portrait a pris /dc/x/). `es` reconnu dès la préparation (2027-01-02) : tant que
 * l'édition n'est pas ouverte, aucune page /es/ n'existe et l'adresse reste un 404. */
export const FICHE = /^\/(?:(fr|nl|de|es)\/)?dc\/[^/]+\/tech\/$/;

export type EnvVerrou = EnvQuota & { ASSETS: Fetcher; VERROU: KVNamespace };
export type Valeurs = Record<string, string>;

export function langueDeFiche(pathname: string): LangueDeclaree | null {
  const m = pathname.match(FICHE);
  if (!m) return null;
  return ((m[1] as LangueDeclaree | undefined) ?? "en") as LangueDeclaree;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// `es` : reconnue par `FICHE` depuis le 2027-01-02 (routes /es/ bâties derrière le portillon).
const LOCALE: Record<LangueDeclaree, string> = { fr: "fr-FR", en: "en-GB", nl: "nl-NL", de: "de-DE", es: "es-ES" };

/** « 1er janvier », « 1 January », « 1 januari », « 1. Januar ». */
export function dateRemise(d: Date, lang: LangueDeclaree): string {
  const s = new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", timeZone: "UTC" }).format(d);
  return lang === "fr" ? s.replace(/^1 /, "1er ") : s;
}

const remplir = (t: string, d: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (_, k) => (k in d ? String(d[k]) : `{${k}}`));

/** La pastille « n / max » (null = admin, non compté). */
export function pastille(lang: LangueDeclaree, q: Decompte | null): string {
  const v = VERROU[lang];
  if (!q) return `<span class="verrou-quota quota-admin">${esc(v.quotaAdmin)}</span>`;
  const bulle = remplir(v.quotaBulle, { n: q.n, max: q.max, date: dateRemise(q.remise, lang) });
  return `<span class="verrou-quota quota-${couleur(q.n, q.max)}" tabindex="0" title="${esc(bulle)}" aria-label="${esc(v.quotaAria)} : ${esc(bulle)}">${q.n} / ${q.max}</span>`;
}

export function ligneConnecte(lang: LangueDeclaree, q: Decompte | null = null, compte = false): string {
  const v = VERROU[lang];
  return `<p class="verrou-connecte" id="acces">✓ ${esc(v.connecte)}${compte ? pastille(lang, q) : ""}<button type="button" data-verrou-deconnexion>${esc(v.deconnexion)}</button></p>`;
}

/** Le mois en cours, décliné pour la phrase : « de décembre », « d'avril », « December ». */
export function moisCourant(maintenant: number, lang: LangueDeclaree): string {
  const m = new Intl.DateTimeFormat(LOCALE[lang], { month: "long", timeZone: "UTC" }).format(new Date(maintenant));
  if (lang === "fr") return /^[aeiouyàâéèêîïôûh]/i.test(m) ? `d'${m}` : `de ${m}`;
  return m;
}

const CONTACT = "contact@scoremydatacenter.org";

/** Quota atteint : remplace l'encadré sur une fiche NOUVELLE (valeurs non réinsérées).
 * Texte retenu par Franck 2026-12-10 : fiches du mois, portrait ouvert à tous, retour le 1er,
 * offre Pro (fiches/mois, prix), au-delà contact. */
export function encadreQuota(
  lang: LangueDeclaree, q: Decompte, siteId: string, pathname: string, maintenant = Date.now(),
): string {
  const v = VERROU[lang];
  const date = dateRemise(q.remise, lang);
  // Le portrait est la fiche technique sans « tech/ » (lot 2 : /fr/dc/x/ ↔ /fr/dc/x/tech/),
  // dérivé de l'adresse demandée plutôt que d'une seconde table de routes.
  const portrait = `<a href="${esc(pathname.replace(/tech\/$/, ""))}">${esc(v.quotaPortrait)}</a>`;
  const contact = `<a href="mailto:${CONTACT}?subject=${encodeURIComponent("ScoreMyDataCenter Pro")}">${esc(v.quotaContact)}</a>`;
  // Les gabarits sont échappés AVANT d'y poser les deux liens (seul HTML admis).
  const corps = remplir(esc(v.quotaCorps), { date: esc(date), portrait });
  const offre = remplir(esc(v.quotaOffre), { pro: OFFRE_PRO.fiches, prix: esc(OFFRE_PRO.prix[lang]), contact });
  return `<div class="verrou-encadre verrou-encadre-quota" id="acces">
<p class="verrou-encadre-titre">${pastille(lang, q)} ${esc(remplir(v.quotaTitre, { max: q.max, mois: moisCourant(maintenant, lang) }))}</p>
<p class="verrou-encadre-corps">${corps}</p>
<p class="verrou-encadre-corps">${offre}</p>
<button type="button" class="verrou-pro" data-verrou-pro data-site="${esc(siteId)}" data-merci="${esc(v.proMerci)}" data-erreur="${esc(v.proErreur)}">${esc(v.quotaPro)}</button>
<p class="verrou-msg" role="status" aria-live="polite" hidden></p>
<p class="verrou-connecte"><button type="button" data-verrou-deconnexion>${esc(v.deconnexion)}</button></p>
</div>`;
}

/** En-têtes d'une page qui dépend de la session : jamais en cache. */
function prive(r: Response, session: Session | null): Response {
  const h = new Headers(r.headers);
  h.set("cache-control", "private, no-store");
  h.delete("etag");
  h.delete("last-modified");
  h.append("vary", "Cookie");
  if (session) h.append("set-cookie", session.cookie);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

/** Page verrouillée, réécrite seulement si le quota en vigueur diffère du défaut construit. */
function verrouillee(page: Response, env: EnvVerrou): Response {
  const max = maxSheet(env);
  const h = new Headers(page.headers);
  h.append("vary", "Cookie");
  const r = new Response(page.body, { status: page.status, statusText: page.statusText, headers: h });
  if (max === MAX_SHEET_DEFAUT) return r;
  return new HTMLRewriter().on("[data-quota-max]", { element: (e) => e.setInnerContent(String(max)) }).transform(r);
}

/** Quota atteint : la page reste verrouillée, l'encadré devient l'écran « quota atteint ». */
function quotaAtteint(
  page: Response, lang: LangueDeclaree, q: Decompte, siteId: string, pathname: string, session: Session,
): Response {
  const r = new HTMLRewriter()
    .on("[data-verrou-encadre]", { element: (e) => e.replace(encadreQuota(lang, q, siteId, pathname), { html: true }) })
    .transform(page);
  return prive(r, session);
}

/** Réinsère les valeurs dans la page verrouillée. `session` null = interrupteur éteint.
 * `compte` : vrai pour un inscrit (pastille), `q` null = admin non compté. */
export function ouvrir(
  page: Response, valeurs: Valeurs, lang: LangueDeclaree, session: Session | null,
  q: Decompte | null = null, compte = false,
): Response {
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
        if (session) e.replace(ligneConnecte(lang, q, compte), { html: true });
        else e.remove();
      },
    });
  // Une page ouverte n'est jamais gardée : ni par un cache partagé, ni par le navigateur
  // (sinon la version d'un inscrit resterait affichée après déconnexion).
  return prive(rw.transform(page), session);
}

const estAdminSession = (s: Session, env: EnvQuota) =>
  (env.GARDE_ADMINS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean)
    .includes(s.email.toLowerCase());

const prechargement = (r: Request) =>
  /prefetch|prerender/i.test(`${r.headers.get("sec-purpose") || ""} ${r.headers.get("purpose") || ""}`);

/** Sert une fiche technique, ouverte ou verrouillée. null = pas une fiche (route suivante). */
export async function servirFiche(request: Request, env: EnvVerrou, url: URL): Promise<Response | null> {
  if (request.method !== "GET") return null;
  const lang = langueDeFiche(url.pathname);
  if (!lang) return null;

  const actif = accesActif(env);
  let session: Session | null = null;
  if (actif && !prechargement(request)) {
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

  if (!aOuvrir) return verrouillee(page, env);

  // Quota (lot 4) : compté AVANT de lire les valeurs ; une panne de comptage verrouille.
  let q: Decompte | null = null;
  const compte = !!session && !estAdminSession(session, env);
  if (session && compte) {
    const siteId = siteDeFiche(url.pathname);
    if (!siteId) return verrouillee(page, env);
    try {
      q = await compterFiche(env, session.userId, siteId);
    } catch {
      return verrouillee(page, env);
    }
    if (!q.ouvert) return quotaAtteint(page, lang, q, siteId, url.pathname, session);
  }

  let valeurs: Valeurs | null = null;
  try {
    valeurs = await env.VERROU.get<Valeurs>(`v1:${url.pathname}`, "json");
  } catch {
    valeurs = null;
  }
  if (!valeurs) return page; // fail-closed : la page verrouillée
  return ouvrir(page, valeurs, lang, session, q, !!session);
}
