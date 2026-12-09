// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// POST /api/acces/deconnexion — révoque la session de CET appareil et efface le cookie.
import {
  type EnvAcces, accesActif, effaceCookie, hachageSession, introuvable, json, origineSure,
} from "../../_shared/acces.ts";

export const onRequestPost = async ({ request, env }: { request: Request; env: EnvAcces }) => {
  if (!accesActif(env)) return introuvable();
  if (!origineSure(request)) return json({ ok: false, error: "origin" }, 403);
  const h = await hachageSession(request);
  if (h) await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?1`).bind(h).run();
  return json({ ok: true }, 200, effaceCookie());
};
