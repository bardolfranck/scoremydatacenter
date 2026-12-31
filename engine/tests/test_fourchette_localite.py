# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""FOURCHETTE DE LOCALITÉ (Franck, 2026-12-31) — ce que ce fichier fige :

  - la fourchette se calcule depuis les COMBINAISONS brutes, jamais depuis une lettre stockée ;
  - la fiche garde la lettre BASSE dans `grades.site.grade`, et AUCUN score ;
  - elle ne s'applique qu'à une précision de localité ET hors pipeline (les projets gardent
    leur plage provisoire — phase 2) ;
  - un bâtiment recalé (précision levée) sort de la règle sans qu'on touche à la table ;
  - une combinaison hors barème est refusée bruyamment.
"""
import copy
import json

import pytest

from engine.locality import (apply_locality, citable_quote_locality, load_locality_uncertainty,
                             locality_band)
from engine.scoring import score_datacenter

COMBOS = [{"F1": "overlap", "F2": "agricultural"}, {"F1": "distant_over_5km", "F2": "artificialized"}]


def _fiche(alpha, precision="commune", status="operational"):
    d = copy.deepcopy(alpha)
    d["id"] = "zz-loc"
    d["identity"]["coordinates_precision"] = precision
    d["identity"]["project_status"] = status
    return d


def _table():
    return {"zz-loc": {"combos": COMBOS, "threshold_ha": 1, "zone_source": "test"}}


def test_la_fourchette_couvre_les_combinaisons(alpha, methodology):
    b = locality_band(_fiche(alpha), methodology, _table())
    assert b is not None and b["kind"] == "locality"
    order = "ABCDE"
    assert order.index(b["high"]) <= order.index(b["low"])


def test_lettre_basse_et_aucun_score(alpha, methodology):
    dc = _fiche(alpha)
    b = locality_band(dc, methodology, _table())
    r = score_datacenter(dc, methodology)
    apply_locality(r, b)
    assert r["grades"]["site"]["grade"] == b["low"]
    assert "score" not in r["grades"]["site"]
    assert r["grades"]["site"]["locality_band"]["band"] == b["band"]
    assert "ville" in r["citable_quote"]["fr"]


def test_hors_localite_ou_projet_rien_ne_change(alpha, methodology):
    assert locality_band(_fiche(alpha, precision=None), methodology, _table()) is None
    assert locality_band(_fiche(alpha, status="announced"), methodology, _table()) is None
    assert locality_band(_fiche(alpha), methodology, {}) is None


def test_la_phrase_d_une_seule_lettre():
    q = citable_quote_locality({"low": "E", "high": "E"})
    assert q["fr"] == "Note E : position connue à la ville seulement"
    q = citable_quote_locality({"low": "E", "high": "D"})
    assert q["fr"] == "Note comprise entre D et E : position connue à la ville seulement"


def test_une_combinaison_hors_bareme_est_refusee(tmp_path, methodology):
    p = tmp_path / "t.json"
    p.write_text(json.dumps({"x": {"combos": [{"F1": "far", "F2": "agricultural"}]}}))
    with pytest.raises(ValueError):
        load_locality_uncertainty(methodology, p)


def test_la_table_servie_est_valide(methodology):
    t = load_locality_uncertainty(methodology)
    assert t, "data/locality_uncertainty.json absent ou vide"


def test_une_fiche_recalee_sans_recalcul_est_refusee(alpha, methodology):
    dc = _fiche(alpha)
    f1 = next(e for e in dc["indicators"] if e["id"] == "F1")
    t = _table()
    t["zz-loc"]["point"] = {"F1": "valeur_du_calcul_rd"}
    assert f1.get("value") != "valeur_du_calcul_rd"
    with pytest.raises(ValueError, match="périmée"):
        locality_band(dc, methodology, t)


def test_indice_pays_compte_la_fiche_par_sa_lettre_basse(alpha, methodology):
    """Franck 2026-12-31 : la fiche en fourchette entre dans l'indice pays par sa lettre
    basse — jamais exclue en silence faute de score publié."""
    from engine.indices import MIN_N, build_indices
    dcs, res = {}, {}
    for i in range(MIN_N):
        d = copy.deepcopy(alpha)
        d["id"] = f"fr-t{i}"
        d["identity"]["country"] = "FR"
        dcs[d["id"]] = d
        res[d["id"]] = score_datacenter(d, methodology)
    loc = dcs["fr-t0"]
    s0 = res["fr-t0"]["grades"]["site"]["score"]
    res["fr-t0"]["grades"]["site"].pop("score")
    cc = loc["identity"]["country"]
    sans = build_indices(dcs, methodology, res)["countries"][cc]
    avec = build_indices(dcs, methodology, res, {"fr-t0": s0 - 30})["countries"][cc]
    assert sans["n"] == MIN_N - 1
    assert avec["n"] == MIN_N and avec["score"] < s0
