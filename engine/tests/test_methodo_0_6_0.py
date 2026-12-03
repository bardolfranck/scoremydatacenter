# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Méthodologie v0.6.0 (Franck, 2026-12-03) : L6 et L7 sortent de la note.

La fiche les déclarait « hors note » (la note mesure le site, pas la contestation) pendant
que la grille leur gardait 20 % et 15 % du pilier d'impact local — relevé par la relecture
native de l'édition allemande (L6, point 31). Comme L4/L5 en v0.5.0 : informationnels,
poids RETIRÉ et NON redistribué.
"""
from engine.core import load_methodology


def test_l6_l7_sont_informationnels_poids_retire_non_redistribue():
    m = load_methodology()
    by_id = {i["id"]: i for i in m["indicators"]}
    for iid, retire in (("L6", 0.2), ("L7", 0.15)):
        ind = by_id[iid]
        assert ind["informational"] is True and ind["weight_in_pillar"] == 0
        assert ind["retired_weight_in_pillar"] == retire
        assert ind["mvp"] is True, "informationnel = publié : mvp reste vrai"
    # Les poids de base L1–L3 ne bougent pas.
    assert [by_id[i]["weight_in_pillar"] for i in ("L1", "L2", "L3")] == [0.15, 0.15, 0.1]


def test_les_indicateurs_notes_sont_22():
    m = load_methodology()
    assert sum(1 for i in m["indicators"] if not i.get("informational")) == 22
