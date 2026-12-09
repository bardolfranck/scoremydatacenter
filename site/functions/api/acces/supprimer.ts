// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// POST /api/acces/supprimer — supprime le compte, TOUTES ses sessions (tous appareils) et les
// liens encore en attente pour son adresse ; efface le cookie.
import {
  type EnvAcces, accesActif, effaceCookie, introuvable, json, origineSure, sessionDe,
} from "../../_shared/acces.ts";

export const onRequestPost = async ({ request, env }: { request: Request; env: EnvAcces }) => {
  if (!accesActif(env)) return introuvable();
  if (!origineSure(request)) return json({ ok: false, error: "origin" }, 403);
  const s = await sessionDe(request, env);
  if (!s) return json({ ok: false, error: "session" }, 401, effaceCookie());
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM login_tokens WHERE email = (SELECT email FROM users WHERE id = ?1)`).bind(s.userId),
    env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?1`).bind(s.userId),
    env.DB.prepare(`DELETE FROM users WHERE id = ?1`).bind(s.userId),
  ]);
  return json({ ok: true }, 200, effaceCookie());
};
