// SPDX-License-Identifier: AGPL-3.0-or-later
// Garde anti-aspiration — `node --test site/worker/garde.test.ts` (aussi lancé par
// engine/tests/test_garde_worker.py, donc par `make test` avant chaque déploiement).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ETAT_VIDE, HEURE, JOUR, MINUTE, siteDe, decider, dureeBlocage, moteurVerifie, type Etat } from "./garde.ts";

// n sites DISTINCTS (s0, s1…) consultés à `pas` d'intervalle.
function serie(n: number, depart: number, pas: number, etat: Etat = ETAT_VIDE, prefixe = "s") {
  let e = etat;
  const verdicts = [];
  for (let i = 0; i < n; i++) {
    const v = decider(e, `${prefixe}${i}`, depart + i * pas);
    e = v.etat;
    verdicts.push(v.ok);
  }
  return { e, verdicts };
}

const RANGS: Record<string, string[]> = { carte: ["fr-a", "de-b", "nl-c"], veille: ["fr-projet-x"] };
const resoudre = (liste: "carte" | "veille", t: string) => RANGS[liste][Number(t)] ?? null;
const cle = (chemin: string, method = "GET") => siteDe(method, new URL("https://scoremydatacenter.org" + chemin), resoudre);

test("un lecteur ordinaire (15 sites dans l'heure) ne voit jamais le mur", () => {
  const { verdicts } = serie(15, 0, 3 * MINUTE);
  assert.ok(verdicts.every(Boolean));
});

test("le 16e site distinct de l'heure est refusé, 30 minutes", () => {
  const { e, verdicts } = serie(15, 0, 10_000);
  assert.ok(verdicts.every(Boolean));
  const v = decider(e, "s15", 15 * 10_000);
  assert.equal(v.ok, false);
  assert.equal(!v.ok && v.reessayerDans, 30 * MINUTE);
});

test("le 31e site distinct de la journée est refusé même à rythme lent", () => {
  const { e, verdicts } = serie(30, 0, 5 * MINUTE); // 12/h, 30 en 2 h 30
  assert.ok(verdicts.every(Boolean));
  assert.equal(decider(e, "s30", 30 * 5 * MINUTE).ok, false);
});

test("revoir un site déjà compté ne coûte rien", () => {
  let { e } = serie(15, 0, 1000);
  for (let i = 0; i < 40; i++) {
    const v = decider(e, `s${i % 15}`, 20_000 + i * 1000);
    assert.equal(v.ok, true);
    e = v.etat;
  }
  assert.equal(Object.keys(e.vus).length, 15);
});

test("fiche, portrait, détail carte et toutes les langues d'un même site = 1 unité", () => {
  const chemins = ["/dc/fr-a/", "/fr/dc/fr-a/", "/fr/dc/fr-a/portrait/", "/nl/dc/fr-a/portret/", "/de/dc/fr-a/portraet/", "/de/dc/fr-a/", "/dc/fr-a/technique/", "/api/carte/site?t=0", "/api/carte/site/?id=fr-a"];
  const cles = new Set(chemins.map((c) => cle(c)));
  assert.deepEqual([...cles], ["fr-a"]);
  let e = ETAT_VIDE;
  for (const c of chemins) e = decider(e, cle(c)!, 0).etat;
  assert.equal(Object.keys(e.vus).length, 1);
});

test("toute langue est comptée : DE et NL, page et portrait", () => {
  assert.equal(cle("/de/dc/de-x/"), "de-x");
  assert.equal(cle("/de/dc/de-x/portraet/"), "de-x");
  assert.equal(cle("/nl/dc/nl-y/portret/"), "nl-y");
  assert.equal(cle("/es/dc/es-z/"), "es-z"); // une langue à venir naît sous le garde
});

test("le blocage double à chaque récidive, plafonné à 7 jours", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(dureeBlocage), [30, 60, 120, 240, 480].map((m) => m * MINUTE));
  assert.equal(dureeBlocage(30), 7 * JOUR);
  // Le quota du JOUR plein (30 sites à 12/h), chaque retour sur un site NOUVEAU récidive.
  let { e, verdicts } = serie(30, 0, 5 * MINUTE);
  assert.ok(verdicts.every(Boolean));
  let t = 30 * 5 * MINUTE;
  const durees = [];
  for (let i = 0; i < 4; i++) {
    const v = decider(e, `n${i}`, t);
    assert.equal(v.ok, false);
    if (!v.ok) { durees.push(v.reessayerDans); t += v.reessayerDans; }
    e = v.etat;
  }
  assert.deepEqual(durees, [30, 60, 120, 240].map((m) => m * MINUTE));
});

test("pendant un blocage, chaque requête est refusée sans l'allonger — même un site déjà vu", () => {
  const { e } = serie(16, 0, 1000);
  const v1 = decider(e, "s0", 25_000);
  const v2 = decider(v1.etat, "s1", 26_000);
  assert.equal(v1.ok, false);
  assert.equal(v2.ok, false);
  assert.equal(v2.etat.recidives, 1);
});

test("7 jours sans récidive remettent le compteur à zéro", () => {
  const { e } = serie(16, 0, 1000); // récidive 1
  const v = decider(e, "nouveau", 8 * JOUR);
  assert.equal(v.ok, true);
  assert.equal(v.etat.recidives, 0);
});

test("un état v1 (hits) repart à zéro sans planter", () => {
  const v1 = { hits: { fiche: [1, 2, 3] }, recidives: 0, derniereRecidive: 0, bloqueJusqua: 0 } as unknown as Etat;
  const v = decider(v1, "s0", 10);
  assert.equal(v.ok, true);
  assert.deepEqual(Object.keys(v.etat.vus), ["s0"]);
});

test("seuls les sites sont comptés", () => {
  assert.equal(cle("/api/veille/site/?t=0"), "fr-projet-x");
  for (const p of ["/", "/fr/", "/fr/carte/", "/fr/methodologie/", "/fr/dc/", "/api/carte/voisins", "/fr/dc/x", "/api/carte/site?t=99", "/api/carte/site"]) {
    assert.equal(cle(p), null, p);
  }
  assert.equal(cle("/fr/dc/x/", "HEAD"), null);
});

test("un moteur se prouve, il ne se déclare pas", () => {
  assert.ok(moteurVerifie("Mozilla/5.0 (compatible; Googlebot/2.1)", { asn: 15169 }));
  assert.ok(moteurVerifie("bingbot/2.0", { asn: 8075 }));
  assert.ok(moteurVerifie("x", { verifiedBotCategory: "Search Engine Crawler" }));
  assert.equal(moteurVerifie("Mozilla/5.0 (compatible; Googlebot/2.1)", { asn: 14061 }), false);
  assert.equal(moteurVerifie("python-requests/2.31", { asn: 15169 }), false);
});
