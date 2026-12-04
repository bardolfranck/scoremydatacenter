# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""stats.json — the corpus aggregates behind « Les chiffres du parc » (T0).

Contract (cadrage §4.10, brief 2026-07-15):
- aggregates PUBLISHED/SOURCED values only; `missing` and `not_collected`
  sites are excluded from the denominator AND counted apart (never a silent
  truncation);
- every stat carries its n, the list of aggregated countries, and the file
  carries the corpus date + methodology version;
- a stat NEVER aggregates a country where its indicator is not wired
  (wired = the collection campaign ran there, i.e. at least one site
  assessed); unwired countries are listed, not merged;
- a share below STATS_MIN_N sites is not published (min_coverage logic) —
  it moves to the perimeter's `gated` map;
- deterministic: same repository content → byte-identical stats.json
  (no timestamps; the date is the corpus's own latest event date).

The engine emits DATA only. Labels, phrasing, sections and the
bonus/friction editorial rule live site-side (i18n), never here.
"""

from collections import Counter

def load_scope(name: str = "europe", data_dir=None) -> set[str]:
    """L'appartenance géographique d'un périmètre — source unique : data/scopes.json.

    🔴 « Europe » était jusqu'ici un NOM donné au corpus entier, pas une appartenance : le
    périmètre agrégeait tout ce qu'on servait. Tant que le corpus était européen, le nom
    disait vrai par coïncidence. La première fiche hors d'Europe en faisait une affirmation
    fausse — sur une page de chiffres, et dans le cadrage par défaut de la carte.
    Fichier absent ou vide → set() ; l'appelant retombe alors sur le corpus entier plutôt que
    de publier un agrégat vide, et le dit (voir build_stats)."""
    from .core import DATA_DIR
    import json as _json
    path = (data_dir or DATA_DIR) / "scopes.json"
    if not path.exists():
        return set()
    return set(_json.loads(path.read_text()).get(name, []))


def load_veille(data_dir=None) -> set[str]:
    """The 'en veille' country scope (A-26) — single source: data/veille.json.
    Consumed here for the named counts and by site/scripts/scrub-enveille.mjs for
    the grade scrub; a missing file means an empty scope (nothing withheld)."""
    from .core import DATA_DIR
    import json as _json
    path = (data_dir or DATA_DIR) / "veille.json"
    if not path.exists():
        return set()
    return set(_json.loads(path.read_text()).get("countries", []))


# Une page de chiffres PAYS se construit autour de notes DÉFINITIVES : distribution des
# lettres, exemplaires désignés par leur note, « note la plus fréquente ». Un pays qui n'en a
# AUCUNE aurait une page dont chaque rubrique est vide — le cas de la sonde américaine, dix
# fiches qui ne portent que des notes probables.
#
# 🔴 LE SEUIL EST ZÉRO, PAS CINQ. Le pipeline proposait n≥5 par analogie avec STATS_MIN_N ;
# le test `test_gate_below_min_n` a montré que ça révoquait une décision prise en juillet :
# un pays de 4 fiches GARDE sa page, avec ses parts gatées et leur n affiché — « le lecteur
# juge ». Appliquer le seuil une seconde fois au niveau de la PAGE supprimait des pages que
# ce contrat protège. On garde donc la règle minimale qui règle le problème réel : aucune
# note définitive → aucune page. Le critère reste « définitive » et non « fiche servie » :
# une note définitive encode déjà le gate de couverture, alors que des parts calculées sur
# des plages seraient de la précision feinte au niveau d'un pays.
# Mesuré avant d'écrire : sur le corpus du jour, aucune page pays existante ne disparaît.
COUNTRY_MIN_DEFINITIVE = 1

_PIPELINE_STATUSES = ("announced", "permitting", "under_construction")
_REAL_GRADES = ("A", "B", "C", "D", "E")


def _n_definitive(sites: list[dict], results: dict[str, dict] | None) -> int:
    """Combien de sites de ce lot portent une note DÉFINITIVE (ni plage, ni absence)."""
    n = 0
    for dc in sites:
        if dc["identity"]["project_status"] in _PIPELINE_STATUSES:
            continue  # un projet en plage porte une note probable, jamais définitive
        if results is None:
            # Appelé sans les résultats (certains tests) : on ne peut pas lire la lettre, on
            # compte les fiches en service. Majorant, donc le gate ne ferme jamais À TORT —
            # il peut seulement laisser passer, ce que l'appel réel (avec résultats) corrige.
            n += 1
            continue
        grade = (((results.get(dc["id"]) or {}).get("grades") or {}).get("site") or {}).get("grade")
        if grade in _REAL_GRADES:
            n += 1
    return n


# Below this many assessed sites a percentage is noise, not a fact.
# 5, pas 10 (Franck, 2026-07-16) : une part sur 8 sites se publie — avec son n
# affiché, le lecteur juge. Sous 5, c'est une anecdote déguisée en moyenne.
STATS_MIN_N = 5

# Indicator statuses that mean "a published/sourced value exists".
_ASSESSED = ("measured", "announced", "verified")

# French department → region (slug). The only admin mapping wired so far;
# other countries fall back to no regional breakdown (admin areas are not
# comparable units across countries — cadrage §4.10, international by
# construction means we never fake a common grid).
_FR_DEPT_REGION = {
    # Île-de-France
    "75": "ile-de-france", "77": "ile-de-france", "78": "ile-de-france", "91": "ile-de-france",
    "92": "ile-de-france", "93": "ile-de-france", "94": "ile-de-france", "95": "ile-de-france",
    # Hauts-de-France
    "02": "hauts-de-france", "59": "hauts-de-france", "60": "hauts-de-france",
    "62": "hauts-de-france", "80": "hauts-de-france",
    # Grand Est
    "08": "grand-est", "10": "grand-est", "51": "grand-est", "52": "grand-est",
    "54": "grand-est", "55": "grand-est", "57": "grand-est", "67": "grand-est",
    "68": "grand-est", "88": "grand-est",
    # Normandie
    "14": "normandie", "27": "normandie", "50": "normandie", "61": "normandie", "76": "normandie",
    # Bretagne
    "22": "bretagne", "29": "bretagne", "35": "bretagne", "56": "bretagne",
    # Pays de la Loire
    "44": "pays-de-la-loire", "49": "pays-de-la-loire", "53": "pays-de-la-loire",
    "72": "pays-de-la-loire", "85": "pays-de-la-loire",
    # Centre-Val de Loire
    "18": "centre-val-de-loire", "28": "centre-val-de-loire", "36": "centre-val-de-loire",
    "37": "centre-val-de-loire", "41": "centre-val-de-loire", "45": "centre-val-de-loire",
    # Bourgogne-Franche-Comté
    "21": "bourgogne-franche-comte", "25": "bourgogne-franche-comte", "39": "bourgogne-franche-comte",
    "58": "bourgogne-franche-comte", "70": "bourgogne-franche-comte", "71": "bourgogne-franche-comte",
    "89": "bourgogne-franche-comte", "90": "bourgogne-franche-comte",
    # Auvergne-Rhône-Alpes
    "01": "auvergne-rhone-alpes", "03": "auvergne-rhone-alpes", "07": "auvergne-rhone-alpes",
    "15": "auvergne-rhone-alpes", "26": "auvergne-rhone-alpes", "38": "auvergne-rhone-alpes",
    "42": "auvergne-rhone-alpes", "43": "auvergne-rhone-alpes", "63": "auvergne-rhone-alpes",
    "69": "auvergne-rhone-alpes", "73": "auvergne-rhone-alpes", "74": "auvergne-rhone-alpes",
    # Nouvelle-Aquitaine
    "16": "nouvelle-aquitaine", "17": "nouvelle-aquitaine", "19": "nouvelle-aquitaine",
    "23": "nouvelle-aquitaine", "24": "nouvelle-aquitaine", "33": "nouvelle-aquitaine",
    "40": "nouvelle-aquitaine", "47": "nouvelle-aquitaine", "64": "nouvelle-aquitaine",
    "79": "nouvelle-aquitaine", "86": "nouvelle-aquitaine", "87": "nouvelle-aquitaine",
    # Occitanie
    "09": "occitanie", "11": "occitanie", "12": "occitanie", "30": "occitanie",
    "31": "occitanie", "32": "occitanie", "34": "occitanie", "46": "occitanie",
    "48": "occitanie", "65": "occitanie", "66": "occitanie", "81": "occitanie", "82": "occitanie",
    # Provence-Alpes-Côte d'Azur
    "04": "provence-alpes-cote-d-azur", "05": "provence-alpes-cote-d-azur",
    "06": "provence-alpes-cote-d-azur", "13": "provence-alpes-cote-d-azur",
    "83": "provence-alpes-cote-d-azur", "84": "provence-alpes-cote-d-azur",
    # Corse
    "2A": "corse", "2B": "corse", "20": "corse",
    # Outre-mer
    "971": "outre-mer", "972": "outre-mer", "973": "outre-mer", "974": "outre-mer", "976": "outre-mer",
}

# Share stats — the numerator is a set of published values (or a predicate on
# identity for `field` stats). `denominator` chooses the base population:
#   assessed — sites whose indicator carries a published value (the default);
#   sites    — every site of a wired country (for "who publishes X?" stats,
#              where not_collected IS the finding: nothing was published).
_SHARE_STATS = [
    {"id": "grid_saturated", "indicator": "E2", "values": {"saturated"}, "denominator": "assessed"},
    {"id": "grid_queue_critical", "indicator": "E3", "values": {"critical", "high"}, "denominator": "assessed"},
    {"id": "water_stress_high", "indicator": "W1", "values": {"high", "zre_or_crisis"}, "denominator": "assessed"},
    {"id": "water_no_stress", "indicator": "W1", "values": {"no_stress"}, "denominator": "assessed"},
    {"id": "soil_artificialized", "indicator": "F2", "values": {"artificialized"}, "denominator": "assessed"},
    {"id": "protected_area_close", "indicator": "F1", "values": {"adjacent_under_1km", "overlap"}, "denominator": "assessed"},
    {"id": "seveso_high_2km", "indicator": "L3", "values": {"seveso_high_within_2km"}, "denominator": "assessed"},
    {"id": "pue_published", "indicator": "E4", "values": None, "denominator": "sites"},
    # Waste-heat recovery lives in E7 (split out of F5 at méthodo v0.2.0; F5 is
    # now ERC). « déclarent valoriser » = recovery done, not a study or intent.
    {"id": "heat_reuse", "indicator": "E7", "values": {"realise"}, "denominator": "sites"},
]

_PIPELINE_STATUSES = ("announced", "permitting", "under_construction")


def _region(dc: dict) -> str | None:
    ident = dc["identity"]
    if ident["country"] != "FR":
        return None
    return _FR_DEPT_REGION.get(str(ident.get("admin_area") or ""))


def _indicator(dc: dict, iid: str) -> dict | None:
    for entry in dc["indicators"]:
        if entry["id"] == iid:
            return entry
    return None


def _share(spec: dict, sites: list[dict]) -> tuple[dict | None, int]:
    """Compute one share stat over `sites`. Returns (stat or None, n) — None
    when gated (n < STATS_MIN_N) or when no country is wired."""
    iid = spec["indicator"]
    # wired = the collection campaign ran in that country (≥1 assessed site)
    assessed_by_country: Counter = Counter()
    for dc in sites:
        entry = _indicator(dc, iid)
        if entry and entry["status"] in _ASSESSED:
            assessed_by_country[dc["identity"]["country"]] += 1
    wired = {c for c, n in assessed_by_country.items() if n > 0}
    excluded_countries = sorted({dc["identity"]["country"] for dc in sites} - wired)
    if not wired:
        return None, 0

    num = 0
    n = 0
    excluded: Counter = Counter()
    for dc in sites:
        if dc["identity"]["country"] not in wired:
            continue
        entry = _indicator(dc, iid)
        status = entry["status"] if entry else "not_collected"
        if status in _ASSESSED:
            in_num = True if spec["values"] is None else (entry.get("value") in spec["values"])
            n += 1
            num += 1 if in_num else 0
        elif spec["denominator"] == "sites":
            # "who publishes?" stats: silence IS the observation — it stays
            # in the denominator (and is still reported apart).
            n += 1
            excluded[status] += 1
        else:
            excluded[status] += 1

    if n < STATS_MIN_N:
        return None, n
    return {
        "kind": "share",
        "pct": round(100.0 * num / n, 1),
        "num": num,
        "n": n,
        "countries": sorted(wired),
        "excluded": dict(sorted(excluded.items())),
        "countries_excluded": excluded_countries,
    }, n


def _pipeline(sites: list[dict]) -> dict | None:
    pipe = [dc for dc in sites if dc["identity"]["project_status"] in _PIPELINE_STATUSES]
    if not pipe:
        return None
    mw = [dc["identity"]["power_mw"] for dc in pipe
          if isinstance(dc["identity"].get("power_mw"), (int, float))]
    return {
        "kind": "pipeline",
        "projects": len(pipe),
        "mw_announced": round(sum(mw)),
        "mw_disclosed_n": len(mw),
        "mw_undisclosed_n": len(pipe) - len(mw),
        "by_status": dict(sorted(Counter(dc["identity"]["project_status"] for dc in pipe).items())),
        "countries": sorted({dc["identity"]["country"] for dc in pipe}),
    }


def _power_disclosed(sites: list[dict]) -> dict | None:
    n = len(sites)
    if n < STATS_MIN_N:
        return None
    num = sum(1 for dc in sites if isinstance(dc["identity"].get("power_mw"), (int, float)))
    return {
        "kind": "share",
        "pct": round(100.0 * num / n, 1),
        "num": num,
        "n": n,
        "countries": sorted({dc["identity"]["country"] for dc in sites}),
        "excluded": {},
        "countries_excluded": [],
    }


def _watchlist_stat(entries: list[dict], countries: set[str]) -> dict | None:
    inside = [e for e in entries if e.get("country") in countries]
    if not inside:
        return None
    kinds: Counter = Counter()
    for e in inside:
        fact_kinds = {f.get("kind") for f in (e.get("facts") or [])}
        if "moratorium" in fact_kinds:
            kinds["moratorium"] += 1
        elif fact_kinds & {"opposition", "appeal", "petition"}:
            kinds["opposition"] += 1
        else:
            kinds["announced_project"] += 1
    return {
        "kind": "watchlist",
        "entries": len(inside),
        "kinds": dict(sorted(kinds.items())),
        "countries": sorted({e["country"] for e in inside}),
    }


def _frictions(dc: dict) -> int:
    """Cumulated territorial frictions — the published rule behind the
    « plus contraint » exemplar (act 5)."""
    v = lambda iid: (_indicator(dc, iid) or {}).get("value")
    return (
        (v("E2") == "saturated")
        + (v("E3") in ("critical", "high"))
        + (v("W1") in ("high", "zre_or_crisis"))
        + (v("F1") in ("adjacent_under_1km", "overlap"))
        + (v("L3") in ("seveso_high_within_2km", "in_pprt_perimeter"))
    )


def _exemplar_payload(dc: dict, result: dict | None) -> dict:
    ident = dc["identity"]
    v = lambda iid: (_indicator(dc, iid) or {}).get("value")
    return {
        "id": dc["id"],
        "name": ident["name"],
        "municipality": ident.get("municipality"),
        "admin_area": ident.get("admin_area"),
        "country": ident["country"],
        "project_status": ident["project_status"],
        "power_mw": ident.get("power_mw"),
        # 🔴 LE CHIFFRE VOYAGEAIT SANS SA PROVENANCE. L'exemplaire portait `power_mw` seul :
        # l'affichage, qui lit désormais la provenance, aurait rendu « non sourcé » pour les
        # 221 puissances FRANÇAISES qui sont pourtant qualifiées dans la donnée — un champ
        # absent se lit comme un état ([[absence-ressemble-a-zero]]). On le transporte.
        "power_mw_status": ident.get("power_mw_status"),
        "grade_site": (result or {}).get("grades", {}).get("site", {}).get("grade"),
        "confidence": (result or {}).get("confidence", {}).get("level"),
        "confidence_score": (result or {}).get("confidence", {}).get("score"),
        "frictions": _frictions(dc),
        "facts": {"e2": v("E2"), "e3": v("E3"), "w1": v("W1"), "f1": v("F1"), "f2": v("F2"), "l3": v("L3")},
    }


def _exemplars(sites: list[dict], results: dict[str, dict] | None) -> dict | None:
    """Three real projects, mechanically selected (act 5 — the rule is
    published on each card, never an editorial pick):
    - representative: modal profile (operational, saturated grid,
      artificialized soil, modal site grade, calm water), middle by id —
      criteria relaxed one by one when the perimeter is too small;
    - constrained: highest cumulated frictions;
    - documented: highest documentary-confidence score.
    Needs scored results (grades); silently absent otherwise."""
    if not results or len(sites) < 3:
        return None
    res = lambda dc: results.get(dc["id"])
    graded = [dc for dc in sites if res(dc)]
    if len(graded) < 3:
        return None
    v = lambda dc, iid: (_indicator(dc, iid) or {}).get("value")

    grades = Counter(res(dc)["grades"]["site"]["grade"] for dc in graded)
    modal = grades.most_common(1)[0][0]
    criteria = [
        lambda dc: dc["identity"]["project_status"] == "operational",
        lambda dc: v(dc, "E2") == "saturated",
        lambda dc: v(dc, "F2") == "artificialized",
        lambda dc: res(dc)["grades"]["site"]["grade"] == modal,
        lambda dc: v(dc, "W1") in ("moderate", "no_stress"),
    ]
    cands: list[dict] = []
    for upto in range(len(criteria), 0, -1):
        cands = [dc for dc in graded if all(c(dc) for c in criteria[:upto])]
        if cands:
            break
    cands = sorted(cands, key=lambda dc: dc["id"]) or sorted(graded, key=lambda dc: dc["id"])
    representative = cands[len(cands) // 2]

    constrained = sorted(graded, key=lambda dc: (-_frictions(dc), dc["id"]))[0]
    documented = sorted(
        graded,
        key=lambda dc: (-(res(dc)["confidence"].get("score") or 0), dc["id"]),
    )[0]
    return {
        "representative": _exemplar_payload(representative, res(representative)),
        "constrained": _exemplar_payload(constrained, res(constrained)),
        "documented": _exemplar_payload(documented, res(documented)),
    }


def _map_points(sites: list[dict]) -> list[list]:
    """[lon, lat, grid-constrained?] per site — the computed constraint map
    (never an illustration). Rounded to 2 decimals (~1 km): enough for a
    density picture, useless for pinpointing."""
    pts = []
    for dc in sites:
        coords = dc["identity"].get("coordinates") or {}
        if "lon" not in coords or "lat" not in coords:
            continue
        flag = 1 if (_indicator(dc, "E2") or {}).get("value") == "saturated" else 0
        pts.append([round(coords["lon"], 2), round(coords["lat"], 2), flag])
    return pts


def _coverage_mean_pct(sites: list[dict], mvp_ids: list[str]) -> float:
    if not sites or not mvp_ids:
        return 0.0
    total = 0.0
    for dc in sites:
        assessed = sum(1 for e in dc["indicators"] if e["id"] in mvp_ids and e["status"] in _ASSESSED)
        total += assessed / len(mvp_ids)
    return round(100.0 * total / len(sites), 1)


def _perimeter(sites: list[dict], watchlist: list[dict], mvp_ids: list[str],
               results: dict[str, dict] | None = None,
               veille_countries: set[str] | None = None) -> dict:
    countries = sorted({dc["identity"]["country"] for dc in sites})
    stats: dict[str, dict] = {}
    gated: dict[str, int] = {}
    for spec in _SHARE_STATS:
        stat, n = _share(spec, sites)
        if stat is None:
            gated[spec["id"]] = n
        else:
            stats[spec["id"]] = stat
    if (pd := _power_disclosed(sites)) is not None:
        stats["power_disclosed"] = pd
    else:
        gated["power_disclosed"] = len(sites)
    if (pipe := _pipeline(sites)) is not None:
        stats["pipeline"] = pipe
    if (watch := _watchlist_stat(watchlist, set(countries))) is not None:
        stats["oppositions"] = watch
    # Named counts (coherence brief 2026-09-05): the reader never does the subtraction.
    veille_countries = veille_countries or set()
    n_veille = sum(1 for dc in sites if dc["identity"].get("country") in veille_countries)
    peri = {
        "n_sites": len(sites),
        "n_published": len(sites),
        "n_en_veille": n_veille,
        "n_scored_excl_enveille": len(sites) - n_veille,
        "countries": countries,
        "coverage_mean_pct": _coverage_mean_pct(sites, mvp_ids),
        "by_status": dict(sorted(Counter(dc["identity"]["project_status"] for dc in sites).items())),
        "stats": stats,
        "gated": dict(sorted(gated.items())),
        "points": _map_points(sites),
    }
    if (ex := _exemplars(sites, results)) is not None:
        peri["exemplars"] = ex
    return peri


def build_stats(datacenters: dict[str, dict], methodology: dict,
                watchlist: list[dict] | None = None,
                results: dict[str, dict] | None = None) -> dict:
    """Compute the full stats.json payload (see module docstring for the contract)."""
    watchlist = watchlist or []
    veille_countries = load_veille()
    sites = [dc for dc_id, dc in sorted(datacenters.items()) if not dc_id.startswith("zz-")]
    mvp_ids = [i["id"] for i in methodology["indicators"] if i.get("mvp")]

    # Deterministic corpus date: the latest date the corpus itself records —
    # score events first, else the freshest source access date ("data as of").
    dates = [e.get("date") for dc in sites for e in dc.get("score_history", []) if e.get("date")]
    if not dates:
        dates = [src["accessed"] for dc in sites for entry in dc["indicators"]
                 if isinstance((src := entry.get("source")), dict) and src.get("accessed")]
    corpus_date = max(dates) if dates else None

    # MONDE = tout le corpus servi. EUROPE = les sites des pays européens, par appartenance
    # déclarée (data/scopes.json), jamais « ce qu'il se trouve qu'on sert ».
    # Le périmètre monde n'est publié QUE s'il diffère de l'Europe : tant que le corpus est
    # entièrement européen, deux entrées identiques dans le sélecteur ne diraient rien et
    # feraient douter de la différence entre les deux.
    europe_iso = load_scope("europe")
    eu_sites = [dc for dc in sites if dc["identity"]["country"] in europe_iso] if europe_iso else sites
    perimeters: dict[str, dict] = {
        "europe": _perimeter(eu_sites, watchlist, mvp_ids, results, veille_countries),
    }
    if len(eu_sites) != len(sites):
        perimeters["monde"] = _perimeter(sites, watchlist, mvp_ids, results, veille_countries)
    for country in sorted({dc["identity"]["country"] for dc in sites}):
        c_sites = [dc for dc in sites if dc["identity"]["country"] == country]
        if _n_definitive(c_sites, results) < COUNTRY_MIN_DEFINITIVE:
            continue  # pas de page de chiffres pour un pays sans notes définitives
        peri = _perimeter(c_sites, watchlist, mvp_ids, results, veille_countries)
        regions: dict[str, dict] = {}
        for slug in sorted({r for dc in c_sites if (r := _region(dc))}):
            r_sites = [dc for dc in c_sites if _region(dc) == slug]
            regions[slug] = _perimeter(r_sites, watchlist, mvp_ids, results)
        if regions:
            peri["regions"] = regions
        perimeters[country] = peri

    return {
        "schema": "stats/1",
        "credit": "scoremydatacenter.org · data: licence by source (ODbL, Licence Ouverte…) · methodology CC BY-SA 4.0",
        "methodology_version": methodology["version"],
        "corpus_date": corpus_date,
        "min_n": STATS_MIN_N,
        # L'appartenance voyage AVEC les chiffres : la carte cadre son plan européen dessus
        # au lieu de porter sa propre copie de la liste (elle en portait deux).
        "scopes": {"europe": sorted(europe_iso)},
        "perimeters": perimeters,
    }
