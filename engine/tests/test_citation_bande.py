# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""La phrase citable dit la lettre AFFICHÉE (2026-12-16, fr-pipa-dc1-h-dc-blyes : bandeau
« note probable C », phrase « Noté D sur le site, mais E sur Énergie »)."""
from engine.core import load_methodology
from engine.scoring import citable_quote_probable

M = load_methodology()


def _result(site="D", energie="E"):
    piliers = {p["id"]: {"grade": "C", "score": 50.0} for p in M["pillars"]}
    piliers["energy"] = {"grade": energie, "score": 20.0}
    return {"grades": {"site": {"grade": site, "score": 44.8},
                       "project_process": {"grade": "insufficient_data"}},
            "pillars": piliers, "citable_quote": {"fr": "ORIGINAL"},
            "_citable_assise": {p["id"]: 4 for p in M["pillars"]}}


def test_sans_bande_phrase_inchangee():
    assert citable_quote_probable(_result(), M, None, None) == {"fr": "ORIGINAL"}


def test_bande_la_phrase_suit_la_lettre_centrale():
    q = citable_quote_probable(_result(), M, {"central": "C"}, {"energy": {"central": "E"}})
    assert q["fr"].startswith("Noté C sur le site, mais E sur"), q
