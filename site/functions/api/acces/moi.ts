// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// GET /api/acces/moi → {connecte: true|false}. Rien d'autre : pas d'adresse, pas d'identifiant.
import { type EnvAcces, accesActif, introuvable, json, sessionDe } from "../../_shared/acces.ts";

export const onRequestGet = async ({ request, env }: { request: Request; env: EnvAcces }) => {
  if (!accesActif(env)) return introuvable();
  const s = await sessionDe(request, env);
  return s ? json({ connecte: true }, 200, s.cookie) : json({ connecte: false });
};
