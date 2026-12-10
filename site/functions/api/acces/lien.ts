// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// /api/acces/lien — le lien reçu par e-mail.
//
// 🔴 PARADE SAFE LINKS (2026-12-09) : les scanners des messageries pro ouvrent le lien avant
// l'humain. Le GET ne consomme RIEN : il vérifie le jeton en lecture et affiche « Me
// connecter ». Le POST de ce bouton (contrôle d'origine, jeton dans le corps) consomme le
// jeton, crée le compte s'il n'existe pas, ouvre une session pour CET appareil, pose le
// cookie `smdc_s` et ramène à `retour` (chemin du site seulement).
import {
  DUREE_SESSION, RACINE, type EnvAcces, accesActif, appareilDe, introuvable, langueDe, nouveauJeton,
  origineSure, pageBloquee, pageConfirmer, pageExpiree, poseCookie, retourSur, sha256,
} from "../../_shared/acces.ts";
import { estBloque } from "../../_shared/quota.ts";

type Ctx = { request: Request; env: EnvAcces };

async function expiree(env: EnvAcces, h: string | null, langLien: string | null, origin: string) {
  const connu = h
    ? await env.DB.prepare(`SELECT lang, retour FROM login_tokens WHERE token_hash = ?1`)
      .bind(h).first<{ lang: string; retour: string }>()
    : null;
  return pageExpiree(
    langueDe(connu ? connu.lang : langLien),
    connu ? retourSur(connu.retour, origin) : null,
  );
}

const jetonValable = (t: string) => !!t && t.length <= 128;

export const onRequestGet = async ({ request, env }: Ctx) => {
  if (!accesActif(env)) return introuvable();
  const url = new URL(request.url);
  const t = url.searchParams.get("t") || "";
  const l = url.searchParams.get("l");
  if (!jetonValable(t)) return expiree(env, null, l, url.origin);
  const h = await sha256(t);
  // LECTURE SEULE : rien n'est marqué ici.
  const ok = await env.DB.prepare(
    `SELECT lang FROM login_tokens WHERE token_hash = ?1 AND used_at IS NULL AND expires_at > ?2`,
  ).bind(h, Date.now()).first<{ lang: string }>();
  return ok ? pageConfirmer(langueDe(ok.lang), t) : expiree(env, h, l, url.origin);
};

export const onRequestPost = async ({ request, env }: Ctx) => {
  if (!accesActif(env)) return introuvable();
  const url = new URL(request.url);
  let t = "";
  let l: string | null = null;
  try {
    const f = await request.formData();
    t = String(f.get("t") || "");
    l = f.get("l") ? String(f.get("l")) : null;
  } catch {
    return pageExpiree(langueDe(l), null);
  }
  // Lire le formulaire avant ne consomme rien : c'est pour répondre dans la bonne langue.
  if (!origineSure(request)) return pageExpiree(langueDe(l), null);
  if (!jetonValable(t)) return expiree(env, null, l, url.origin);

  const maintenant = Date.now();
  const h = await sha256(t);
  // Marquer utilisé ET vérifier en une seule écriture : deux clics simultanés sur le même
  // lien ne peuvent pas créer deux sessions.
  const ligne = await env.DB.prepare(
    `UPDATE login_tokens SET used_at = ?2
      WHERE token_hash = ?1 AND used_at IS NULL AND expires_at > ?2
      RETURNING email, lang, retour`,
  ).bind(h, maintenant).first<{ email: string; lang: string; retour: string }>();
  if (!ligne) return expiree(env, h, l, url.origin);

  const lang = langueDe(ligne.lang);
  // Lot 4 : une adresse bloquée n'ouvre pas de session (le lien a pu partir avant le blocage).
  if (await estBloque(env, ligne.email)) return pageBloquee(lang);
  // Compte NOUVEAU → `#inscrit` sur le retour : la page envoie l'événement GA4 « sign_up »
  // (seulement si le visiteur a accepté la mesure d'audience), puis efface le fragment.
  const existant = await env.DB.prepare(`SELECT id FROM users WHERE email = ?1`)
    .bind(ligne.email).first<{ id: number }>();
  await env.DB.prepare(
    `INSERT INTO users (email, lang, created_at, last_seen) VALUES (?1, ?2, ?3, ?3)
     ON CONFLICT(email) DO UPDATE SET last_seen = ?3`,
  ).bind(ligne.email, lang, maintenant).run();
  const user = await env.DB.prepare(`SELECT id FROM users WHERE email = ?1`)
    .bind(ligne.email).first<{ id: number }>();
  if (!user) return pageExpiree(lang, null);

  const jeton = nouveauJeton();
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, user_id, created_at, last_seen, expires_at, device)
     VALUES (?1, ?2, ?3, ?3, ?4, ?5)`,
  ).bind(await sha256(jeton), user.id, maintenant, maintenant + DUREE_SESSION, appareilDe(request.headers.get("user-agent")))
    .run();

  const base = (retourSur(ligne.retour, url.origin) ?? RACINE[lang]).replace(/#.*$/, "");
  const retour = existant ? base : `${base}#inscrit`;
  return new Response(null, {
    status: 303,
    headers: { location: retour, "set-cookie": poseCookie(jeton), "cache-control": "no-store" },
  });
};
