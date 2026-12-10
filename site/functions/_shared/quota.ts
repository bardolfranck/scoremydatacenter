// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// QUOTA DE FICHES TECHNIQUES — lot 4 (décisions Franck 2026-12-10).
//
//  - N fiches techniques DISTINCTES par compte et par MOIS CIVIL (UTC). N = MAX_SHEET, réglage
//    du Worker (variable Cloudflare, modifiable sans redéployer) ; absent ou illisible → 10.
//  - Rouvrir une fiche déjà ouverte dans le mois ne compte pas.
//  - Il voit la N-ième ; la N+1-ième reste verrouillée (blocage dès l'allumage, aucune
//    exemption — sauf les admins de GARDE_ADMINS, qui ne sont pas comptés).
//  - Couleur : vert sous 60 % du quota, orange jusqu'au plafond, rouge au plafond
//    (à 15 : vert 1-8, orange 9-14, rouge 15 ; à 10 : vert 1-5, orange 6-9, rouge 10).
//  - Historique : 13 mois au plus, purgé au fil des écritures ; supprimé avec le compte.
//  - Anti-aspiration : chaque refus est noté (compte, instant) ; la page admin montre, PAR
//    COMPTE, fiches du jour et refus du jour, et permet de bloquer l'adresse.
import { JOUR, type EnvAcces } from "./acces.ts";
import { MAX_SHEET_DEFAUT } from "../../src/content/verrou.ts";
export { MAX_SHEET_DEFAUT };

export const ALERTE_JOUR_DEFAUT = 15;
export const CONSERVATION = 396 * JOUR; // 13 mois
export type Couleur = "vert" | "orange" | "rouge";

export type EnvQuota = EnvAcces & { MAX_SHEET?: string; ALERTE_JOUR?: string };

const entier = (v: string | undefined, defaut: number) => {
  const n = Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : defaut;
};
export const maxSheet = (env: { MAX_SHEET?: string }) => entier(env.MAX_SHEET, MAX_SHEET_DEFAUT);
export const alerteJour = (env: { ALERTE_JOUR?: string }) => entier(env.ALERTE_JOUR, ALERTE_JOUR_DEFAUT);

/** « AAAA-MM » en UTC. */
export function moisDe(ms: number): string {
  return new Date(ms).toISOString().slice(0, 7);
}

/** Premier jour du mois suivant, minuit UTC (remise à zéro du compteur). */
export function remiseAZero(ms: number): Date {
  const d = new Date(ms);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
}

export function couleur(n: number, max: number): Couleur {
  if (n >= max) return "rouge";
  return n < 0.6 * max ? "vert" : "orange";
}

export type Decompte = {
  /** Fiches distinctes ouvertes ce mois-ci, celle-ci comprise si elle est servie. */
  n: number;
  max: number;
  /** Vrai : la fiche est servie ouverte. Faux : quota atteint, page verrouillée. */
  ouvert: boolean;
  /** Vrai : fiche déjà ouverte ce mois-ci (n'a rien coûté). */
  dejaVue: boolean;
  remise: Date;
};

/** Compte l'ouverture d'une fiche par un inscrit. Lève en cas de panne D1 : l'appelant sert
 * alors la page verrouillée (fail-closed). */
export async function compterFiche(
  env: EnvQuota,
  userId: number,
  siteId: string,
  maintenant: number = Date.now(),
): Promise<Decompte> {
  const max = maxSheet(env);
  const mois = moisDe(maintenant);
  const remise = remiseAZero(maintenant);

  const deja = await env.DB.prepare(
    `UPDATE consultations SET dernier_at = ?4, vues = vues + 1
      WHERE user_id = ?1 AND mois = ?2 AND site_id = ?3 RETURNING site_id`,
  ).bind(userId, mois, siteId, maintenant).first<{ site_id: string }>();
  const compte = async () =>
    (await env.DB.prepare(`SELECT COUNT(*) AS n FROM consultations WHERE user_id = ?1 AND mois = ?2`)
      .bind(userId, mois).first<{ n: number }>())?.n ?? 0;

  if (deja) return { n: await compte(), max, ouvert: true, dejaVue: true, remise };

  const n = await compte();
  if (n >= max) {
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM quota_refus WHERE at < ?1`).bind(maintenant - 2 * JOUR),
      env.DB.prepare(`INSERT INTO quota_refus (user_id, site_id, at) VALUES (?1, ?2, ?3)`)
        .bind(userId, siteId, maintenant),
    ]);
    return { n, max, ouvert: false, dejaVue: false, remise };
  }
  await env.DB.batch([
    // Conservation 13 mois : la purge se fait au fil des écritures, sans tâche planifiée.
    env.DB.prepare(`DELETE FROM consultations WHERE dernier_at < ?1`).bind(maintenant - CONSERVATION),
    env.DB.prepare(
      `INSERT OR IGNORE INTO consultations (user_id, mois, site_id, premier_at, dernier_at)
       VALUES (?1, ?2, ?3, ?4, ?4)`,
    ).bind(userId, mois, siteId, maintenant),
  ]);
  return { n: n + 1, max, ouvert: true, dejaVue: false, remise };
}

/** Vrai si l'adresse est bloquée (aspiration). Une panne de la base vaut « bloquée » pour
 * l'ouverture d'une session (fail-closed), jamais pour la lecture d'une page publique. */
export async function estBloque(env: EnvAcces, email: string): Promise<boolean> {
  const r = await env.DB.prepare(`SELECT 1 AS x FROM comptes_bloques WHERE email = ?1`)
    .bind(email.toLowerCase()).first<{ x: number }>();
  return !!r;
}

/** Bloque une adresse : plus de lien, plus de connexion ; toutes ses sessions sont fermées. */
export async function bloquer(env: EnvAcces, email: string, raison: string, maintenant = Date.now()) {
  const e = email.toLowerCase();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO comptes_bloques (email, at, raison) VALUES (?1, ?2, ?3)
       ON CONFLICT(email) DO UPDATE SET at = ?2, raison = ?3`,
    ).bind(e, maintenant, raison.slice(0, 200)),
    env.DB.prepare(`DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE lower(email) = ?1)`).bind(e),
    env.DB.prepare(`DELETE FROM login_tokens WHERE lower(email) = ?1`).bind(e),
  ]);
}

export async function debloquer(env: EnvAcces, email: string) {
  await env.DB.prepare(`DELETE FROM comptes_bloques WHERE email = ?1`).bind(email.toLowerCase()).run();
}

/** Identifiant du site d'une fiche technique (`/fr/dc/<id>/tech/` → `<id>`), ou null. */
export function siteDeFiche(pathname: string): string | null {
  const m = pathname.match(/^\/(?:[a-z]{2}\/)?dc\/([^/]+)\/tech\/$/);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}
