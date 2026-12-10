// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// POST /api/acces/demande  {email, lang, retour}  — envoie un lien de connexion.
// 🔴 PAS D'ÉNUMÉRATION : la réponse est la même que l'adresse ait un compte ou non (le
// compte ne naît qu'à l'ouverture du lien). Anti-abus : 5/h par IP, 3/h par adresse.
import { isValidEmailFormat, normalizeEmail } from "../../_shared/util.ts";
import {
  DUREE_LIEN, JOUR, RACINE, type EnvAcces, accesActif, demandeAutorisee, envoieLien, introuvable,
  json, langueDe, nouveauJeton, origineSure, retourSur, sha256,
} from "../../_shared/acces.ts";
import { estBloque, maxSheet, type EnvQuota } from "../../_shared/quota.ts";

export const onRequestPost = async ({ request, env }: { request: Request; env: EnvAcces & EnvQuota }) => {
  if (!accesActif(env)) return introuvable();
  if (!origineSure(request)) return json({ ok: false, error: "origin" }, 403);

  let body: { email?: unknown; lang?: unknown; retour?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const email = normalizeEmail(body.email);
  if (!isValidEmailFormat(email)) return json({ ok: false, error: "email" }, 400);
  const lang = langueDe(body.lang);
  const origin = new URL(request.url).origin;
  const retour = retourSur(body.retour, origin) ?? RACINE[lang];

  const maintenant = Date.now();
  const ip = request.headers.get("cf-connecting-ip") || "";
  try {
    if (!(await demandeAutorisee(env, ip, email, maintenant))) {
      return json({ ok: false, error: "trop" }, 429);
    }
    // Adresse bloquée (aspiration, lot 4) : même réponse qu'une autre, aucun lien envoyé.
    if (await estBloque(env, email)) return json({ ok: true });
    const jeton = nouveauJeton();
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM login_tokens WHERE created_at < ?1`).bind(maintenant - JOUR),
      env.DB.prepare(
        `INSERT INTO login_tokens (token_hash, email, lang, retour, created_at, expires_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
      ).bind(await sha256(jeton), email, lang, retour, maintenant, maintenant + DUREE_LIEN),
    ]);
    await envoieLien(env, email, lang, `${origin}/api/acces/lien?t=${jeton}&l=${lang}`, maxSheet(env));
  } catch {
    // Rien n'est journalisé : ni adresse, ni jeton.
    return json({ ok: false, error: "envoi" }, 502);
  }
  return json({ ok: true });
};
