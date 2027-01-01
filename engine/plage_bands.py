# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Coverage-plage bands — the SINGLE shared band-tightening util (« one way to run »).

A *provisional* data center (announced/permitting) has many BASE indicators still
missing. Instead of a false-precision single letter, we express its grade as a
COVERAGE PLAGE: the interval the site grade could take given what is NOT yet known.

  - Manski (partial-identification) bounds: fill every missing BASE indicator at its
    WORST vs BEST achievable sub-score → [worst, best]. Width == coverage, by construction.
  - kNN tightening: replace an indicator's theoretical [min,max] by the empirical
    [p10,p90] among the k nearest already-scored neighbours that HAVE it (same country
    first). Fallback to theoretical when < 3 usable neighbours (never fabricate precision).
  - Status floor: a provisional plage never shows narrower than an irreducible width.

⚠️ FIREWALL — THIS IS NOT PART OF THE PUBLISHED GRADE PATH.
`score_datacenter` and `build_prod_artifacts` must NEVER import this module: a coverage
plage is a provisional/analysis object, and letting it reach a served grade would publish
a band as if it were a definitive letter. There is a guard test asserting no such import.

Non-circularity: bands are STRUCTURAL — computed from BASE indicators only, blind to
contestation (L6/L7 are treated like any other base indicator here; if they are missing
they are imputed from neighbours' *structural* values, never from contestation outcomes).

Pure functions, no I/O. Callers (study cohort, FR pipeline, onboarding) pass in a scored
reference pool + the fiche's present BASE sub-scores, and all get the SAME band.
"""

from statistics import quantiles

GRADE_ORDER = ["A", "B", "C", "D", "E"]

# Lifecycle statuses that MAY be served with a provisional band (« en veille, provisoire »).
# An operational fiche is NEVER one of these: its published grade is the DEFINITIVE letter
# from score_datacenter, and a coverage band must never replace or shadow it.
PIPELINE_STATUSES = frozenset({"announced", "permitting", "under_construction"})

# Irreducible provisional width by lifecycle status (points on 0-100). Even fully
# "declared", an announced project can still change design/operator/cooling.
STATUS_FLOOR = {"announced": 18.0, "permitting": 12.0, "under_construction": 7.0}
_DEFAULT_FLOOR = 12.0

# Contestation-adjacent BASE indicators: L6 « niveau de contestation observé », L7
# « position des élus ». They sit in the base block but are kept UNPOPULATED across the
# corpus (non-circularity invariant, engine/tests/test_noncircularity.py), so the live
# SITE grade renormalizes them away. The coverage band must represent the SAME quantity
# as that published grade — L6/L7-BLIND — so a missing L6/L7 is renormalized away here
# too, NEVER swung to its extremes. Swinging them would (1) make the band encode a
# "contestation could be anything" uncertainty (circular) and (2) measure a different
# quantity than the grade. This keeps every band STRUCTURAL.
CONTESTATION_ADJACENT = frozenset({"L6", "L7"})


# ------------------------------------------------- applicabilité PAR PAYS (primitive)
# Généralisation de l'aveuglement L6/L7 ci-dessus. Un indicateur peut être NON APPLICABLE
# dans un pays — pas « pas encore collecté », mais « il n'existe aucune donnée à collecter
# ici ». Exemple fondateur : la raccordabilité à un réseau de chaleur (E6) se dérive d'un
# jeu national français ; hors de France, il n'y a rien à mesurer, et il n'y aura rien tant
# qu'un équivalent n'existe pas.
#
# La distinction est décisive pour la BANDE, et seulement pour elle :
#   · NON APPLICABLE  → renormalisé, exactement comme L6/L7. Ce n'est pas une incertitude.
#   · APPLICABLE mais non collecté → continue de swinguer. C'est un vrai trou, et la plage
#     doit s'élargir : on ne sait pas, et on le dit.
# Confondre les deux ferait porter à l'Allemagne une incertitude qu'elle ne pourra JAMAIS
# combler, donc une plage large à perpétuité — le défaut qu'on a failli introduire.
#
# CONTESTATION_ADJACENT devient un cas particulier : non applicable PARTOUT, pour
# non-circularité. Un seul mécanisme, un seul invariant.
#
# La carte est DÉCLARATIVE (méthodologie, jamais déduite des données) : un indicateur
# absent du corpus d'un pays ne doit pas devenir « non applicable » tout seul, sinon on
# blanchirait nos propres trous de collecte en les rebaptisant. Tenue par R&D.
def _not_applicable(country: str | None, methodology: dict) -> frozenset[str]:
    """Indicateurs de base non applicables dans ce pays — renormalisés, jamais swingués."""
    declared = (methodology.get("applicability") or {})
    out = set(CONTESTATION_ADJACENT)
    for iid, spec in declared.items():
        only = spec.get("countries_only") if isinstance(spec, dict) else None
        if only and country not in only:
            out.add(iid)
    return frozenset(out)


# ---------------------------------------------------------------- methodology helpers
def base_definitions(methodology: dict) -> list[dict]:
    """The MVP BASE-block indicator definitions (the site-grade inputs)."""
    return [i for i in methodology["indicators"] if i.get("mvp") and i.get("block") == "base"]


def _pillar_weights(methodology: dict) -> dict[str, float]:
    return {p["id"]: p["weight"] for p in methodology["pillars"]}


def grade_of(score: float, methodology: dict) -> str:
    thresholds = sorted(methodology["grade_thresholds"], key=lambda t: t["min"], reverse=True)
    r = round(score, 1)
    return next(t["grade"] for t in thresholds if r >= t["min"])


def extreme_subscores(defn: dict) -> tuple[float, float]:
    """(worst, best) achievable normalized sub-score for one indicator, from its scale.
    Bounds the numeric score, not the published letter (A-25 reserve handled downstream)."""
    norm = defn["normalization"]
    t = norm["type"]
    if t == "categorical":
        vals = list(norm["categories"].values())
        return float(min(vals)), float(max(vals))
    if t == "thresholds":
        vals = [s["score"] for s in norm["thresholds"]]
        return float(min(vals)), float(max(vals))
    if t in ("bounded_linear", "log_linear"):
        # log_linear est ÉCRÊTÉ aux deux bornes par construction (voir engine.normalize) :
        # 0 et 100 sont donc atteints exactement, pas approchés. Rien de la largeur de bande
        # ne change pour L2 — ses paliers donnaient déjà (0, 100).
        #
        # 🔴 CE POINT A FAILLI PASSER (2026-11-08). Le barème `log_linear` a été câblé dans le
        # dispatcher de `normalize.py` ; ICI vit un SECOND aiguillage sur le même ensemble de
        # types, et il ne le connaissait pas. La bande provisoire levait sur les 3 339 fiches —
        # le build s'arrêtait, donc rien de faux ne partait, mais rien ne partait non plus.
        # Deux aiguillages sur la même énumération, c'est la même liste à deux endroits : le
        # test `test_la_bande_connait_tous_les_baremes_du_schema` part désormais du SCHÉMA,
        # qui est la seule liste, et refuse qu'un type déclaré manque ici.
        return 0.0, 100.0
    raise ValueError(f"plage_bands: unexpected base normalization {t!r} on {defn['id']}")


# ---------------------------------------------------------------- aggregation (base only)
def site_score_from_subscores(scored: dict[str, float], methodology: dict) -> float:
    """Replicate the engine's two-level weighted mean over the BASE block, given an
    explicit {indicator_id: sub-score} dict (every base id present)."""
    pw = _pillar_weights(methodology)
    base = base_definitions(methodology)
    pillar: dict[str, float] = {}
    for p in pw:
        pairs = [(d["weight_in_pillar"], scored[d["id"]]) for d in base
                 if d["pillar"] == p and d["id"] in scored and scored[d["id"]] is not None]
        if pairs:
            tw = sum(w for w, _ in pairs)
            pillar[p] = sum(w * s for w, s in pairs) / tw
    if not pillar:
        return 0.0
    tpw = sum(pw[p] for p in pillar)
    return sum(pw[p] * s for p, s in pillar.items()) / tpw


# ---------------------------------------------------------------- reference pool + kNN band
def build_reference_pool(scored_fiches) -> dict[str, list]:
    """Bucket already-scored fiches by country for neighbour search.

    `scored_fiches` = iterable of dicts {"country": str, "present": {base_id: sub-score}}.
    Returns {country: [present_dict, ...]}. Present = the fiche's observed BASE sub-scores.
    """
    by_country: dict[str, list] = {}
    for r in scored_fiches:
        by_country.setdefault(r.get("country"), []).append(r["present"])
    return by_country


def _neighbour_values(present: dict, country: str, indicator_id: str,
                      pool: dict[str, list], k: int = 8) -> list[float]:
    """The k nearest neighbours' sub-scores for `indicator_id` (same country first, else all
    with a soft country penalty). Distance = mean squared difference over shared BASE ids."""
    def usable(bucket):
        return [v for v in bucket if indicator_id in v]

    cand = usable(pool.get(country, []))
    cross = False
    if len(cand) < 3:  # widen to every country
        cand = [v for bucket in pool.values() for v in usable(bucket)]
        cross = True
    dists = []
    for v in cand:
        shared = set(present) & set(v)
        d = (sum((present[s] - v[s]) ** 2 for s in shared) / len(shared)) if shared else 1e9
        if cross:
            d += 2500.0  # ~½ a full 100-pt gap: prefer same-country evidence
        dists.append((d, v[indicator_id]))
    dists.sort(key=lambda x: x[0])
    return [s for _, s in dists[:k]]


def neighbour_band(present: dict, country: str, indicator_id: str, defn: dict,
                   pool: dict[str, list], k: int = 8) -> tuple[float, float]:
    """[p10, p90] of `indicator_id` among the k nearest neighbours that HAVE it. Falls back
    to the theoretical extreme sub-scores when fewer than 3 usable neighbours — never
    fabricates precision."""
    vals = _neighbour_values(present, country, indicator_id, pool, k)
    w_s, b_s = extreme_subscores(defn)
    if len(vals) < 3:
        return w_s, b_s
    if len(vals) >= 4:
        qs = quantiles(sorted(vals), n=10)
        return qs[0], qs[-1]
    return float(min(vals)), float(max(vals))


def knn_expected_score(present: dict, country: str, methodology: dict,
                       pool: dict[str, list], k: int = 8) -> dict:
    """🔴 INTERNAL ONLY — the kNN « espérance » (option b, Franck 2026-10-16): every missing
    STRUCTURAL base indicator is imputed at its neighbours' MEDIAN, then the site score is
    recomputed. A MODEL OUTPUT in the 1c sense (model_estimated), on named sites — it is
    NEVER served (the firewall test pins that artifacts.py does not reference it). Its one
    job today: the DIVERGENCE DETECTOR — when the renorm point (served « probable ») and this
    espérance disagree by ≥1 letter, the renormalisation is hiding something; the fiche gets
    flagged for review. Fewer than 3 usable neighbours for a gap → the gap stays ABSENT
    (renormalized away), never a fabricated midpoint."""
    base = base_definitions(methodology)
    blind = _not_applicable(country, methodology)
    scored = dict(present)
    imputed: dict[str, float] = {}
    for d in base:
        iid = d["id"]
        if iid in present or iid in blind:
            continue
        vals = _neighbour_values(present, country, iid, pool, k)
        if len(vals) >= 3:
            vals = sorted(vals)
            n = len(vals)
            med = float(vals[n // 2]) if n % 2 else (vals[n // 2 - 1] + vals[n // 2]) / 2.0
            scored[iid] = imputed[iid] = round(med, 1)
    score = site_score_from_subscores(scored, methodology)
    return {"score": round(score, 1), "grade": grade_of(score, methodology),
            "imputed": imputed, "n_imputed": len(imputed),
            "semantics": "model_estimated (1c) — interne, jamais servi"}


# ---------------------------------------------------------------- the one public entry point
def coverage_plage(present: dict, country: str, status: str, methodology: dict,
                   pool: dict[str, list] | None = None, *, tighten: bool = True) -> dict:
    """Compute the coverage plage for one fiche.

    present : {base_id: observed sub-score} for the BASE indicators actually scored.
    pool    : reference pool from build_reference_pool (required when tighten=True).
    Returns worst/best (theoretical AND kNN), the letter span, and the credibility flag
    (span <= 1 letter == a single or adjacent-letter plage). All bands are structural.
    """
    base = base_definitions(methodology)
    base_by_id = {d["id"]: d for d in base}
    missing = [d["id"] for d in base if d["id"] not in present]
    # Only STRUCTURAL gaps widen the band; contestation-adjacent gaps (L6/L7) are
    # renormalized away, exactly as the published L6/L7-blind site grade does. This is
    # what keeps the band structural and non-circular (see CONTESTATION_ADJACENT).
    blind = _not_applicable(country, methodology)
    swing = [iid for iid in missing if iid not in blind]

    def fill(mode: str, use_knn: bool) -> float:
        scored = dict(present)  # missing L6/L7 stay absent -> renormalized away by the aggregate
        for iid in swing:
            defn = base_by_id[iid]
            if use_knn and pool is not None:
                lo, hi = neighbour_band(present, country, iid, defn, pool)
            else:
                lo, hi = extreme_subscores(defn)
            scored[iid] = lo if mode == "worst" else hi
        return site_score_from_subscores(scored, methodology)

    theo_w, theo_b = fill("worst", False), fill("best", False)
    if tighten and pool is not None:
        kw, kb = fill("worst", True), fill("best", True)
    else:
        kw, kb = theo_w, theo_b

    floor = STATUS_FLOOR.get(status, _DEFAULT_FLOOR)
    if (kb - kw) < floor:
        mid = (kb + kw) / 2
        kw, kb = mid - floor / 2, mid + floor / 2
    kw, kb = max(0.0, kw), min(100.0, kb)

    def span(a, b):
        return abs(GRADE_ORDER.index(grade_of(min(100, max(0, a)), methodology)) -
                   GRADE_ORDER.index(grade_of(min(100, max(0, b)), methodology)))

    return {
        "n_present": len(present), "n_base": len(base), "n_missing": len(missing),
        "n_structural_gaps": len(swing),  # the missing indicators that actually widen the band
        "theoretical": {"worst": round(theo_w, 1), "best": round(theo_b, 1),
                        "plage": f"{grade_of(theo_w, methodology)}–{grade_of(theo_b, methodology)}",
                        "span": span(theo_w, theo_b)},
        "knn": {"worst": round(kw, 1), "best": round(kb, 1),
                "plage": f"{grade_of(kw, methodology)}–{grade_of(kb, methodology)}",
                "span": span(kw, kb)},
        "credible": span(kw, kb) <= 1,   # single or adjacent letter (<= 2 adjacent letters)
    }


# --------------------------------------------------------------- the SERVING gate
# The single decision point for what a PUBLIC artifact may show as a provisional band.
# `build_prod_artifacts` calls THIS (never coverage_plage directly) so the project-only /
# credible-only / never-operational rules live in one place and are enforced by one test.
def _structural_base(methodology: dict) -> int:
    """Collectable base indicators = base block minus contestation-adjacent (never populated).
    DERIVED from the methodology so it can't silently drift when the base set changes (it was
    hardcoded 12 = 14 minus L6/L7; adding E6 makes it 13). Global on purpose: E6 is a
    *not-collected* indicator outside France, not a *non-applicable* one, so it belongs to the
    collectable base everywhere (see _not_applicable / the applicability primitive)."""
    return sum(1 for d in base_definitions(methodology) if d["id"] not in CONTESTATION_ADJACENT)


def _coverage_confidence(n_present: int, methodology: dict) -> str:
    """Fallback confidence when the caller doesn't pass the fiche's engine confidence:
    a proxy on STRUCTURAL coverage (present / collectable base). Documented as a proxy —
    prefer the engine's own confidence.level, passed via `confidence`."""
    ratio = n_present / _structural_base(methodology)
    return "high" if ratio >= 0.75 else "medium" if ratio >= 0.5 else "low"


STADES_AVANT_RETRAIT = ("announced", "permitting", "under_construction")


def statut_de_calcul(identity: dict) -> str | None:
    """Le statut qui NOTE la fiche — distinct du statut AFFICHÉ pour `withdrawn` seulement.

    🔴 Protocole cas-témoins, amendement 22 (R&D, 2026-11-11). Une fiche refusée ou retirée se
    note comme le PROJET qu'elle était à son dernier stade documenté
    (`vintage.status_before_withdrawal`) : même bande, même plancher, même règle de lettre
    ferme ou provisoire que les fiches vivantes. Si `withdrawn` changeait le calcul, les seuls
    cas terminaux seraient mesurés autrement que les autres — un biais lié au résultat dans
    l'étude qui compare les deux. Seul l'AFFICHAGE change (bandeau, vitrine, médiane,
    classement). Sans stade antérieur valide, on rend `withdrawn` tel quel : le garde de
    validation refuse ce cas avant qu'il soit servi.
    """
    statut = identity.get("project_status")
    if statut == "withdrawn":
        avant = (identity.get("vintage") or {}).get("status_before_withdrawal")
        if avant in STADES_AVANT_RETRAIT:
            return avant
    return statut


def servable_band(status: str, present: dict, country: str, methodology: dict,
                  pool: dict | None = None, confidence: str | None = None) -> dict | None:
    """What a SERVED fiche may display as a provisional band — or None if it may not.

    Display contract for the ScoreBadge « loupe » (enforced by test_plage_bands_firewall):
      - status NOT pipeline (operational, decommissioned, …) -> None.
        An operational fiche keeps its DEFINITIVE letter from score_datacenter; a coverage
        band must never replace or shadow it. This is the hard firewall.
      - pipeline + plage WIDER than the status floor -> `{"kind": "en_attente"}`
        (données insuffisantes) — the neutral chip ScoreBadge already renders, NO letter.
      - pipeline + plage at the floor -> a provisional object carrying:
          central   : the letter of the renorm POINT (the BIG letter in the loupe)
          edges     : the endpoint letters OTHER than central, worst first (the small chips)
          adjacent  : edges[0] when there is exactly one, else None (kept for readers that
                      predate 3-letter plages; `edges` is the general form)
          provisional: True
          confidence: "low" | "medium" | "high" (the fiche's engine confidence if passed,
                      else a structural-coverage proxy)
        It carries NO bare `grade`/`grade_site` key, so it can never be slotted into
        `grades.site.grade`. It belongs in a SEPARATE served field (e.g. `provisional_band`).

    WHY THE CRITERION IS THE WIDTH AND NOT THE LETTER COUNT (Franck, 2026-09-30, « règle C »).
    The first version withheld the band when the plage straddled more than two letters. But a
    provisional plage is almost always exactly STATUS_FLOOR wide — an irreducible convention,
    not a measurement — so counting the letters it straddles measures WHERE the window happens
    to fall against the grade thresholds, not what we know. Measured on the live corpus: 60
    fiches displaying a band had exactly the same width as the 9 that were being blanked. Worse,
    ADDING a measured fact could blank a fiche: E6 moved Étrechet by 2.3 points, the same 18.0-pt
    window then overhung the E threshold by 1.4 pt, and the most-watched page in the corpus lost
    its note, its <title> and its OG card over that 1.4 pt.
    So: « en attente » now means the plage is WIDER than the irreducible floor — we really do not
    know enough. At the floor, the plage is as tight as this lifecycle stage can ever be, and the
    honest display is the point letter plus its edges, never a blank.
    """
    if status not in PIPELINE_STATUSES:
        return None
    band = coverage_plage(present, country, status, methodology, pool)
    kw, kb = band["knn"]["worst"], band["knn"]["best"]

    # A-25 on the band: a PIPELINE project is never operationally verified, so an A it could
    # structurally reach is RESERVED — published as B. The band must show the same A-reserved
    # ceiling as a definitive grade would, so we cap every endpoint letter at B here. This is
    # not cosmetic: it re-derives the credibility span (e.g. a raw C–A becomes C–B, span 1).
    def reserved_letter(score: float) -> str:
        g = grade_of(score, methodology)
        return "B" if g == "A" else g

    a_reserved = grade_of(kb, methodology) == "A"
    worst_letter = reserved_letter(kw)      # low end (severe letter, e.g. E)
    best_letter = reserved_letter(kb)       # high end, capped at B
    span = abs(GRADE_ORDER.index(worst_letter) - GRADE_ORDER.index(best_letter))

    # « En attente » = the plage is WIDER than the irreducible floor for this lifecycle stage,
    # i.e. a real gap in what we know. `coverage_plage` has already widened any narrower plage
    # UP to the floor, so width >= floor by construction and `> floor` is exactly "wider than
    # irreducible". Never the letter count — see the docstring.
    floor = STATUS_FLOOR.get(status, _DEFAULT_FLOOR)
    if (kb - kw) > floor + 1e-6:
        # RÈGLE C-BIS (Franck Bardol, 2026-10-16 — amendement de la règle C, sonde US) : une
        # fenêtre plus large que le plancher n'est plus une puce MUETTE. Elle porte la note
        # PROBABLE (le point renormalisé sur les indicateurs présents — pas un modèle, pas une
        # imputation) ET ses bornes : « probable E · distribué E–C » dit min, max et tendance
        # là où « en attente » ne disait rien. Le kind reste "en_attente" (la fenêtre reste
        # plus large que l'irréductible, le rendu doit le dire) ; ce qui change est ce qu'il
        # TRANSPORTE. Une seule règle d'affichage pour les fiches PUBLIABLES, jamais par pays —
        # mais la publication signée domine l'affichage : une fiche tenue en veille reste
        # blanchie par la couche de service (provisional_band inclus), ce module n'en sait rien
        # et n'a pas à le savoir (il reste pur ; cf. test de hiérarchie).
        central = reserved_letter(site_score_from_subscores(present, methodology))
        edges = sorted({g for g in (worst_letter, best_letter) if g != central},
                       key=GRADE_ORDER.index)
        # SENS DE LECTURE (Franck, 2026-10-16) : « plage B–E », du meilleur vers le pire,
        # comme l'échelle A→E que portent déjà la légende, l'anneau de la carte et le
        # classement. Écrite à l'envers (« E–B »), elle obligeait le lecteur à deviner une
        # convention que rien d'autre sur le site n'emploie — et le premier à buter dessus a
        # été l'auteur du projet.
        letters = sorted({central, worst_letter, best_letter}, key=GRADE_ORDER.index)
        plage = letters[0] if len(letters) == 1 else f"{letters[0]}–{letters[-1]}"
        return {"kind": "en_attente", "reason": "donnees_insuffisantes",
                "span": span, "width": round(kb - kw, 1), "floor": floor,
                "provisional": True, "wide": True,
                "central": central,          # la note PROBABLE (point renormalisé, A réservé→B)
                "edges": edges, "band": plage,
                "a_reserved": a_reserved,
                "worst": round(kw, 1), "best": round(kb, 1),
                "n_present": band["n_present"], "n_base": band["n_base"],
                "confidence": confidence or _coverage_confidence(band["n_present"], methodology),
                "label": {"fr": "note probable (fenêtre large) — la plage se resserre à la collecte",
                          "en": "probable grade (wide window) — the range narrows as data lands", "nl": "waarschijnlijk cijfer (breed venster) — de bandbreedte versmalt naarmate de data binnenkomen", "de": "voraussichtliche Bewertung (breites Fenster) – die Spanne wird mit der Datenerhebung enger", "es": "calificación probable (ventana amplia) — la horquilla se estrecha con la recogida de datos"}}

    central = reserved_letter(site_score_from_subscores(present, methodology))
    # Endpoint letters other than the central one, in SCALE ORDER (A→E). Deterministic: a set literal
    # was iterated here before, which only stayed stable because a 2-letter plage can have at
    # most one such letter. A 3-letter plage has two, so the order has to be defined.
    edges = sorted({g for g in (worst_letter, best_letter) if g != central},
                   key=GRADE_ORDER.index)
    adjacent = edges[0] if len(edges) == 1 else None
    letters = sorted({central, *edges}, key=GRADE_ORDER.index)   # sens de l'échelle : B–E
    plage = letters[0] if len(letters) == 1 else f"{letters[0]}–{letters[-1]}"
    return {
        "kind": "provisional_band",
        "provisional": True,
        "central": central,          # renorm-point letter — the BIG letter in the loupe
        "edges": edges,              # the other endpoint letters, worst first — the small chips
        "adjacent": adjacent,        # edges[0] when there is exactly one (legacy readers)
        "a_reserved": a_reserved,    # True → the top of the band is an A held reserved (show "A réservé")
        "confidence": confidence or _coverage_confidence(band["n_present"], methodology),
        "band": plage,               # e.g. "C–B" — a RANGE (or a single letter), never a grade field
        "worst": round(kw, 1), "best": round(kb, 1), "span": span,
        "n_present": band["n_present"], "n_base": band["n_base"],
        "label": {"fr": "note provisoire (plage) — se resserre à la livraison",
                  "en": "provisional grade (range) — narrows at delivery", "nl": "voorlopig cijfer (bandbreedte) — versmalt bij levering van de gegevens", "de": "vorläufige Bewertung (Spanne) – wird mit der Lieferung der Daten enger", "es": "calificación provisional (horquilla) — se estrecha con la entrega de los datos"},
    }


# ---------------------------------------------------- RÈGLE C-BIS, ÉTENDUE AUX PILIERS
# Franck Bardol, 2026-10-23. La règle C-bis (2026-10-16) a fait porter à la fenêtre large la
# note PROBABLE du site : « probable D · fenêtre B–E » là où la puce disait « en attente ».
# Elle s'est arrêtée au site. Les piliers, eux, ont continué d'être blanchis par la couche de
# service — si bien qu'une fiche publiait une lettre probable en haut et cinq tirets en
# dessous, SORTIES DU MÊME CALCUL SUR LES MÊMES MESURES. Le symptôme le plus net : la phrase
# citable de us-stamp-data-center disait déjà « Noté D sur le site, mais E sur "Eau" » pendant
# que le badge du pilier Eau n'affichait rien.
#
# Ici la même mécanique, bornée au périmètre d'un pilier : point renormalisé sur les
# indicateurs de base PRÉSENTS de ce pilier, bornes en swinguant ses trous structurels,
# plancher de statut, A réservé.
#
# LE SEUIL EST LE POINT DUR. Une lettre qui repose sur UNE mesure n'est pas une note de
# pilier : c'est cette mesure, rhabillée en lettre. Sur STAMP, « Impact local » tiendrait à
# L2 seul (ratio MW/habitants) — publier « probable C » ferait croire à une appréciation de
# l'impact local alors qu'on ne connaît que la taille relative du projet. Deux mesures
# présentes minimum, donc, et le pilier se tait en dessous : son compte d'indicateurs dit
# déjà ce qu'il y a à dire.
PILIER_MIN_PRESENT = 2


def _pillar_point(defs: list[dict], scored: dict[str, float]) -> float:
    """Moyenne pondérée des sous-scores d'UN pilier (poids intra-pilier), sur ce qui est posé."""
    pairs = [(d["weight_in_pillar"], scored[d["id"]]) for d in defs
             if scored.get(d["id"]) is not None]
    if not pairs:
        return 0.0
    total = sum(w for w, _ in pairs)
    return sum(w * s for w, s in pairs) / total


def pillar_bands(status: str, present: dict, country: str, methodology: dict,
                 pool: dict | None = None, confidence: str | None = None) -> dict:
    """Ce qu'un pilier a le droit de montrer quand la lettre définitive est retenue.

    Même contrat d'affichage que `servable_band`, pilier par pilier :
      - statut non-pipeline → {} (une fiche en service garde ses lettres définitives, et une
        bande ne doit jamais les recouvrir — c'est le pare-feu, il vaut aussi ici) ;
      - moins de PILIER_MIN_PRESENT indicateurs de base présents → le pilier est absent du
        résultat, pas « en attente » : on ne publie pas une lettre qui n'est qu'une mesure ;
      - sinon un objet SANS clé `grade`, qui ne peut donc pas être glissé dans
        `pillars.<id>.grade`, et qui porte `central` + `edges` + `band`.

    `present` est le dictionnaire COMPLET des sous-scores de base de la fiche : la recherche
    de voisins s'y fait sur toute la fiche (un voisin se choisit sur l'ensemble de ce qu'on
    sait), seule l'agrégation est bornée au pilier.
    """
    if status not in PIPELINE_STATUSES:
        return {}

    base = base_definitions(methodology)
    blind = _not_applicable(country, methodology)
    floor = STATUS_FLOOR.get(status, _DEFAULT_FLOOR)

    def reserved_letter(score: float) -> str:
        g = grade_of(score, methodology)
        return "B" if g == "A" else g

    out: dict[str, dict] = {}
    for pillar in dict.fromkeys(d["pillar"] for d in base):
        defs = [d for d in base if d["pillar"] == pillar]
        ids = {d["id"] for d in defs}
        here = {i: v for i, v in present.items() if i in ids}
        if len(here) < PILIER_MIN_PRESENT:
            continue
        swing = [d for d in defs if d["id"] not in here and d["id"] not in blind]

        def fill(mode: str) -> float:
            scored = dict(here)
            for d in swing:
                lo, hi = (neighbour_band(present, country, d["id"], d, pool)
                          if pool is not None else extreme_subscores(d))
                scored[d["id"]] = lo if mode == "worst" else hi
            return _pillar_point(defs, scored)

        kw, kb = fill("worst"), fill("best")
        if (kb - kw) < floor:
            mid = (kb + kw) / 2
            kw, kb = mid - floor / 2, mid + floor / 2
        kw, kb = max(0.0, kw), min(100.0, kb)

        a_reserved = grade_of(kb, methodology) == "A"
        worst_letter, best_letter = reserved_letter(kw), reserved_letter(kb)
        central = reserved_letter(_pillar_point(defs, here))
        edges = sorted({g for g in (worst_letter, best_letter) if g != central},
                       key=GRADE_ORDER.index)
        letters = sorted({central, *edges}, key=GRADE_ORDER.index)
        plage = letters[0] if len(letters) == 1 else f"{letters[0]}–{letters[-1]}"
        wide = (kb - kw) > floor + 1e-6
        out[pillar] = {
            # Même vocabulaire que la bande du site : « en_attente » = fenêtre plus large que
            # l'irréductible, « provisional_band » = aussi serrée que ce stade le permet.
            "kind": "en_attente" if wide else "provisional_band",
            "provisional": True,
            "wide": wide,
            "central": central,
            "edges": edges,
            "band": plage,
            "a_reserved": a_reserved,
            "worst": round(kw, 1), "best": round(kb, 1),
            "floor": floor, "width": round(kb - kw, 1),
            "n_present": len(here), "n_base": len(defs),
            "confidence": confidence or _coverage_confidence(band_n(present), methodology),
            "label": {"fr": "sous-note probable — la plage se resserre à la collecte",
                      "en": "probable sub-grade — the range narrows as data lands", "nl": "waarschijnlijk subcijfer — de bandbreedte versmalt naarmate de data binnenkomen", "de": "voraussichtliche Teilbewertung – die Spanne wird mit der Datenerhebung enger", "es": "calificación parcial probable — la horquilla se estrecha con la recogida de datos"},
        }
    return out


def band_n(present: dict) -> int:
    """Nombre d'indicateurs de base posés sur la fiche (pour le proxy de confiance)."""
    return len(present)
