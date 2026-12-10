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
import { FICHE, langueDeFiche, servirFiche } from "./verrou.ts";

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
<div class="verrou-encadre" id="acces" data-verrou-encadre><form></form></div>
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
  for (const p of ["/dc/x/tech/", "/fr/dc/x/tech/", "/nl/dc/x/tech/", "/de/dc/x/tech/"]) assert.ok(FICHE.test(p), p);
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
