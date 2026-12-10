// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// /api/acces/admin — PAGE ADMIN des inscrits (lot 4, Franck 2026-12-10 : « on peut pas
// bloquer des agrégats »). Chaque compte, ses fiches du mois et du jour, ses refus de quota du
// jour ; 🚩 au-delà de ALERTE_JOUR (15 par défaut) ; bouton Bloquer / Débloquer.
// `?u=<id>` : les fiches ouvertes par ce compte (13 mois au plus).
//
// Réservée aux sessions dont l'adresse est dans GARDE_ADMINS ; pour tout autre : 404 (la page
// n'existe pas). Jamais en cache, jamais indexée. Français seulement (lecteur : Franck).
import { escapeHtml as e } from "../../_shared/util.ts";
import {
  JOUR, accesActif, estAdmin, introuvable, origineSure, sessionDe,
} from "../../_shared/acces.ts";
import { alerteJour, bloquer, debloquer, maxSheet, moisDe, type EnvQuota } from "../../_shared/quota.ts";

type Ctx = { request: Request; env: EnvQuota };

const date = (ms: number | null) =>
  ms ? new Date(ms).toISOString().slice(0, 16).replace("T", " ") : "—";

function html(corps: string, status = 200): Response {
  const doc = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Inscrits — admin ScoreMyDataCenter</title>
<style>body{font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:24px;color:#16233a}
table{border-collapse:collapse;width:100%;margin:12px 0 28px}th,td{border-bottom:1px solid #e4e8ee;padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f6f8fb;font-weight:650}td.n{text-align:right;font-variant-numeric:tabular-nums}tr.alerte{background:#fff1f0}
tr.bloque{color:#8a97a8}button{font:inherit;padding:2px 8px;cursor:pointer}h1{font-size:1.4rem}h2{font-size:1.1rem;margin-top:24px}
.muted{color:#8a97a8}</style></head><body>${corps}</body></html>`;
  return new Response(doc, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
      "referrer-policy": "same-origin",
    },
  });
}

const bouton = (action: string, email: string, libelle: string) =>
  `<form method="post" style="margin:0"><input type="hidden" name="action" value="${action}">` +
  `<input type="hidden" name="email" value="${e(email)}"><button>${libelle}</button></form>`;

export const onRequestGet = async ({ request, env }: Ctx) => {
  if (!accesActif(env) || !(await estAdmin(request, env))) return introuvable();
  const maintenant = Date.now();
  const depuis = maintenant - JOUR;
  const mois = moisDe(maintenant);
  const max = maxSheet(env);
  const alerte = alerteJour(env);
  const u = new URL(request.url).searchParams.get("u");

  if (u && /^\d+$/.test(u)) {
    const compte = await env.DB.prepare(`SELECT email FROM users WHERE id = ?1`).bind(Number(u)).first<{ email: string }>();
    if (!compte) return html(`<p>Compte inconnu. <a href="/api/acces/admin">Retour</a></p>`, 404);
    const { results } = await env.DB.prepare(
      `SELECT mois, site_id, premier_at, dernier_at, vues FROM consultations WHERE user_id = ?1
        ORDER BY premier_at DESC LIMIT 1000`,
    ).bind(Number(u)).all<{ mois: string; site_id: string; premier_at: number; dernier_at: number; vues: number }>();
    const refus = await env.DB.prepare(
      `SELECT site_id, at FROM quota_refus WHERE user_id = ?1 ORDER BY at DESC LIMIT 200`,
    ).bind(Number(u)).all<{ site_id: string; at: number }>();
    const lignes = (results || []).map((r) =>
      `<tr><td>${e(r.mois)}</td><td><a href="/dc/${encodeURIComponent(r.site_id)}/tech/">${e(r.site_id)}</a></td>` +
      `<td>${date(r.premier_at)}</td><td>${date(r.dernier_at)}</td><td class="n">${r.vues}</td></tr>`).join("");
    const lignesRefus = (refus.results || []).map((r) =>
      `<tr><td>${e(r.site_id)}</td><td>${date(r.at)}</td></tr>`).join("");
    return html(`<p><a href="/api/acces/admin">← Tous les inscrits</a></p><h1>${e(compte.email)}</h1>
<h2>Fiches ouvertes (13 mois au plus)</h2><table><tr><th>Mois</th><th>Site</th><th>1re ouverture</th><th>Dernière</th><th>Vues</th></tr>${lignes || `<tr><td colspan="5" class="muted">Aucune.</td></tr>`}</table>
<h2>Refus de quota (48 h)</h2><table><tr><th>Site</th><th>Quand (UTC)</th></tr>${lignesRefus || `<tr><td colspan="2" class="muted">Aucun.</td></tr>`}</table>`);
  }

  const { results } = await env.DB.prepare(
    `SELECT u.id, u.email, u.created_at, u.last_seen,
       (SELECT COUNT(*) FROM consultations c WHERE c.user_id = u.id AND c.mois = ?1) AS n_mois,
       (SELECT COUNT(*) FROM consultations c WHERE c.user_id = u.id AND c.premier_at > ?2) AS n_jour,
       (SELECT COUNT(*) FROM quota_refus r WHERE r.user_id = u.id AND r.at > ?2) AS refus_jour,
       (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ?3) AS sessions,
       (SELECT COUNT(*) FROM demandes_pro d WHERE d.user_id = u.id) AS pro,
       (SELECT 1 FROM comptes_bloques b WHERE b.email = u.email) AS bloque
     FROM users u
     ORDER BY (n_jour + refus_jour) DESC, u.last_seen DESC LIMIT 1000`,
  ).bind(mois, depuis, maintenant).all<{
    id: number; email: string; created_at: number; last_seen: number; n_mois: number; n_jour: number;
    refus_jour: number; sessions: number; pro: number; bloque: number | null;
  }>();
  const rows = results || [];
  const lignes = rows.map((r) => {
    const drapeau = r.n_jour >= alerte || r.refus_jour >= alerte;
    return `<tr class="${r.bloque ? "bloque" : drapeau ? "alerte" : ""}"><td>${drapeau ? "🚩 " : ""}<a href="?u=${r.id}">${e(r.email)}</a></td>` +
      `<td>${date(r.created_at)}</td><td>${date(r.last_seen)}</td><td class="n">${r.n_mois} / ${max}</td>` +
      `<td class="n">${r.n_jour}</td><td class="n">${r.refus_jour}</td><td class="n">${r.sessions}</td><td class="n">${r.pro}</td>` +
      `<td>${r.bloque ? bouton("debloquer", r.email, "Débloquer") : bouton("bloquer", r.email, "Bloquer")}</td></tr>`;
  }).join("");
  const bloques = await env.DB.prepare(`SELECT email, at, raison FROM comptes_bloques ORDER BY at DESC`)
    .all<{ email: string; at: number; raison: string }>();
  const lignesBloques = (bloques.results || []).map((b) =>
    `<tr><td>${e(b.email)}</td><td>${date(b.at)}</td><td>${e(b.raison)}</td><td>${bouton("debloquer", b.email, "Débloquer")}</td></tr>`).join("");
  const pro = await env.DB.prepare(`SELECT email, site_id, at FROM demandes_pro ORDER BY at DESC LIMIT 100`)
    .all<{ email: string; site_id: string; at: number }>();
  const lignesPro = (pro.results || []).map((p) =>
    `<tr><td>${e(p.email)}</td><td>${e(p.site_id)}</td><td>${date(p.at)}</td></tr>`).join("");
  return html(`<h1>Inscrits (${rows.length})</h1>
<p class="muted">Quota : ${max} fiches distinctes par mois (MAX_SHEET). 🚩 = ${alerte} fiches nouvelles ou ${alerte} refus en 24 h (ALERTE_JOUR). Heures UTC.</p>
<table><tr><th>Adresse</th><th>Inscrit</th><th>Vu</th><th>Mois</th><th>24 h</th><th>Refus 24 h</th><th>Sessions</th><th>Pro</th><th></th></tr>${lignes || `<tr><td colspan="9" class="muted">Aucun inscrit.</td></tr>`}</table>
<h2>Demandes « Offre Pro » (${(pro.results || []).length})</h2><table><tr><th>Adresse</th><th>Site</th><th>Quand</th></tr>${lignesPro || `<tr><td colspan="3" class="muted">Aucune.</td></tr>`}</table>
<h2>Adresses bloquées</h2><table><tr><th>Adresse</th><th>Depuis</th><th>Raison</th><th></th></tr>${lignesBloques || `<tr><td colspan="4" class="muted">Aucune.</td></tr>`}</table>`);
};

export const onRequestPost = async ({ request, env }: Ctx) => {
  if (!accesActif(env) || !(await estAdmin(request, env))) return introuvable();
  if (!origineSure(request)) return html("<p>Origine refusée.</p>", 403);
  const f = await request.formData();
  const action = String(f.get("action") || "");
  const email = String(f.get("email") || "").trim().toLowerCase();
  if (!email || email.length > 254) return html("<p>Adresse manquante.</p>", 400);
  const moi = await sessionDe(request, env);
  if (action === "bloquer") {
    // Garde-fou : un admin ne se bloque pas lui-même.
    if (moi && moi.email.toLowerCase() === email) return html("<p>Impossible de bloquer votre propre adresse.</p>", 400);
    await bloquer(env, email, "page admin");
  } else if (action === "debloquer") {
    await debloquer(env, email);
  } else {
    return html("<p>Action inconnue.</p>", 400);
  }
  return new Response(null, { status: 303, headers: { location: "/api/acces/admin", "cache-control": "no-store" } });
};
