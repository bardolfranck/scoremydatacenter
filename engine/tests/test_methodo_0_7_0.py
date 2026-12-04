# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Méthodologie v0.7.0 (Franck, 2026-12-04) : L3 gagne la catégorie `in_pprt_perimeter`.

Un site situé dans le zonage réglementaire d'un PPRT prend cette valeur, prioritaire sur les
bandes de distance Seveso ; les bandes ne bougent pas. Le PPRT couvre aussi des installations
absentes du registre Seveso (pyrotechnie militaire, Toulon).
"""
from engine.core import load_methodology


def test_l3_categorie_pprt_bandes_inchangees():
    m = load_methodology()
    l3 = next(i for i in m["indicators"] if i["id"] == "L3")
    assert l3["normalization"]["categories"] == {
        "none_within_5km": 100,
        "seveso_low_within_5km": 60,
        "seveso_high_within_2km": 20,
        "in_pprt_perimeter": 20,
    }
    assert l3["weight_in_pillar"] == 0.1


def test_libelle_servi_dans_les_quatre_langues():
    from pathlib import Path
    src = (Path(__file__).resolve().parents[2] / "site/src/config/indicatorValues.ts").read_text(encoding="utf-8")
    assert "in_pprt_perimeter: L(" in src
