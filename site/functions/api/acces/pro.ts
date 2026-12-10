// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// POST /api/acces/pro  {site}  — « Offre Pro → » (écran quota atteint, lot 4). En attendant
// l'offre, chaque clic est une DEMANDE MESURÉE : compte, site, instant. Au plus une par
// compte et par jour (les clics répétés ne gonflent pas le chiffre). Lue sur la page admin.
import { JOUR, type EnvAcces, accesActif, introuvable, json, origineSure, sessionDe } from "../../_shared/acces.ts";

export const onRequestPost = async ({ request, env }: { request: Request; env: EnvAcces }) => {
  if (!accesActif(env)) return introuvable();
  if (!origineSure(request)) return json({ ok: false, error: "origin" }, 403);
  const s = await sessionDe(request, env);
  if (!s) return json({ ok: false, error: "session" }, 401);
  let site = "";
  try {
    const b = (await request.json()) as { site?: unknown };
    site = typeof b.site === "string" ? b.site.slice(0, 120) : "";
  } catch { /* site vide */ }
  const maintenant = Date.now();
  const recente = await env.DB.prepare(`SELECT 1 AS x FROM demandes_pro WHERE user_id = ?1 AND at > ?2`)
    .bind(s.userId, maintenant - JOUR).first<{ x: number }>();
  if (!recente) {
    await env.DB.prepare(`INSERT INTO demandes_pro (user_id, email, site_id, at) VALUES (?1, ?2, ?3, ?4)`)
      .bind(s.userId, s.email, site, maintenant).run();
  }
  return json({ ok: true }, 200, s.cookie);
};
