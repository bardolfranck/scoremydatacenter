// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// CONNEXION PAR LIEN E-MAIL — lot 1 de « fiche technique sous inscription » (décision Franck,
// décembre 2026). Ce module ne fait que la CONNEXION : demander un lien, l'ouvrir, tenir une
// session glissante de 90 jours, la fermer, supprimer le compte. Servir les valeurs de la
// fiche technique est le lot 3 : il appellera `sessionDe(request, env)`.
//
// Règles tenues ici :
//  - aucun jeton en clair en base (SHA-256), aucune IP en clair (clé hachée, salée si
//    ACCES_SEL est posé) ;
//  - rien n'est journalisé : ni adresse, ni jeton ;
//  - INTERRUPTEUR : tant que ACCES_ACTIF ne vaut pas "1", toutes les routes répondent 404.
import { LANGUES_VIVANTES, RACINE, type LangueDeclaree } from "../../src/content/langues.ts";
import { TEXTES_ACCES } from "./acces-textes.ts";
import { escapeHtml } from "./util.ts";
export { RACINE };

export interface EnvAcces {
  DB: D1Database;
  RESEND_API_KEY: string;
  ACCES_ACTIF?: string;
  // Sel des clés anti-abus (variable secrète, facultative). Sans lui, la clé reste un hachage.
  ACCES_SEL?: string;
  // E-mails admin exemptés de la garde anti-aspiration, séparés par des virgules (décision
  // Franck 2026-12-09, « solution 2 »). Variable, pas en dur ; vide = personne.
  GARDE_ADMINS?: string;
}

export const MINUTE = 60_000;
export const HEURE = 60 * MINUTE;
export const JOUR = 24 * HEURE;
export const DUREE_LIEN = 15 * MINUTE;
export const DUREE_SESSION = 90 * JOUR;
// Glissement : au plus une écriture D1 par jour et par session.
export const PAS_GLISSEMENT = JOUR;
export const LIMITE_IP_HEURE = 5;
export const LIMITE_MAIL_HEURE = 3;
export const COOKIE = "smdc_s";

// ── Interrupteur ────────────────────────────────────────────────────────────────────────
export function accesActif(env: { ACCES_ACTIF?: string }): boolean {
  return env.ACCES_ACTIF === "1";
}

export function introuvable(): Response {
  return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
}

// ── Langue ─────────────────────────────────────────────────────────────────────────────
// 🔴 UNE LANGUE VIVANTE, PAS SEULEMENT DÉCLARÉE (2027-01-01, l'espagnol en préparation). Une
// langue en préparation n'a pas de pages (`RACINE` mènerait à un 404) : même quand ses textes
// de connexion sont écrits (l'espagnol, lot C), le courrier et les pages d'arrivée partent en
// anglais, comme pour toute valeur inconnue — ce que « es » recevait avant d'être déclaré.
export function langueDe(v: unknown): LangueDeclaree {
  return (LANGUES_VIVANTES as readonly string[]).includes(String(v)) ? (v as LangueDeclaree) : "en";
}

// ── Jetons et hachages ───────────────────────────────────────────────────────────────────
export function nouveauJeton(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sha256(texte: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// ── Retour : un chemin du site, jamais une autre origine ─────────────────────────────────
/** Rend un chemin relatif sûr (`/fr/dc/x/tech/`), ou null. Refuse `//hote`, `/\hote`,
 * `https://…`, `javascript:` et tout ce qui, résolu, sort de l'origine. */
export function retourSur(retour: unknown, origin: string): string | null {
  if (typeof retour !== "string" || retour.length > 512) return null;
  if (!retour.startsWith("/") || retour.startsWith("//") || retour.startsWith("/\\")) return null;
  if (/[\u0000-\u001f\\]/.test(retour)) return null;
  let u: URL;
  try {
    u = new URL(retour, origin);
  } catch {
    return null;
  }
  if (u.origin !== origin) return null;
  return u.pathname + u.search + u.hash;
}

// ── Cookie ──────────────────────────────────────────────────────────────────────────────
export function cookieDe(request: Request): string | null {
  const brut = request.headers.get("cookie") || "";
  for (const part of brut.split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    if (part.slice(0, i).trim() === COOKIE) {
      const v = part.slice(i + 1).trim();
      return v || null;
    }
  }
  return null;
}

export function poseCookie(jeton: string): string {
  return `${COOKIE}=${jeton}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${DUREE_SESSION / 1000}`;
}

export function effaceCookie(): string {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

// ── Appareil : un libellé court, jamais l'agent utilisateur entier ───────────────────────
export function appareilDe(ua: string | null): string {
  const s = ua || "";
  const nav = /Edg\//.test(s) ? "Edge"
    : /Firefox\//.test(s) ? "Firefox"
    : /OPR\//.test(s) ? "Opera"
    : /Chrome\//.test(s) ? "Chrome"
    : /Safari\//.test(s) ? "Safari"
    : "Autre";
  const os = /iPhone|iPad|iPod/.test(s) ? "iOS"
    : /Android/.test(s) ? "Android"
    : /Mac OS X|Macintosh/.test(s) ? "macOS"
    : /Windows/.test(s) ? "Windows"
    : /Linux/.test(s) ? "Linux"
    : "Autre";
  return `${nav} · ${os}`;
}

// ── Contrôle d'origine des POST ──────────────────────────────────────────────────────────
export function origineSure(request: Request): boolean {
  const o = request.headers.get("origin");
  return !!o && o === new URL(request.url).origin;
}

// ── Réponses ────────────────────────────────────────────────────────────────────────────
export function json(body: unknown, status = 200, cookie?: string): Response {
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  };
  if (cookie) headers["set-cookie"] = cookie;
  return new Response(JSON.stringify(body), { status, headers });
}

/** Une petite page d'arrivée (lien expiré, confirmation). `contenu` est déjà échappé. */
function page(lang: LangueDeclaree, titre: string, contenu: string, status: number): Response {
  const t = TEXTES_ACCES[lang];
  const doc = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${escapeHtml(titre)} — ScoreMyDataCenter</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f6f8fb;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#16233a}
@media(prefers-color-scheme:dark){body{background:#0e1626;color:#e8edf5}.card{background:#141a24!important}p{color:#a8b3c4!important}}
.card{max-width:30rem;margin:1.5rem;padding:2rem;border-radius:16px;background:#fff;text-align:center;box-shadow:0 20px 50px -28px rgba(14,22,38,.5)}
h1{font-size:1.5rem;margin:.2rem 0 .6rem}p{line-height:1.5;margin:.4rem 0;color:#4a5568}
a.btn,button.btn{display:inline-block;margin-top:1rem;padding:.6rem 1.1rem;border:0;border-radius:10px;background:#16233a;color:#fff;text-decoration:none;font:inherit;font-weight:600;cursor:pointer}
a.lien{color:inherit}</style></head><body><div class="card">
<h1>${escapeHtml(titre)}</h1>${contenu}
<p><a class="lien" href="${RACINE[lang]}">${escapeHtml(t.retourAccueil)}</a></p></div></body></html>`;
  return new Response(doc, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      // L'adresse de la page porte le jeton : elle ne part vers AUCUN autre site. Pas
      // `no-referrer` : avec lui, le navigateur envoie `Origin: null` sur le POST du bouton
      // (standard Fetch, « serialize a request origin ») et `origineSure` refuserait chaque
      // clic. `same-origin` garde l'Origin vers nous et ne donne rien aux autres.
      "referrer-policy": "same-origin",
    },
  });
}

export function pageBloquee(lang: LangueDeclaree): Response {
  const t = TEXTES_ACCES[lang];
  return page(lang, t.bloqueTitre, `<p>${escapeHtml(t.bloqueCorps)}</p>`, 403);
}

export function pageExpiree(lang: LangueDeclaree, retour: string | null): Response {
  const t = TEXTES_ACCES[lang];
  const action = retour
    ? `<p><a class="btn" href="${escapeHtml(retour)}">${escapeHtml(t.expireAction)}</a></p>`
    : "";
  return page(lang, t.expireTitre, `<p>${escapeHtml(t.expireCorps)}</p>${action}`, 410);
}

/** PARADE SAFE LINKS : les scanners de liens des messageries pro (Outlook, passerelles de
 * sécurité) ouvrent le lien AVANT l'humain. Un GET qui consommerait le jeton grillerait le
 * lien de tous ces lecteurs. Le GET n'affiche donc qu'un bouton ; le jeton n'est consommé,
 * et la session créée, qu'au POST de ce formulaire (contrôle d'origine). */
export function pageConfirmer(lang: LangueDeclaree, jeton: string): Response {
  const t = TEXTES_ACCES[lang];
  const e = escapeHtml;
  return page(lang, t.confirmTitre, `<p>${e(t.confirmCorps)}</p>
<form method="post" action="/api/acces/lien"><input type="hidden" name="t" value="${e(jeton)}">
<input type="hidden" name="l" value="${lang}"><button class="btn" type="submit">${e(t.bouton)}</button></form>`, 200);
}

// ── Anti-abus des demandes ───────────────────────────────────────────────────────────────
/** Compte la demande sous les deux clés et dit si l'une dépasse. N'écrit rien si refusé. */
export async function demandeAutorisee(env: EnvAcces, ip: string, email: string, maintenant: number): Promise<boolean> {
  const sel = env.ACCES_SEL || "";
  const cleIp = "ip:" + (await sha256(sel + "|ip|" + ip));
  const cleMail = "mail:" + (await sha256(sel + "|mail|" + email));
  const depuis = maintenant - HEURE;
  await env.DB.prepare(`DELETE FROM login_attempts WHERE at <= ?1`).bind(depuis).run();
  const n = async (cle: string) =>
    (await env.DB.prepare(`SELECT COUNT(*) AS n FROM login_attempts WHERE cle = ?1 AND at > ?2`)
      .bind(cle, depuis).first<{ n: number }>())?.n ?? 0;
  if ((await n(cleIp)) >= LIMITE_IP_HEURE || (await n(cleMail)) >= LIMITE_MAIL_HEURE) return false;
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO login_attempts (cle, at) VALUES (?1, ?2)`).bind(cleIp, maintenant),
    env.DB.prepare(`INSERT INTO login_attempts (cle, at) VALUES (?1, ?2)`).bind(cleMail, maintenant),
  ]);
  return true;
}

// ── Session ─────────────────────────────────────────────────────────────────────────────
export type Session = {
  userId: number;
  email: string;
  lang: LangueDeclaree;
  /** En-tête Set-Cookie à reposer sur la réponse (session glissante). */
  cookie: string;
};

/** La session de la requête, ou null. Fait glisser l'échéance (au plus une écriture par
 * jour). Le lot 3 l'appelle avant de servir une valeur, et pose `session.cookie`. */
export async function sessionDe(
  request: Request,
  env: EnvAcces,
  maintenant: number = Date.now(),
): Promise<Session | null> {
  const jeton = cookieDe(request);
  if (!jeton || jeton.length > 128) return null;
  const h = await sha256(jeton);
  const row = await env.DB.prepare(
    `SELECT s.user_id AS user_id, s.last_seen AS last_seen, s.expires_at AS expires_at, u.lang AS lang,
            u.email AS email
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?1`,
  ).bind(h).first<{ user_id: number; last_seen: number; expires_at: number; lang: string; email: string }>();
  if (!row || row.expires_at <= maintenant) return null;
  if (maintenant - row.last_seen >= PAS_GLISSEMENT) {
    await env.DB.batch([
      env.DB.prepare(`UPDATE sessions SET last_seen = ?2, expires_at = ?3 WHERE token_hash = ?1`)
        .bind(h, maintenant, maintenant + DUREE_SESSION),
      env.DB.prepare(`UPDATE users SET last_seen = ?2 WHERE id = ?1`).bind(row.user_id, maintenant),
    ]);
  }
  return { userId: row.user_id, email: row.email, lang: langueDe(row.lang), cookie: poseCookie(jeton) };
}

/** Vrai si la requête porte une session valide dont l'adresse est dans GARDE_ADMINS. La garde
 * anti-aspiration (worker/index.ts) l'appelle avant de compter : un admin n'est jamais muré,
 * même sous VPN (l'IP change, la session reste). Sans cookie : aucune requête D1. Une panne
 * de la base vaut « pas admin » : la garde compte normalement. */
export async function estAdmin(request: Request, env: EnvAcces): Promise<boolean> {
  const admins = (env.GARDE_ADMINS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!admins.length || !cookieDe(request)) return false;
  try {
    const s = await sessionDe(request, env);
    return !!s && admins.includes(s.email.toLowerCase());
  } catch {
    return false;
  }
}

/** Le hachage du jeton de session de la requête (pour révoquer), ou null. */
export async function hachageSession(request: Request): Promise<string | null> {
  const jeton = cookieDe(request);
  return jeton && jeton.length <= 128 ? sha256(jeton) : null;
}

// ── E-mail ──────────────────────────────────────────────────────────────────────────────
const FROM = "ScoreMyDataCenter <no-reply@send.scoremydatacenter.org>";
const REPLY_TO = "contact@scoremydatacenter.org";

export function courrierDeConnexion(lang: LangueDeclaree, url: string, max: number) {
  const t = TEXTES_ACCES[lang];
  const e = escapeHtml;
  const quota = t.quota.replace("{n}", String(max));
  const text = `${t.titre}\n\n${t.intro}\n${url}\n\n${quota}\n${t.historique}\n\n${t.validite}\n${t.ignorer}\n\n— ${t.pied}`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f6f8fb;padding:24px;
font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#16233a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0"
 style="max-width:480px;background:#fff;border-radius:14px;padding:32px;box-shadow:0 14px 40px -24px rgba(14,22,38,.4)">
<tr><td style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a97a8">ScoreMyDataCenter</td></tr>
<tr><td style="font-size:20px;font-weight:700;padding:6px 0 2px">${e(t.titre)}</td></tr>
<tr><td style="line-height:1.55;color:#4a5568;padding-top:8px">${e(t.intro)}</td></tr>
<tr><td style="padding:22px 0"><a href="${e(url)}" style="display:inline-block;background:#16233a;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">${e(t.bouton)}</a></td></tr>
<tr><td style="line-height:1.5;color:#4a5568;font-size:14px;padding-bottom:12px">${e(quota)}<br><span style="color:#8a97a8;font-size:13px">${e(t.historique)}</span></td></tr>
<tr><td style="line-height:1.5;color:#8a97a8;font-size:13px">${e(t.validite)}<br>${e(t.ignorer)}</td></tr>
<tr><td style="padding-top:18px;border-top:1px solid #eef1f5;color:#8a97a8;font-size:12px;line-height:1.5">${e(t.pied)}</td></tr>
</table></td></tr></table></body></html>`;
  return { subject: t.sujet, text, html };
}

export async function envoieLien(env: EnvAcces, to: string, lang: LangueDeclaree, url: string, max: number): Promise<void> {
  const { subject, text, html } = courrierDeConnexion(lang, url, max);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: REPLY_TO, subject, html, text }),
  });
  // Pas de détail dans l'erreur : la réponse de Resend peut citer l'adresse.
  if (!res.ok) throw new Error(`resend ${res.status}`);
}
