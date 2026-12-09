// SPDX-License-Identifier: AGPL-3.0-or-later
// Connexion par lien e-mail (lot 1) — `node --test site/functions/_shared/acces.test.ts`
// (aussi lancé par engine/tests/test_acces_worker.py, donc par `make test`).
// D1 est simulé par node:sqlite sur le VRAI schéma (functions/schema-acces.sql) ; Resend par
// un fetch intercepté qui garde le dernier courrier.
import { test, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { LANGUES_DECLAREES } from "../../src/content/langues.ts";
import { ETAT_VIDE, decider, type Etat } from "../../worker/garde.ts";
import { TEXTES_ACCES } from "./acces-textes.ts";
import {
  DUREE_SESSION, HEURE, JOUR, MINUTE, appareilDe, estAdmin, retourSur, sessionDe,
} from "./acces.ts";
import * as demande from "../api/acces/demande.ts";
import * as lien from "../api/acces/lien.ts";
import * as moi from "../api/acces/moi.ts";
import * as deconnexion from "../api/acces/deconnexion.ts";
import * as supprimer from "../api/acces/supprimer.ts";

const ORIGIN = "https://scoremydatacenter.org";
const SCHEMA = readFileSync(new URL("../schema-acces.sql", import.meta.url), "utf-8");

// ── D1 minimal sur node:sqlite ──────────────────────────────────────────────────────────
function d1(db: DatabaseSync) {
  const stmt = (sql: string, args: unknown[] = []) => ({
    bind: (...a: unknown[]) => stmt(sql, a),
    first: async () => (db.prepare(sql).get(...(args as never[])) as unknown) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...(args as never[])) }),
    run: async () => { db.prepare(sql).run(...(args as never[])); return { success: true }; },
  });
  return {
    prepare: (sql: string) => stmt(sql),
    batch: async (list: Array<{ run: () => Promise<unknown> }>) => {
      db.exec("BEGIN");
      try { for (const s of list) await s.run(); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; }
      return [];
    },
  };
}

let db: DatabaseSync;
let env: Record<string, unknown>;
let courriers: Array<{ to: string[]; subject: string; text: string }>;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  env = { DB: d1(db), RESEND_API_KEY: "test", ACCES_ACTIF: "1" };
  courriers = [];
  mock.method(globalThis, "fetch", async (_url: string, init: { body: string }) => {
    courriers.push(JSON.parse(init.body));
    return new Response("{}", { status: 200 });
  });
  mock.timers.reset();
});

// ── Aides ───────────────────────────────────────────────────────────────────────────────
function post(chemin: string, body: unknown, h: Record<string, string> = {}) {
  return new Request(ORIGIN + chemin, {
    method: "POST",
    headers: { origin: ORIGIN, "content-type": "application/json", "cf-connecting-ip": "203.0.113.7", ...h },
    body: JSON.stringify(body),
  });
}
const get = (chemin: string, h: Record<string, string> = {}) => new Request(ORIGIN + chemin, { headers: h });
const appel = (mod: any, req: Request) => (mod.onRequestPost ?? mod.onRequestGet)({ request: req, env });
const jetonDuCourrier = () => {
  const m = courriers.at(-1)!.text.match(/\/api\/acces\/lien\?t=([^&\s]+)&l=(\w+)/);
  assert.ok(m, "le courrier porte un lien");
  return m![0];
};
/** Ouvre le lien comme un humain : GET (page « Me connecter »), puis POST du bouton. */
async function ouvre(url: string, h: Record<string, string> = {}): Promise<Response> {
  const g = await lien.onRequestGet({ request: get(url, h), env } as any);
  if (g.status !== 200) return g;
  const html = await g.text();
  const t = html.match(/name="t" value="([^"]+)"/)![1];
  const l = html.match(/name="l" value="([^"]+)"/)![1];
  return lien.onRequestPost({
    request: new Request(ORIGIN + "/api/acces/lien", {
      method: "POST",
      headers: { origin: ORIGIN, "content-type": "application/x-www-form-urlencoded", ...h },
      body: new URLSearchParams({ t, l }).toString(),
    }),
    env,
  } as any);
}
const cookieDe = (r: Response) => (r.headers.get("set-cookie") || "").match(/smdc_s=([^;]*)/)?.[1] ?? "";

async function connecte(email = "pro@example.org", retour = "/fr/dc/x/technique/") {
  const r = await appel(demande, post("/api/acces/demande", { email, lang: "fr", retour }));
  assert.equal(r.status, 200);
  const l = await ouvre(jetonDuCourrier(), { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Firefox/131.0" });
  return { r: l, cookie: cookieDe(l) };
}

// ── Les tests demandés ──────────────────────────────────────────────────────────────────
test("interrupteur éteint : toutes les routes répondent 404", async () => {
  for (const off of [undefined, "0", "true", ""]) {
    env.ACCES_ACTIF = off;
    for (const [mod, req] of [
      [demande, post("/api/acces/demande", { email: "a@example.org" })],
      [lien, get("/api/acces/lien?t=abc")],
      [moi, get("/api/acces/moi")],
      [deconnexion, post("/api/acces/deconnexion", {})],
      [supprimer, post("/api/acces/supprimer", {})],
    ] as const) {
      assert.equal((await appel(mod, req)).status, 404);
    }
  }
  assert.equal(courriers.length, 0);
});

test("le lien ouvre une session, pose le cookie et ramène au retour", async () => {
  const { r, cookie } = await connecte();
  assert.equal(r.status, 303);
  assert.equal(r.headers.get("location"), "/fr/dc/x/technique/");
  const sc = r.headers.get("set-cookie")!;
  for (const attr of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/", `Max-Age=${DUREE_SESSION / 1000}`]) {
    assert.ok(sc.includes(attr), attr);
  }
  assert.ok(cookie.length >= 40);
  const m = await appel(moi, get("/api/acces/moi", { cookie: `smdc_s=${cookie}` }));
  assert.deepEqual(await m.json(), { connecte: true });
  assert.equal(m.headers.get("cache-control"), "no-store");
  assert.equal((db.prepare("SELECT device FROM sessions").get() as any).device, "Firefox · macOS");
});

test("jeton à usage unique : la deuxième ouverture tombe sur « lien expiré »", async () => {
  await appel(demande, post("/api/acces/demande", { email: "a@example.org", lang: "nl", retour: "/nl/" }));
  const url = jetonDuCourrier();
  assert.equal((await ouvre(url)).status, 303);
  const deux = await ouvre(url);
  assert.equal(deux.status, 410);
  assert.match(await deux.text(), /Link verlopen/);
  assert.equal((db.prepare("SELECT COUNT(*) n FROM sessions").get() as any).n, 1);
});

test("expiration à 15 minutes", async () => {
  mock.timers.enable({ apis: ["Date"], now: 1_000_000_000_000 });
  await appel(demande, post("/api/acces/demande", { email: "a@example.org", lang: "de" }));
  const url = jetonDuCourrier();
  mock.timers.tick(15 * MINUTE);
  const r = await ouvre(url);
  assert.equal(r.status, 410);
  assert.match(await r.text(), /Link abgelaufen/);
  // À 14 min 59 s, le même lien passe encore.
  await appel(demande, post("/api/acces/demande", { email: "b@example.org", lang: "de" }));
  const url2 = jetonDuCourrier();
  mock.timers.tick(15 * MINUTE - 1000);
  assert.equal((await ouvre(url2)).status, 303);
});

test("le jeton n'est jamais stocké en clair", async () => {
  await appel(demande, post("/api/acces/demande", { email: "a@example.org" }));
  const brut = new URL(ORIGIN + jetonDuCourrier()).searchParams.get("t")!;
  const dump = JSON.stringify(db.prepare("SELECT * FROM login_tokens").all());
  assert.ok(!dump.includes(brut));
  const { cookie } = await connecte("c@example.org");
  assert.ok(!JSON.stringify(db.prepare("SELECT * FROM sessions").all()).includes(cookie));
});

test("session glissante de 90 jours, au plus une écriture par jour", async () => {
  mock.timers.enable({ apis: ["Date"], now: 1_000_000_000_000 });
  const t0 = Date.now();
  const { cookie } = await connecte();
  const req = () => get("/api/acces/moi", { cookie: `smdc_s=${cookie}` });
  const echeance = () => (db.prepare("SELECT expires_at e FROM sessions").get() as any).e;
  assert.equal(echeance(), t0 + DUREE_SESSION);

  mock.timers.tick(12 * HEURE); // moins d'un jour : pas d'écriture
  assert.ok(await sessionDe(req(), env as any));
  assert.equal(echeance(), t0 + DUREE_SESSION);

  mock.timers.tick(12 * HEURE); // un jour : l'échéance glisse
  const s = await sessionDe(req(), env as any);
  assert.ok(s?.cookie.includes("Max-Age="));
  assert.equal(echeance(), Date.now() + DUREE_SESSION);

  // Visites espacées de 80 jours : la session ne meurt jamais.
  for (let i = 0; i < 3; i++) {
    mock.timers.tick(80 * JOUR);
    assert.ok(await sessionDe(req(), env as any), `visite ${i}`);
  }
  // 90 jours sans visite : morte.
  mock.timers.tick(DUREE_SESSION);
  assert.equal(await sessionDe(req(), env as any), null);
});

test("retour hors site refusé", async () => {
  for (const mauvais of [
    "https://evil.example/", "//evil.example/x", "/\\evil.example", "javascript:alert(1)",
    "evil.example", "/%0d%0aSet-Cookie:x", "\t/x", "",
  ]) {
    const r = retourSur(mauvais, ORIGIN);
    assert.ok(r === null || (r.startsWith("/") && !r.startsWith("//")), mauvais);
  }
  assert.equal(retourSur("https://evil.example/", ORIGIN), null);
  assert.equal(retourSur("//evil.example/x", ORIGIN), null);
  assert.equal(retourSur("/fr/dc/x/technique/?a=1#b", ORIGIN), "/fr/dc/x/technique/?a=1#b");
  // De bout en bout : un retour étranger finit sur l'accueil de la langue.
  await appel(demande, post("/api/acces/demande", { email: "a@example.org", lang: "fr", retour: "//evil.example/" }));
  const r = await ouvre(jetonDuCourrier());
  assert.equal(r.headers.get("location"), "/fr/");
});

test("réponse identique pour une adresse inconnue et une adresse connue", async () => {
  await connecte("connu@example.org");
  const a = await appel(demande, post("/api/acces/demande", { email: "connu@example.org" }, { "cf-connecting-ip": "198.51.100.1" }));
  const b = await appel(demande, post("/api/acces/demande", { email: "inconnu@example.org" }, { "cf-connecting-ip": "198.51.100.2" }));
  assert.equal(a.status, b.status);
  assert.equal(await a.text(), await b.text());
  assert.deepEqual([...a.headers], [...b.headers]);
  // Aucun compte n'est créé par une simple demande.
  assert.equal((db.prepare("SELECT COUNT(*) n FROM users WHERE email = 'inconnu@example.org'").get() as any).n, 0);
});

// ── Ce qui tient le reste ───────────────────────────────────────────────────────────────
test("anti-abus : 3 demandes par heure par adresse, 5 par IP", async () => {
  mock.timers.enable({ apis: ["Date"], now: 1_000_000_000_000 });
  const ip = (n: number) => ({ "cf-connecting-ip": `192.0.2.${n}` });
  for (let i = 0; i < 3; i++) {
    assert.equal((await appel(demande, post("/api/acces/demande", { email: "m@example.org" }, ip(i)))).status, 200);
  }
  assert.equal((await appel(demande, post("/api/acces/demande", { email: "m@example.org" }, ip(9)))).status, 429);
  for (let i = 0; i < 5; i++) {
    assert.equal((await appel(demande, post("/api/acces/demande", { email: `u${i}@example.org` }, ip(50)))).status, 200);
  }
  assert.equal((await appel(demande, post("/api/acces/demande", { email: "u9@example.org" }, ip(50)))).status, 429);
  mock.timers.tick(HEURE);
  assert.equal((await appel(demande, post("/api/acces/demande", { email: "m@example.org" }, ip(50)))).status, 200);
  // Aucune IP ni adresse en clair dans la table des tentatives.
  const dump = JSON.stringify(db.prepare("SELECT * FROM login_attempts").all());
  assert.ok(!dump.includes("192.0.2") && !dump.includes("example.org"));
});

test("POST d'une autre origine refusé", async () => {
  const r = await appel(demande, post("/api/acces/demande", { email: "a@example.org" }, { origin: "https://evil.example" }));
  assert.equal(r.status, 403);
  const sans = new Request(ORIGIN + "/api/acces/demande", { method: "POST", body: "{}" });
  assert.equal((await appel(demande, sans)).status, 403);
  assert.equal(courriers.length, 0);
});

test("déconnexion : révoque CET appareil seulement", async () => {
  const a = await connecte("p@example.org");
  const b = await connecte("p@example.org");
  const r = await appel(deconnexion, post("/api/acces/deconnexion", {}, { cookie: `smdc_s=${a.cookie}` }));
  assert.match(r.headers.get("set-cookie")!, /Max-Age=0/);
  assert.equal(await sessionDe(get("/", { cookie: `smdc_s=${a.cookie}` }), env as any), null);
  assert.ok(await sessionDe(get("/", { cookie: `smdc_s=${b.cookie}` }), env as any));
});

test("supprimer : compte, toutes les sessions et liens en attente", async () => {
  const a = await connecte("s@example.org");
  await connecte("s@example.org");
  await appel(demande, post("/api/acces/demande", { email: "s@example.org" }, { "cf-connecting-ip": "198.51.100.9" }));
  const r = await appel(supprimer, post("/api/acces/supprimer", {}, { cookie: `smdc_s=${a.cookie}` }));
  assert.equal(r.status, 200);
  for (const t of ["users", "sessions", "login_tokens"]) {
    assert.equal((db.prepare(`SELECT COUNT(*) n FROM ${t}`).get() as any).n, 0, t);
  }
  assert.equal((await appel(supprimer, post("/api/acces/supprimer", {}))).status, 401);
});

test("chaque langue déclarée a ses textes, et l'e-mail part dans la langue demandée", async () => {
  for (const l of LANGUES_DECLAREES) {
    const t = TEXTES_ACCES[l];
    assert.ok(t, l);
    for (const [k, v] of Object.entries(t)) assert.ok(String(v).trim(), `${l}.${k}`);
  }
  await appel(demande, post("/api/acces/demande", { email: "d@example.org", lang: "de" }));
  assert.equal(courriers.at(-1)!.subject, TEXTES_ACCES.de.sujet);
  assert.deepEqual(courriers.at(-1)!.to, ["d@example.org"]);
});

test("l'appareil est un libellé court", () => {
  assert.equal(appareilDe("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit Version/17.0 Mobile Safari/604.1"), "Safari · iOS");
  assert.equal(appareilDe("Mozilla/5.0 (Windows NT 10.0) Chrome/120.0 Safari/537.36 Edg/120.0"), "Edge · Windows");
  assert.equal(appareilDe(null), "Autre · Autre");
});

// ── Exemption admin de la garde anti-aspiration (décision Franck 2026-12-09) ─────────────
test("estAdmin : session dont l'adresse est dans GARDE_ADMINS, et seulement elle", async () => {
  const admin = await connecte("contact@scoremydatacenter.org");
  const lecteur = await connecte("lecteur@example.org");
  const req = (c?: string) => get("/fr/dc/x/", c ? { cookie: `smdc_s=${c}` } : {});

  // Variable absente ou vide : personne n'est admin.
  assert.equal(await estAdmin(req(admin.cookie), env as any), false);
  env.GARDE_ADMINS = " ";
  assert.equal(await estAdmin(req(admin.cookie), env as any), false);

  env.GARDE_ADMINS = "autre@example.org, Contact@ScoreMyDataCenter.org";
  assert.equal(await estAdmin(req(admin.cookie), env as any), true);
  assert.equal(await estAdmin(req(lecteur.cookie), env as any), false);
  assert.equal(await estAdmin(req(), env as any), false);
  assert.equal(await estAdmin(req("faux-jeton"), env as any), false);

  // Après déconnexion, l'exemption tombe.
  await appel(deconnexion, post("/api/acces/deconnexion", {}, { cookie: `smdc_s=${admin.cookie}` }));
  assert.equal(await estAdmin(req(admin.cookie), env as any), false);
});

test("estAdmin : une panne de la base vaut « pas admin »", async () => {
  const admin = await connecte("contact@scoremydatacenter.org");
  env.GARDE_ADMINS = "contact@scoremydatacenter.org";
  env.DB = { prepare: () => { throw new Error("D1 en panne"); } };
  assert.equal(await estAdmin(get("/", { cookie: `smdc_s=${admin.cookie}` }), env as any), false);
});

// ── Parade Safe Links ───────────────────────────────────────────────────────────────────
test("Safe Links : un scanner qui ouvre le lien (GET, même plusieurs fois) ne le consomme pas", async () => {
  await appel(demande, post("/api/acces/demande", { email: "pro@entreprise.example", lang: "fr", retour: "/fr/" }));
  const url = jetonDuCourrier();
  for (let i = 0; i < 3; i++) {
    const g = await lien.onRequestGet({ request: get(url), env } as any);
    assert.equal(g.status, 200);
    assert.equal(g.headers.get("set-cookie"), null);
    // PAS no-referrer : avec lui le POST du bouton part avec `Origin: null` et serait refusé.
    assert.equal(g.headers.get("referrer-policy"), "same-origin");
    assert.match(await g.text(), /<form method="post" action="\/api\/acces\/lien">/);
  }
  assert.equal((db.prepare("SELECT COUNT(*) n FROM login_tokens WHERE used_at IS NOT NULL").get() as any).n, 0);
  assert.equal((db.prepare("SELECT COUNT(*) n FROM sessions").get() as any).n, 0);
  // L'humain clique ensuite : ça marche.
  assert.equal((await ouvre(url)).status, 303);
});

test("Safe Links : le POST d'une autre origine ne consomme pas le jeton", async () => {
  await appel(demande, post("/api/acces/demande", { email: "a@example.org" }));
  const t = new URL(ORIGIN + jetonDuCourrier()).searchParams.get("t")!;
  const r = await lien.onRequestPost({
    request: new Request(ORIGIN + "/api/acces/lien", {
      method: "POST",
      headers: { origin: "https://evil.example", "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ t, l: "fr" }).toString(),
    }),
    env,
  } as any);
  assert.notEqual(r.status, 303);
  assert.equal(r.headers.get("set-cookie"), null);
  assert.equal((db.prepare("SELECT COUNT(*) n FROM login_tokens WHERE used_at IS NOT NULL").get() as any).n, 0);
});

test("Safe Links : aucune page d'arrivée ne sert no-referrer (le bouton recevrait Origin: null)", async () => {
  await appel(demande, post("/api/acces/demande", { email: "a@example.org" }));
  const url = jetonDuCourrier();
  const pages = [
    await lien.onRequestGet({ request: get(url), env } as any), // confirmation
    await lien.onRequestGet({ request: get("/api/acces/lien?t=inconnu&l=fr"), env } as any), // expiré
  ];
  for (const p of pages) assert.equal(p.headers.get("referrer-policy"), "same-origin");
});

test("POST d'une autre origine : la page répond dans la langue du formulaire", async () => {
  const r = await lien.onRequestPost({
    request: new Request(ORIGIN + "/api/acces/lien", {
      method: "POST",
      headers: { origin: "null", "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ t: "x", l: "nl" }).toString(),
    }),
    env,
  } as any);
  assert.match(await r.text(), /Link verlopen/);
});

// ── La garde anti-aspiration et l'exemption admin ───────────────────────────────────────
test("garde : session admin jamais 429, session ordinaire compte normalement", async () => {
  env.GARDE_ADMINS = "contact@scoremydatacenter.org";
  const admin = await connecte("contact@scoremydatacenter.org");
  const lecteur = await connecte("lecteur@example.org");
  // La même suite de décisions que garde() dans worker/index.ts : estAdmin d'abord, puis le
  // compteur par IP (decider, garde.ts). 40 sites distincts en 40 minutes.
  async function parcours(cookie: string) {
    let etat: Etat = ETAT_VIDE;
    let murs = 0;
    for (let i = 0; i < 40; i++) {
      const req = get(`/fr/dc/site-${i}/`, { cookie: `smdc_s=${cookie}` });
      if (await estAdmin(req, env as any)) continue;
      const v = decider(etat, `site-${i}`, 1_000_000_000_000 + i * MINUTE);
      etat = v.etat;
      if (!v.ok) murs++;
    }
    return murs;
  }
  assert.equal(await parcours(admin.cookie), 0);
  assert.ok((await parcours(lecteur.cookie)) > 0, "le lecteur rencontre le mur");
});

test("garde() de worker/index.ts consulte estAdmin AVANT le compteur", () => {
  const src = readFileSync(new URL("../../worker/index.ts", import.meta.url), "utf-8");
  const g = src.slice(src.indexOf("async function garde("));
  const corps = g.slice(0, g.indexOf("\n}\n"));
  const iAdmin = corps.indexOf("await estAdmin(request, env)");
  const iCompteur = corps.indexOf(".verifier(");
  assert.ok(iAdmin > 0, "garde() appelle estAdmin");
  assert.ok(iCompteur > iAdmin, "estAdmin passe avant le compteur");
});
