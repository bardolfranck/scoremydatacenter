# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""FOURCHETTE DE LOCALITÉ (Franck Bardol, 2026-12-31).

Une fiche dont la position n'est connue qu'à la ville (`coordinates_precision` commune, county
ou district) porte le point de la LOCALITÉ. F1 (distance aux aires protégées) et F2 (sol) lus
sous ce point mesurent la ville, pas le site — et le centre d'une ville est presque toujours le
MEILLEUR cas (sol bâti, aires protégées loin). Une lettre calculée là est biaisée vers le haut.

Décisions de Franck (31-12) :
  - la fiche affiche une FOURCHETTE SEULE, sans lettre centrale ;
  - la fourchette porte sur F1 et F2 (L3 n'est mesuré sur aucune de ces fiches ; L6/L7 exclus),
    tout le reste tel que mesuré ;
  - elle couvre les combinaisons F1 × F2 présentes au même endroit de la zone de la localité, sur
    une tache d'au moins 1 ha (calcul agent-RD, `data/locality_uncertainty.json`) ;
  - la fiche RESTE dans le classement et le comparateur, avec la LETTRE BASSE, sans score publié
    (un 0,0 public sur une fiche qu'on ne situe qu'à la ville serait une précision inventée).

Ce module est pur : il recalcule la fourchette à chaque build depuis les combinaisons BRUTES —
aucune lettre n'est stockée, donc la fourchette suit tout autre indicateur qui bouge.

Périmètre (phase 1) : fiches en service ou au statut inconnu. Les projets gardent leur plage
provisoire existante (`plage_bands`) — l'élargissement de son balayage à F1/F2 est la phase 2.
"""
import copy
import json
from pathlib import Path

from .core import DATA_DIR
from .plage_bands import GRADE_ORDER, PIPELINE_STATUSES, statut_de_calcul
from .scoring import score_datacenter

LOCALITE = frozenset({"commune", "county", "district"})
SWING_IDS = ("F1", "F2")
LAND_PILLAR = "land_biodiversity"
TABLE_PATH = DATA_DIR / "locality_uncertainty.json"


def load_locality_uncertainty(methodology: dict, path: Path = TABLE_PATH) -> dict:
    """La table R&D, validée contre les catégories du barème (une valeur hors barème = refus)."""
    if not path.is_file():
        return {}
    table = json.loads(path.read_text())
    cats = {d["id"]: set(d["normalization"]["categories"]) for d in methodology["indicators"]
            if d["id"] in SWING_IDS}
    for dc_id, u in table.items():
        if not u.get("combos"):
            raise ValueError(f"locality_uncertainty: {dc_id} sans combinaison")
        for c in u["combos"]:
            for k in SWING_IDS:
                if c.get(k) not in cats[k]:
                    raise ValueError(f"locality_uncertainty: {dc_id} {k}={c.get(k)!r} hors barème")
    return table


def applies(dc: dict, table: dict) -> bool:
    ident = dc["identity"]
    return (ident.get("coordinates_precision") in LOCALITE
            and statut_de_calcul(ident) not in PIPELINE_STATUSES
            and dc["id"] in table)


def _with_combo(dc: dict, combo: dict) -> dict:
    d = copy.deepcopy(dc)
    for e in d["indicators"]:
        if e["id"] in combo:
            e["status"] = "measured"
            e["value"] = combo[e["id"]]
    return d


def _span(letters: list[str]) -> tuple[str, str] | None:
    ok = [g for g in letters if g in GRADE_ORDER]
    if not ok:
        return None
    low = max(ok, key=GRADE_ORDER.index)   # la plus sévère
    high = min(ok, key=GRADE_ORDER.index)  # la meilleure
    return low, high


def locality_band(dc: dict, methodology: dict, table: dict) -> dict | None:
    """{low, high, band, pillars: {land: {low, high}}, zone_source, ...} ou None."""
    if not applies(dc, table):
        return None
    u = table[dc["id"]]
    # 🔴 TABLE PÉRIMÉE = REFUS BRUYANT. La fourchette a été calculée autour d'un point précis.
    # Une fiche recalée (WORLD, gate POSITION) dont F1 ou F2 change n'est plus le cas que
    # l'agent-RD a mesuré : servir l'ancienne fourchette serait publier une plage fausse, et
    # retomber en silence sur la lettre du point republierait la lettre qu'on vient de retirer.
    # Le recalage d'une fiche du lot vient donc avec son recalcul R&D, ou ne passe pas.
    attendu = u.get("point") or {}
    for e in dc["indicators"]:
        if e["id"] in attendu and e.get("value") != attendu[e["id"]]:
            raise ValueError(
                f"locality_uncertainty périmée pour {dc['id']} : {e['id']}={e.get('value')!r} "
                f"sur la fiche, {attendu[e['id']]!r} au calcul R&D — faire recalculer la fourchette")
    runs = [score_datacenter(_with_combo(dc, c), methodology) for c in u["combos"]]
    site = _span([r["grades"]["site"].get("grade") for r in runs])
    if site is None:
        return None
    low, high = site
    # Score de la combinaison la plus sévère : il ne s'affiche NULLE PART. Il sert seulement
    # aux agrégats qui font une moyenne (indice pays, étalon de la vitrine), où la fiche entre
    # par sa lettre basse (Franck, 2026-12-31).
    scores = [r["grades"]["site"].get("score") for r in runs]
    score_low = min((s for s in scores if isinstance(s, (int, float))), default=None)
    score_high = max((s for s in scores if isinstance(s, (int, float))), default=None)
    land = _span([(r["pillars"].get(LAND_PILLAR) or {}).get("grade") for r in runs])
    return {
        "kind": "locality",
        "score_low": score_low,
        "score_high": score_high,
        "low": low,
        "high": high,
        # Sens de lecture du site : du meilleur vers le pire (« D–E »), comme partout ailleurs.
        "band": low if low == high else f"{high}–{low}",
        "pillars": {LAND_PILLAR: {"low": land[0], "high": land[1]}} if land else {},
        "zone_source": u.get("zone_source"),
        "threshold_ha": u.get("threshold_ha"),
        "accessed": u.get("accessed"),
    }


# La phrase citable (validée par Franck, 2026-12-31). Les autres langues passent par
# agent-rapports : en attendant, une langue absente retombe sur le français (règle du site).
CITABLE_LOCALITE = {
    "range": {"fr": "Note comprise entre {haute} et {basse} : position connue à la ville seulement"},
    "single": {"fr": "Note {basse} : position connue à la ville seulement"},
}


def citable_quote_locality(band: dict) -> dict:
    cas = "single" if band["low"] == band["high"] else "range"
    return {lang: g.format(basse=band["low"], haute=band["high"])
            for lang, g in CITABLE_LOCALITE[cas].items()}


def apply_locality(result: dict, band: dict) -> None:
    """Réécrit `result` EN PLACE : lettre basse, pas de score, fourchette dans son champ.

    Toutes les surfaces en aval (classement, comparateur, statistiques, carte, indices) lisent
    `result` : on le réécrit ici une fois, pour qu'aucune ne serve la lettre du centroïde.
    """
    site = result["grades"]["site"]
    result["grades"]["site"] = {
        "grade": band["low"],
        "locality_band": {k: band[k] for k in ("low", "high", "band")},
        **({"documentation": site["documentation"]} if "documentation" in site else {}),
    }
    land = band["pillars"].get(LAND_PILLAR)
    if land and LAND_PILLAR in result["pillars"]:
        p = result["pillars"][LAND_PILLAR]
        result["pillars"][LAND_PILLAR] = {
            "grade": land["low"],
            "locality_band": {"low": land["low"], "high": land["high"],
                              "band": land["low"] if land["low"] == land["high"]
                              else f"{land['high']}–{land['low']}"},
            **{k: p[k] for k in ("coverage", "documentation") if k in p},
        }
    result["citable_quote"] = citable_quote_locality(band)
