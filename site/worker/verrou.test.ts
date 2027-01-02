// SPDX-License-Identifier: AGPL-3.0-or-later
// Fiche technique sous inscription (lot 3) — `node --test site/worker/verrou.test.ts`
// (aussi lancé par engine/tests/test_verrou_worker.py, donc par `make test`).
//
// D1 : node:sqlite sur le VRAI schéma. HTMLRewriter n'existe pas sous node : une doublure
// minimale couvre les trois sélecteurs de verrou.ts (le vrai moteur est essayé sous
// `wrangler dev`, voir la PR). Ce qui est testé ici, c'est la DÉCISION : qui reçoit quoi.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { LANGUES_DECLAREES } from "../src/content/langues.ts";
import { VERROU, BALISE_VERROU } from "../src/content/verrou.ts";
import { sha256 } from "../functions/_shared/acces.ts";
import { FICHE, dateRemise, langueDeFiche, moisCourant, servirFiche } from "./verrou.ts";
import { couleur, moisDe } from "../functions/_shared/quota.ts";

const ORIGIN = "https://scoremydatacenter.org";
const SCHEMA = readFileSync(new URL("../functions/schema-acces.sql", import.meta.url), "utf-8");

// ── Doublure HTMLRewriter (trois sélecteurs, éléments sans imbrication du même nom) ─────
type H = { element: (e: any) => void };
class FauxRewriter {
  regles: Array<[string, H]> = [];
  on(sel: string, h: H) { this.regles.push([sel, h]); return this; }
  transform(r: Response): Response {
    const regles = this.regles;
    const corps = r.text().then((html) => {
      for (const [sel, h] of regles) {
        const re = sel === "smdc-v[k]"
          ? /<smdc-v\b([^>]*)>([\s\S]*?)<\/smdc-v>/g
          : sel === "[data-verrou-appel]"
            ? /<p\b([^>]*data-verrou-appel[^>]*)>([\s\S]*?)<\/p>/g
            : sel === "[data-quota-max]"
              ? /<span\b([^>]*data-quota-max[^>]*)>([\s\S]*?)<\/span>/g
              : /<div\b([^>]*data-verrou-encadre[^>]*)>([\s\S]*?)<\/div>/g;
        html = html.replace(re, (tout, attrs: string, inner: string) => {
          let out = tout;
          const tag = tout.slice(1, tout.search(/[\s>]/));
          h.element({
            getAttribute: (n: string) => attrs.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1] ?? null,
            setInnerContent: (c: string) => { out = `<${tag}${attrs}>${c}</${tag}>`; },
            remove: () => { out = ""; },
            replace: (c: string) => { out = c; },
          });
          void inner;
          return out;
        });
      }
      return html;
    });
    return new Response(new ReadableStream({
      async start(c) { c.enqueue(new TextEncoder().encode(await corps)); c.close(); },
    }), { status: r.status, headers: r.headers });
  }
}
(globalThis as any).HTMLRewriter = FauxRewriter;

// ── D1 minimal sur node:sqlite (même doublure que acces.test.ts) ────────────────────────
function d1(db: DatabaseSync) {
  const stmt = (sql: string, args: unknown[] = []) => ({
    bind: (...a: unknown[]) => stmt(sql, a),
    first: async () => (db.prepare(sql).get(...(args as never[])) as unknown) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...(args as never[])) }),
    run: async () => { db.prepare(sql).run(...(args as never[])); return { success: true }; },
  });
  return {
    prepare: (sql: string) => stmt(sql),
    batch: async (list: Array<{ run: () => Promise<unknown> }>) => { for (const s of list) await s.run(); return []; },
  };
}

// La page telle que dist/ la sert : <smdc-v> VIDES (scripts/verrou_extraire.py).
const PAGE = `<html><body>
<p class="verrou-appel" data-verrou-appel>🔒 <a href="#acces">x</a></p>
<smdc-v k="syn-site"></smdc-v><smdc-p>🔒</smdc-p>
<div class="verrou-encadre" id="acces" data-verrou-encadre><p>Gratuit : <span data-quota-max>10</span> fiches</p><form></form></div>
<td><smdc-v k="ind-E1-v"></smdc-v><smdc-p>🔒</smdc-p></td>
</body></html>`;
const VALEURS = { "syn-site": "<p>Le réseau affiche 17,6 gCO2 par kWh.</p>", "ind-E1-v": "17,6 gCO2e/kWh" };

let db: DatabaseSync;
let env: any;
let kvLu: string[];
let assetsVus: Request[];

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  kvLu = [];
  assetsVus = [];
  env = {
    DB: d1(db),
    ACCES_ACTIF: "1",
    ASSETS: { fetch: async (req: Request) => { assetsVus.push(req); return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", etag: '"abc"' } }); } },
    VERROU: { get: async (k: string) => { kvLu.push(k); return k === "v1:/fr/dc/x/tech/" || k === "v1:/dc/x/tech/" ? VALEURS : null; } },
  };
});

async function session(): Promise<string> {
  const jeton = "jeton-de-test-0123456789";
  const now = Date.now();
  db.prepare("INSERT INTO users (email, lang, created_at, last_seen) VALUES (?, 'fr', ?, ?)").run("pro@example.org", now, now);
  db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, last_seen, expires_at) VALUES (?, 1, ?, ?, ?)")
    .run(await sha256(jeton), now, now, now + 86_400_000);
  return `smdc_s=${jeton}`;
}
const get = (chemin: string, h: Record<string, string> = {}) => new Request(ORIGIN + chemin, { headers: h });
const sers = async (req: Request) => {
  const r = await servirFiche(req, env, new URL(req.url));
  assert.ok(r, "une fiche est servie par verrou.ts");
  return { r: r!, html: await r!.text() };
};

// ── Les règles ──────────────────────────────────────────────────────────────────────────
test("visiteur sans session, interrupteur allumé : aucune valeur, encadré présent", async () => {
  const { r, html } = await sers(get("/fr/dc/x/tech/"));
  assert.equal(r.status, 200);
  assert.ok(!html.includes("17,6"), "aucune valeur verrouillée");
  assert.ok(html.includes("data-verrou-encadre"));
  assert.equal(kvLu.length, 0, "KV n'est même pas lu");
  assert.match(r.headers.get("vary") || "", /Cookie/);
});

test("session valide : valeurs réinsérées, encadré → ligne « connecté », jamais en cache", async () => {
  const cookie = await session();
  const { r, html } = await sers(get("/fr/dc/x/tech/", { cookie, "if-none-match": '"abc"' }));
  assert.ok(html.includes("17,6 gCO2 par kWh") && html.includes("17,6 gCO2e/kWh"));
  assert.ok(!html.includes("data-verrou-encadre") && !html.includes("data-verrou-appel"));
  assert.ok(html.includes("data-verrou-deconnexion") && html.includes(VERROU.fr.connecte));
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.equal(r.headers.get("etag"), null);
  assert.match(r.headers.get("set-cookie") || "", /smdc_s=/);
  assert.equal(assetsVus[0].headers.get("if-none-match"), null, "pas de 304 vers la version verrouillée");
});

test("interrupteur éteint : valeurs pour tous, sans encadré (ses routes sont en 404)", async () => {
  for (const off of [undefined, "0", ""]) {
    env.ACCES_ACTIF = off;
    const { html } = await sers(get("/dc/x/tech/"));
    assert.ok(html.includes("17,6 gCO2e/kWh"));
    assert.ok(!html.includes("data-verrou-encadre") && !html.includes("data-verrou-deconnexion"));
  }
});

test("fail-closed : session invalide, D1 en panne ou KV vide → page verrouillée", async () => {
  let { html } = await sers(get("/fr/dc/x/tech/", { cookie: "smdc_s=faux" }));
  assert.ok(!html.includes("17,6"));
  const cookie = await session();
  env.DB = { prepare: () => { throw new Error("D1 en panne"); } };
  ({ html } = await sers(get("/fr/dc/x/tech/", { cookie })));
  assert.ok(!html.includes("17,6"));
  env.ACCES_ACTIF = undefined;
  ({ html } = await sers(get("/nl/dc/inconnu/tech/")));
  assert.ok(!html.includes("17,6"));
  env.VERROU.get = async () => { throw new Error("KV en panne"); };
  ({ html } = await sers(get("/dc/x/tech/")));
  assert.ok(!html.includes("17,6"));
});

test("une ancienne adresse de fiche fusionnée garde son 301 (pas de redirection suivie)", async () => {
  env.ACCES_ACTIF = "0"; // ouverture pour tous : la requête vers les fichiers est reconstruite
  env.ASSETS = {
    fetch: async (req: Request) => {
      assetsVus.push(req);
      if (req.redirect !== "manual") return new Response(PAGE, { headers: { "content-type": "text/html" } });
      return new Response(null, { status: 301, headers: { location: "/dc/neuf/tech/" } });
    },
  };
  const { r } = await sers(get("/dc/vieux/tech/"));
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "/dc/neuf/tech/");
  assert.equal(assetsVus[0].redirect, "manual");
});

test("seule la fiche technique passe par le verrou", async () => {
  for (const p of ["/dc/x/tech/", "/fr/dc/x/tech/", "/nl/dc/x/tech/", "/de/dc/x/tech/", "/es/dc/x/tech/"]) assert.ok(FICHE.test(p), p);
  assert.equal(langueDeFiche("/es/dc/x/tech/"), "es");
  for (const p of ["/dc/x/", "/fr/dc/x/", "/dc/x/tech", "/dc/x/tech/index.html", "/fr/dc/x/portrait/", "/fr/carte/", "/api/carte/site"]) {
    assert.equal(await servirFiche(get(p), env, new URL(ORIGIN + p)), null, p);
  }
  const post = new Request(ORIGIN + "/fr/dc/x/tech/", { method: "POST" });
  assert.equal(await servirFiche(post, env, new URL(post.url)), null);
  assert.equal(langueDeFiche("/dc/x/tech/"), "en");
  assert.equal(langueDeFiche("/de/dc/x/tech/"), "de");
});

test("chaque langue déclarée a ses textes de verrou, non vides", () => {
  for (const l of LANGUES_DECLAREES) {
    for (const [k, v] of Object.entries(VERROU[l])) assert.ok(String(v).trim(), `${l}.${k}`);
  }
  assert.equal(BALISE_VERROU, "smdc-v");
  const py = readFileSync(new URL("../../scripts/verrou_extraire.py", import.meta.url), "utf-8");
  assert.ok(py.includes(`BALISE = "${BALISE_VERROU}"`), "l'extracteur cherche la même balise");
});


// ── Lot 4 : quota (Franck 2026-12-10) ───────────────────────────────────────────────────
const nConsult = () => (db.prepare("SELECT COUNT(*) AS n FROM consultations").get() as any).n;
const toutesOuvertes = () => { env.VERROU.get = async () => VALEURS; };

test("quota : 1re fiche → valeurs + pastille verte « 1 / 10 », décompte au survol", async () => {
  const cookie = await session();
  const { html } = await sers(get("/fr/dc/x/tech/", { cookie }));
  assert.ok(html.includes("17,6 gCO2e/kWh"));
  assert.match(html, /class="verrou-quota quota-vert"[^>]*title="Vous avez consulté 1 fiches techniques ce mois-ci, sur 10\. Compteur remis à zéro le 1er [a-zéû]+\."[^>]*>1 \/ 10</);
});

test("quota : rouvrir une fiche déjà vue dans le mois ne compte pas", async () => {
  const cookie = await session();
  for (let i = 0; i < 3; i++) await sers(get("/fr/dc/x/tech/", { cookie }));
  await sers(get("/dc/x/tech/", { cookie })); // même site, autre langue
  assert.equal(nConsult(), 1);
  assert.equal((db.prepare("SELECT vues FROM consultations").get() as any).vues, 4);
});

test("quota : il voit la 10e, la 11e reste verrouillée avec « Offre Pro », les 10 restent lisibles", async () => {
  toutesOuvertes();
  const cookie = await session();
  for (let i = 1; i <= 10; i++) {
    const { html } = await sers(get(`/fr/dc/s${i}/tech/`, { cookie }));
    assert.ok(html.includes("17,6 gCO2e/kWh"), `fiche ${i} ouverte`);
    if (i === 10) assert.match(html, /quota-rouge[^>]*>10 \/ 10</);
  }
  const { r, html } = await sers(get("/fr/dc/s11/tech/", { cookie }));
  assert.ok(!html.includes("17,6"), "11e : aucune valeur");
  assert.ok(html.includes("data-verrou-pro") && html.includes('data-site="s11"'));
  assert.ok(html.includes(VERROU.fr.quotaPro));
  assert.match(html, /Vous avez ouvert vos 10 fiches techniques d(e |')[a-zéû]+\./);
  assert.ok(html.includes('<a href="/fr/dc/s11/">Le portrait de ce site</a> reste ouvert à tous.'), "lien vers le portrait");
  assert.ok(html.includes("Abonnement Pro : 50 fiches techniques par mois, 490 € HT par an. Au-delà, <a href=\"mailto:contact@scoremydatacenter.org"));
  assert.ok(!html.includes("data-verrou-encadre"), "pas de formulaire d'inscription pour un inscrit");
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.equal((db.prepare("SELECT COUNT(*) AS n FROM quota_refus").get() as any).n, 1);
  assert.equal(nConsult(), 10, "le refus n'entre pas dans l'historique");
  const deja = await sers(get("/fr/dc/s3/tech/", { cookie }));
  assert.ok(deja.html.includes("17,6 gCO2e/kWh"), "une fiche déjà ouverte reste lisible");
});

test("quota : MAX_SHEET est un réglage (jamais en dur) — 3 → la 4e est verrouillée", async () => {
  toutesOuvertes();
  env.MAX_SHEET = "3";
  const cookie = await session();
  for (let i = 1; i <= 3; i++) await sers(get(`/dc/s${i}/tech/`, { cookie }));
  const { html } = await sers(get("/dc/s4/tech/", { cookie }));
  assert.ok(!html.includes("17,6") && html.includes(VERROU.en.quotaPro));
  // Valeur illisible → défaut 10.
  env.MAX_SHEET = "abc";
  assert.ok((await sers(get("/dc/s4/tech/", { cookie }))).html.includes("17,6"));
});

test("quota : l'encadré des visiteurs affiche le quota EN VIGUEUR", async () => {
  env.MAX_SHEET = "7";
  const { html } = await sers(get("/fr/dc/x/tech/"));
  assert.ok(html.includes("<span data-quota-max>7</span>"), html);
  env.MAX_SHEET = undefined;
  assert.ok((await sers(get("/fr/dc/x/tech/"))).html.includes("<span data-quota-max>10</span>"));
});

test("quota : couleurs vert < 60 % ≤ orange < max ≤ rouge (15 : 1-8 / 9-14 / 15 ; 10 : 1-5 / 6-9 / 10)", () => {
  assert.deepEqual([1, 8, 9, 14, 15, 16].map((n) => couleur(n, 15)), ["vert", "vert", "orange", "orange", "rouge", "rouge"]);
  assert.deepEqual([5, 6, 9, 10].map((n) => couleur(n, 10)), ["vert", "orange", "orange", "rouge"]);
});

test("quota : le mois précédent ne compte pas (mois civil)", async () => {
  toutesOuvertes();
  const cookie = await session();
  const avant = new Date(); avant.setUTCDate(1); avant.setUTCMonth(avant.getUTCMonth() - 1);
  const m = moisDe(avant.getTime());
  for (let i = 1; i <= 10; i++) {
    db.prepare("INSERT INTO consultations (user_id, mois, site_id, premier_at, dernier_at) VALUES (1, ?, ?, ?, ?)")
      .run(m, `v${i}`, avant.getTime(), avant.getTime());
  }
  const { html } = await sers(get("/fr/dc/neuf/tech/", { cookie }));
  assert.ok(html.includes("17,6") && />1 \/ 10</.test(html));
});

test("quota : un admin (GARDE_ADMINS) n'est pas compté", async () => {
  toutesOuvertes();
  env.GARDE_ADMINS = "PRO@example.org";
  env.MAX_SHEET = "1";
  const cookie = await session();
  for (let i = 1; i <= 3; i++) assert.ok((await sers(get(`/fr/dc/s${i}/tech/`, { cookie }))).html.includes("17,6"));
  assert.equal(nConsult(), 0);
  assert.ok((await sers(get("/fr/dc/s1/tech/", { cookie }))).html.includes(VERROU.fr.quotaAdmin));
});

test("quota : un préchargement n'est jamais compté (page verrouillée)", async () => {
  const cookie = await session();
  const { html } = await sers(get("/fr/dc/x/tech/", { cookie, "sec-purpose": "prefetch" }));
  assert.ok(!html.includes("17,6"));
  assert.equal(nConsult(), 0);
});

test("quota : panne du comptage → page verrouillée (fail-closed)", async () => {
  const cookie = await session();
  const vrai = env.DB;
  env.DB = { ...vrai, prepare: (sql: string) => {
    if (/consultations/.test(sql)) throw new Error("D1 en panne");
    return vrai.prepare(sql);
  } };
  const { html } = await sers(get("/fr/dc/x/tech/", { cookie }));
  assert.ok(!html.includes("17,6"));
});

test("quota : date de remise à zéro dans chaque langue", () => {
  const d = new Date(Date.UTC(2027, 0, 1));
  assert.equal(dateRemise(d, "fr"), "1er janvier");
  assert.equal(dateRemise(d, "en"), "1 January");
  assert.equal(dateRemise(d, "nl"), "1 januari");
  assert.equal(dateRemise(d, "de"), "1. Januar");
  for (const l of LANGUES_DECLAREES) {
    for (const k of ["quotaBulle", "quotaTitre", "quotaCorps", "quotaPro", "infobulle"] as const) assert.ok(VERROU[l][k], `${l}.${k}`);
    assert.ok(VERROU[l].corps.includes("{n}"), `${l}.corps`);
  }
});

test("quota : le mois se décline (« de décembre », « d'avril », « d'août »)", () => {
  assert.equal(moisCourant(Date.UTC(2026, 11, 10), "fr"), "de décembre");
  assert.equal(moisCourant(Date.UTC(2027, 3, 2), "fr"), "d'avril");
  assert.equal(moisCourant(Date.UTC(2027, 7, 2), "fr"), "d'août");
  assert.equal(moisCourant(Date.UTC(2027, 9, 2), "fr"), "d'octobre");
  assert.equal(moisCourant(Date.UTC(2026, 11, 10), "en"), "December");
  assert.equal(moisCourant(Date.UTC(2026, 11, 10), "de"), "Dezember");
  for (const l of LANGUES_DECLAREES) for (const k of ["quotaOffre", "quotaCorps"] as const) {
    assert.ok(VERROU[l][k].includes(k === "quotaOffre" ? "{contact}" : "{portrait}"), `${l}.${k}`);
  }
});
