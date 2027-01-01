# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""indices.json + indices_history.json — country SITE index (brief 2026-07-18/19).

The five laws, encoded:
1. kind is ALWAYS "site_index" (an operator index will be a distinct artifact).
2. A country grade never travels without its documentation; the ONLY floor is
   n >= 5 published site scores (documentation is displayed, never a filter).
3. The A-25 reserve lives INSIDE the aggregation: score >= 80 with no
   third-party verification anywhere in the country -> grade B,
   reserved_from "A", real score kept. Never a display-time patch.
   🔴 AND no country A while none of its SITES carries a published A
   (Franck 2026-12-03). One verified site used to lift the reserve for the
   whole country: Switzerland went A on 2026-11-16 because ONE fiche
   (Infomaniak D4, itself B 79.1) got third-party pieces, while its 56 other
   sites were weakly documented and the corpus had 0 site graded A. A
   country cannot be graded better than every one of its sites.
4. equal_weight is the default; mw_weighted is emitted ONLY where local MW
   labels exist (>= 5 sites with known MW), always NEXT TO equal_weight;
   sensitivity_delta stays null until the run-1 estimator exists.
5. Editorial labels are {fr, en} objects and always say SITE.
6. The perimeter is stated, never hidden: every published site score enters
   the mean (announced sites included — the site score measures the
   territory); n_operational / n_announced are emitted for the footer.

History (§1 bis): append-only; an index EVENT is only a grade change, a
reserve flip, an eligibility flip, or a new country. The continuous score
drifts at every build and lives in indices.json, never in the history.
Deterministic: dates come from the corpus (its freshest source access date),
never from a clock — two builds on the same corpus emit identical bytes
(golden + idempotence gates).
"""

import json
from pathlib import Path

from collections import Counter

SCHEMA_VERSION = "1.0"
MIN_N = 5
DOC_BANDS = [(0.75, "solide"), (0.5, "moyenne"), (0.0, "faible")]
LABELS = {
    "title": {"fr": "Indice SITE — ce que les territoires offrent",
              "en": "SITE index — what the territories offer", "nl": "SITE-index — wat de gebieden te bieden hebben", "de": "STANDORT-Index – was die Regionen bieten", "es": "Índice SITE — lo que ofrecen los territorios"},
}

_PIPELINE_STATUSES = ("announced", "permitting", "under_construction")


def _corpus_date(sites: list[dict]) -> str | None:
    # The corpus's freshest information date — MAX over BOTH score_history and
    # source.accessed (their UNION), never one-or-the-other. The old
    # "score_history else accessed" short-circuited on a handful of scored FR
    # DCs (dated 2026-07-19) and ignored 5900+ sources freshly accessed on
    # 2026-07-21 when a new country batch landed — dating the whole index two
    # days stale. Deterministic (still corpus-derived, no clock); golden safe.
    dates = [e.get("date") for dc in sites for e in dc.get("score_history", []) if e.get("date")]
    dates += [src["accessed"] for dc in sites for entry in dc["indicators"]
              if isinstance((src := entry.get("source")), dict) and src.get("accessed")]
    return max(dates) if dates else None


def _grade_for(score: float, thresholds: list[dict]) -> str:
    for t in sorted(thresholds, key=lambda x: -x["min"]):
        if score >= t["min"]:
            return t["grade"]
    return thresholds[-1]["grade"]


def _doc_band(median: float) -> str:
    for floor, band in DOC_BANDS:
        if median >= floor:
            return band
    return "faible"


def _median(values: list[float]) -> float:
    s = sorted(values)
    n = len(s)
    mid = n // 2
    return round(s[mid] if n % 2 else (s[mid - 1] + s[mid]) / 2, 3)


def _country_has_verification(sites: list[dict]) -> bool:
    """A-25: third-party operational proof anywhere in the country."""
    return any(entry.get("verification_source")
               for dc in sites for entry in dc["indicators"])


# --- Porte 1 : dire CE QU'ON A MESURÉ, jamais CE QUE ÇA A NOTÉ -------------------------
# Constat qui a rendu ceci nécessaire : notre classement pénalisait les pays qui DOCUMENTENT.
# La France a Caparéseau, donc elle est notée sur la saturation de son réseau — 325 sites sur
# 407 sur un poste saturé, score médian 0 — pendant que l'Allemagne, faute de source
# équivalente, y échappe. Résultat : la France, meilleur mix carbone d'Europe (E1 = 100),
# était classée sous l'Allemagne (E1 = 30). On publiait un classement qui punit la
# transparence.
#
# La couverture s'affiche donc en BANDES de quatre niveaux, jamais en fraction ni en score :
# grossier EXPRÈS, pour rester non inversible (une bande + le grade public + les poids
# publics ne permettent pas de remonter aux sous-scores). L6/L7 sont exclus de la base —
# jamais peuplés, et les compter rendrait la mesure circulaire.
CONTESTATION_EXCLUDED = ("L6", "L7")   # contestation & élus : jamais peuplés, et circulaires
_COVERAGE_BANDS = ((0.85, "complet"), (0.5, "partiel"), (0.0, "mince"))


def _base_by_pillar(methodology: dict) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for ind in methodology.get("indicators") or []:
        if ind.get("block") == "base" and ind["id"] not in CONTESTATION_EXCLUDED:
            out.setdefault(ind["pillar"], []).append(ind["id"])
    return out


def _coverage_by_pillar(sites: list[dict], methodology: dict) -> dict[str, str | None]:
    """Part moyenne des indicateurs de BASE renseignés, par pilier, rendue en bande."""
    base = _base_by_pillar(methodology)
    out: dict[str, str | None] = {}
    for pillar in (p["id"] for p in methodology.get("pillars") or []):
        ids = base.get(pillar)
        if not ids:            # pilier sans socle mesurable (transparence = project)
            out[pillar] = None
            continue
        ratios = []
        for dc in sites:
            present = {i["id"] for i in dc["indicators"] if i.get("value") is not None}
            ratios.append(sum(1 for k in ids if k in present) / len(ids))
        mean = sum(ratios) / len(ratios) if ratios else 0.0
        out[pillar] = next((label for floor, label in _COVERAGE_BANDS if mean >= floor and mean > 0),
                           "absent")
    return out


def build_indices(datacenters: dict[str, dict], methodology: dict,
                  results: dict[str, dict], scores_bas: dict[str, float] | None = None,
                  scores_haut: dict[str, float] | None = None) -> dict:
    """The site_index artifact — computed by the ENGINE at build, never front-side.

    `scores_bas` : fiches en fourchette de localité (engine/locality.py). Elles n'ont pas de
    score publié ; elles entrent dans la moyenne par leur combinaison la plus sévère — la
    lettre basse, décision Franck 2026-12-31. Jamais exclues en silence.

    FOURCHETTE PAYS (Franck, 2026-12-31) : avec `scores_haut`, l'indice est calculé une
    seconde fois, ces fiches à leur meilleure position possible. Si la lettre diffère, le
    pays publie la fourchette (`locality_band`) ; il reste CLASSÉ sur la lettre basse
    (`grade`/`score`), comme les fiches.
    """
    scores_bas = scores_bas or {}
    scores_haut = scores_haut or {}

    def _score(dc: dict, r: dict):
        s = r["grades"]["site"].get("score")
        return s if isinstance(s, (int, float)) else scores_bas.get(dc["id"])
    thresholds = methodology["grade_thresholds"]
    sites = [dc for dc_id, dc in sorted(datacenters.items()) if not dc_id.startswith("zz-")]
    by_country: dict[str, list[dict]] = {}
    for dc in sites:
        by_country.setdefault(dc["identity"]["country"], []).append(dc)

    countries: dict[str, dict] = {}
    for cc, c_sites in sorted(by_country.items()):
        scored = [(dc, results[dc["id"]]) for dc in c_sites if dc["id"] in results]
        published = [(dc, r) for dc, r in scored if isinstance(_score(dc, r), (int, float))]
        n = len(published)
        if n < MIN_N:
            # Law 2: below the floor, no mean is a mean — no score is emitted.
            countries[cc] = {"n": n, "eligible": False}
            continue

        scores = [_score(dc, r) for dc, r in published]
        score = round(sum(scores) / n, 1)
        grade = _grade_for(score, thresholds)
        reserved_from = None
        site_a = any(r["grades"]["site"].get("grade") == "A" for _, r in published)
        if grade == "A" and not (_country_has_verification(c_sites) and site_a):
            # Law 3 — the A-25 reserve INSIDE the aggregation, never at display.
            grade, reserved_from = "B", "A"

        n_loc = sum(1 for dc, _ in published if dc["id"] in scores_haut)
        band = None
        if n_loc:
            haut = [scores_haut.get(dc["id"], s) if dc["id"] in scores_haut else s
                    for (dc, _), s in zip(published, scores)]
            grade_high = _grade_for(round(sum(haut) / n, 1), thresholds)
            if grade_high == "A" and not (_country_has_verification(c_sites) and site_a):
                grade_high = "B"  # Law 3 vaut pour la borne haute aussi.
            if grade_high != grade:
                band = {"low": grade, "high": grade_high, "band": f"{grade_high}–{grade}",
                        "n_locality": n_loc}

        # « doc site » = the SITE-axis documentation score (grades.site.
        # documentation.score), NOT the global documentary confidence — the
        # §1 ter reconciliation gate caught exactly this divergence on run 1.
        doc_median = _median([r["grades"]["site"]["documentation"]["score"] for _, r in published])
        statuses = Counter(dc["identity"]["project_status"] for dc, _ in published)

        entry = {
            "n": n,
            "aggregation": "equal_weight",
            "score": score,
            "grade": grade,
            "reserved_from": reserved_from,
            "documentation": {"median": doc_median, "band": _doc_band(doc_median)},
            "coverage_by_pillar": _coverage_by_pillar([dc for dc, _ in published], methodology),
            "eligible": True,
            "n_operational": statuses.get("operational", 0),
            "n_announced": sum(statuses.get(s, 0) for s in _PIPELINE_STATUSES),
            **({"locality_band": band} if band else {}),
        }

        mw_pairs = [(dc["identity"]["power_mw"], _score(dc, r))
                    for dc, r in published
                    if isinstance(dc["identity"].get("power_mw"), (int, float))
                    and dc["identity"]["power_mw"] > 0]
        if len(mw_pairs) >= MIN_N:
            total_mw = sum(mw for mw, _ in mw_pairs)
            entry["mw_weighted"] = {
                "score": round(sum(mw * sc for mw, sc in mw_pairs) / total_mw, 1),
                "n_mw_known": len(mw_pairs),
                "sensitivity_delta": None,  # run-1 estimator (separate brief)
            }
        countries[cc] = entry

    return {
        "schema_version": SCHEMA_VERSION,
        "kind": "site_index",
        "labels": LABELS,
        "methodology_version": methodology["version"],
        # Deterministic: the corpus's own date, never a build clock (golden +
        # §1 bis idempotence gates would both break on now()).
        "computed_at": _corpus_date(sites),
        "credit": "scoremydatacenter.org · data: licence by source (ODbL, Licence Ouverte…) · methodology CC BY-SA 4.0",
        "countries": countries,
    }


def _state_of(entry: dict) -> dict:
    return {
        "grade": entry.get("grade"),
        "reserved_from": entry.get("reserved_from"),
        "eligible": entry.get("eligible", False),
        "band": (entry.get("locality_band") or {}).get("band"),
    }


def update_history(indices: dict, history_path: Path) -> list[dict]:
    """Append-only §1 bis: one event per REAL move (grade change, reserve flip,
    eligibility flip, new country). Same corpus twice -> identical file."""
    history: list[dict] = []
    if history_path.is_file():
        history = json.loads(history_path.read_text())

    last: dict[str, dict] = {}
    known: set[str] = set()
    for ev in history:
        known.add(ev["country"])
        last[ev["country"]] = ev["to"]

    date = indices["computed_at"]
    events: list[dict] = []
    for cc, entry in sorted(indices["countries"].items()):
        now = _state_of(entry)
        to = {**now, "score": entry.get("score"), "n": entry["n"]}
        if cc not in known:
            events.append({"country": cc, "date": date, "event": "new_country",
                           "from": {"grade": None}, "to": to, "cause": "first_publication"})
            continue
        prev = last[cc]
        prev_state = {"grade": prev.get("grade"), "reserved_from": prev.get("reserved_from"),
                      "eligible": prev.get("eligible", False), "band": prev.get("band")}
        if prev_state == now:
            continue
        if prev_state["eligible"] != now["eligible"]:
            event = "eligibility_change"
        elif prev_state["grade"] != now["grade"]:
            event = "grade_change"
        elif prev_state["band"] != now["band"]:
            event = "band_change"
        else:
            event = "reserve_change"
        events.append({"country": cc, "date": date, "event": event,
                       "from": prev_state, "to": to, "cause": "recompute"})

    return history + events
