// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// One OG card PER COUNTRY (« La France note C — indice site », brief §2.1).
// Byte-stable between index events (§1 bis): every figure on the card comes
// from the country's LAST EVENT in indices_history.json (grade, score, n,
// date) — never from the continuous score that drifts at every build. The
// reading insert is part of the card (non-detachable, amendement 2026-07-19):
// « notes de SITES » ships on every rendering surface, OG included.
import type { APIRoute } from "astro";
import { Resvg } from "@resvg/resvg-js";
import { join } from "node:path";
import indicesData from "../../../../public/data/indices.json";
import historyData from "../../../../public/data/indices_history.json";
import { COUNTRY_NAMES } from "../../../config/indices";
import { LANGUES_DECLAREES, dateCourte, nombreDecimal, type LangueDeclaree } from "../../../content/langues";
import { etiquetteDoc } from "../../../content/documentation";
import { editionOuverte } from "../../../config/previz";

// 🔴 TOUTES LES LANGUES DONT L'ÉDITION EST OUVERTE (2026-12-03). La carte n'existait qu'en fr
// et en : `IndicesPage` annonçait pourtant `/og/indices/nl-xx.png` en og:image sur chaque page
// néerlandaise — une image qui n'a jamais été construite. Une langue en préparation n'a sa
// carte que derrière le même portillon que ses pages (`editionOuverte`).
type Lang = LangueDeclaree;
const INDICES = indicesData as any;
const HISTORY = historyData as any[];

const fontDir = join(process.cwd(), "src/og/fonts");
const FONT_FILES = ["chivo-900.ttf", "chivo-700.ttf", "chivo-mono-400.ttf", "chivo-mono-600.ttf"].map((f) => join(fontDir, f));

const esc = (s: any) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

const GRADE_FILL: Record<string, string> = {
  A: "#0B7A4B", B: "#6FA032", C: "#DFA918", D: "#CF6A1C", E: "#BF3B21",
};

const BRAND_ICON = `<g transform="translate(64,56) scale(0.71875)">
  <rect width="64" height="64" rx="14" fill="#1b3a5c"/>
  <rect x="10" y="20" width="10" height="26" rx="2.5" fill="#fff" opacity="0.85"/>
  <rect x="44" y="20" width="10" height="26" rx="2.5" fill="#fff" opacity="0.85"/>
  <rect x="23" y="12" width="18" height="34" rx="3" fill="#fff"/>
  <rect x="27" y="18" width="10" height="2.5" rx="1.25" fill="#102A43"/><rect x="27" y="25" width="10" height="2.5" rx="1.25" fill="#102A43"/>
  <rect x="27" y="32" width="10" height="2.5" rx="1.25" fill="#102A43"/><rect x="27" y="39" width="10" height="2.5" rx="1.25" fill="#102A43"/>
  <rect x="11" y="50" width="7.2" height="5" rx="1.8" fill="#0B7A4B"/><rect x="19.7" y="50" width="7.2" height="5" rx="1.8" fill="#6FA032"/>
  <rect x="28.4" y="50" width="7.2" height="5" rx="1.8" fill="#DFA918"/><rect x="37.1" y="50" width="7.2" height="5" rx="1.8" fill="#CF6A1C"/>
  <rect x="45.8" y="50" width="7.2" height="5" rx="1.8" fill="#BF3B21"/>
</g>`;

const T = {
  fr: {
    kicker: "indice site par pays",
    notes: (name: string, grade: string) => `${name} note ${grade} — indice site`,
    reserved: "A réservé — sans exploitation vérifiée dans le pays (A-25)",
    veille: (name: string) => `${name} — en veille`,
    veilleSub: (n: number) => `n = ${n} < 5 sites notés : moyenne non calculée`,
    insert: ["Cet indice agrège les notes de SITES (réseau, eau, foncier, risques).",
             "Il ne note ni les opérateurs ni la conduite des projets."],
    asOf: "indice au",
    methodo: "méthodo",
    chipReserve: "B · A réservé",
  },
  en: {
    kicker: "country site index",
    notes: (name: string, grade: string) => `${name} grades ${grade} — site index`,
    reserved: "A reserved — no verified operations in the country (A-25)",
    veille: (name: string) => `${name} — on watch`,
    veilleSub: (n: number) => `n = ${n} < 5 scored sites: no mean computed`,
    insert: ["This index aggregates SITE grades (grid, water, land, hazards).",
             "It grades neither operators nor how projects are run."],
    asOf: "index as of",
    methodo: "methodology",
    chipReserve: "B · A reserved",
  },
  nl: {
    kicker: "SITE-index per land",
    notes: (name: string, grade: string) => `${name} krijgt ${grade} — SITE-index`,
    reserved: "A voorbehouden — geen geverifieerde exploitatie in het land (A-25)",
    veille: (name: string) => `${name} — gevolgd`,
    veilleSub: (n: number) => `n = ${n} < 5 beoordeelde sites: geen gemiddelde berekend`,
    insert: ["Deze index bundelt de SITE-cijfers (net, water, grond, risico's).",
             "Hij beoordeelt niet de exploitanten en evenmin hoe projecten worden gevoerd."],
    asOf: "index per",
    methodo: "methodologie",
    chipReserve: "B · A voorbehouden",
  },
  de: {
    kicker: "STANDORT-Index pro Land",
    notes: (name: string, grade: string) => `${name}: Bewertung ${grade} – STANDORT-Index`,
    reserved: "A nur mit Betriebsnachweis – kein geprüfter Betrieb im Land (A-25)",
    veille: (name: string) => `${name} – in Beobachtung`,
    veilleSub: (n: number) => `n = ${n} bewertete Standorte (< 5): kein Mittelwert berechnet`,
    insert: ["Dieser Index fasst die Bewertungen von STANDORTEN zusammen (Netz, Wasser, Fläche, Risiken).",
             "Er bewertet weder die Betreiber noch das Vorgehen bei den Projekten."],
    asOf: "Index zum",
    methodo: "Methodik",
    chipReserve: "B · A nur mit Nachweis",
  },
  es: {
    kicker: "índice de emplazamiento por país",
    notes: (name: string, grade: string) => `${name}: calificación ${grade} — índice de emplazamiento`,
    reserved: "A reservada — sin explotación verificada en el país (A-25)",
    veille: (name: string) => `${name} — en seguimiento`,
    veilleSub: (n: number) => `n = ${n} emplazamientos calificados (< 5): media no calculada`,
    insert: ["Este índice agrega las calificaciones de EMPLAZAMIENTOS (red, agua, suelo, riesgos).",
             "No califica ni a los operadores ni la conducta de los proyectos."],
    asOf: "índice a",
    methodo: "metodología",
    chipReserve: "B · A reservada",
  },
};

function lastEvent(iso: string) {
  let ev = null;
  for (const e of HISTORY) if (e.country === iso) ev = e;
  return ev;
}

function card(lang: Lang, iso: string): string {
  const t = T[lang];
  const entry = INDICES.countries[iso];
  const ev = lastEvent(iso);
  const name = (COUNTRY_NAMES as any)[iso]?.[lang] ?? iso;
  const dfmt = (d: string) => dateCourte(lang, d);
  // §1 bis: figures FROM THE EVENT — the card only changes when the country moves.
  const evDate = ev ? dfmt(ev.date) : "";
  // Fourchette pays (Franck 2026-12-31) : la carte dit « D–E », sans score.
  const grade = ev?.to?.band ?? ev?.to?.grade ?? null;
  const enFourchette = !!ev?.to?.band;
  const score = ev?.to?.score ?? null;
  const n = ev?.to?.n ?? entry?.n ?? 0;
  const scoreTxt = score === null ? "" : nombreDecimal(lang, score);
  const reserved = entry?.reserved_from === "A";
  const doc = entry?.documentation;

  const title = grade ? t.notes(name, grade) : t.veille(name);
  const docTxt = doc ? ` · ${etiquetteDoc(lang, doc.band)}` : "";
  const sub = grade
    ? (reserved ? t.reserved : enFourchette ? `n = ${n}${docTxt}` : `${scoreTxt} / 100 · n = ${n}${docTxt}`)
    : t.veilleSub(n);
  const sub2 = grade && reserved ? `${scoreTxt} / 100 · n = ${n}${docTxt}` : null;
  const [hiG, loG] = enFourchette ? grade.split("–") : [grade, grade];
  const fill = grade ? GRADE_FILL[loG] : "#3a5474";
  const letter = grade ?? "–";

  const meta = [`${t.asOf} ${evDate}`, `${t.methodo} v${INDICES.methodology_version}`]
    .filter(Boolean).join(" · ");

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#102A43"/>
  ${BRAND_ICON}
  <text x="124" y="78" font-family="Chivo" font-weight="700" font-size="24" fill="#fff">Score<tspan fill="#8FA6C2">My</tspan>DataCenter</text>
  <text x="124" y="98" font-family="Chivo Mono" font-size="13" fill="#8fa6c2">${esc(t.kicker)}</text>

  <rect x="64" y="170" width="240" height="240" rx="36" fill="${fill}"/>
  ${enFourchette ? `<path d="M100 170 H184 V410 H100 A36 36 0 0 1 64 374 V206 A36 36 0 0 1 100 170 Z" fill="${GRADE_FILL[hiG]}"/>` : ""}
  <text x="184" y="${enFourchette ? 330 : 352}" font-family="Chivo" font-weight="900" font-size="${enFourchette ? 110 : 180}" fill="#ffffff" text-anchor="middle">${esc(letter)}</text>
  ${reserved ? `<rect x="64" y="418" width="240" height="34" rx="17" fill="#1b3a5c" stroke="#3a5474"/>
  <text x="184" y="441" font-family="Chivo Mono" font-weight="600" font-size="16" fill="#c6d3e2" text-anchor="middle">${esc(t.chipReserve)}</text>` : ""}

  <text x="352" y="252" font-family="Chivo" font-weight="900" font-size="${Math.min(52, Math.floor(784 / (title.length * 0.62)))}" fill="#ffffff">${esc(title)}</text>
  <text x="352" y="308" font-family="Chivo" font-weight="700" font-size="28" fill="#e7edf5">${esc(sub)}</text>
  ${sub2 ? `<text x="352" y="350" font-family="Chivo" font-weight="700" font-size="24" fill="#c6d3e2">${esc(sub2)}</text>` : ""}

  <text x="352" y="430" font-family="Chivo" font-size="21" fill="#8fa6c2">${esc(t.insert[0])}</text>
  <text x="352" y="460" font-family="Chivo" font-size="21" fill="#8fa6c2">${esc(t.insert[1])}</text>

  <line x1="64" y1="546" x2="1136" y2="546" stroke="#ffffff" stroke-opacity="0.14"/>
  <text x="64" y="580" font-family="Chivo Mono" font-size="15" fill="#8fa6c2">${esc(meta)}</text>
  <text x="1136" y="580" font-family="Chivo Mono" font-size="15" fill="#8fa6c2" text-anchor="end">scoremydatacenter.org</text>
</svg>`;
}

export function getStaticPaths() {
  const paths: { params: { key: string }; props: { lang: Lang; iso: string } }[] = [];
  for (const lang of LANGUES_DECLAREES.filter(editionOuverte) as Lang[]) {
    for (const iso of Object.keys(INDICES.countries)) {
      paths.push({ params: { key: `${lang}-${iso.toLowerCase()}` }, props: { lang, iso } });
    }
  }
  return paths;
}

export const GET: APIRoute = ({ props }) => {
  const { lang, iso } = props as { lang: Lang; iso: string };
  const png = new Resvg(card(lang, iso), {
    fitTo: { mode: "width", value: 1200 },
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: "Chivo" },
  }).render().asPng();
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
};
