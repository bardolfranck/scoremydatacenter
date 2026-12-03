# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Contre-épreuve de `check_codes_bruts_servis.py` : la barrière voit un code, et seulement lui.

Un garde qu'on n'a jamais vu échouer ne prouve rien. On fabrique un `dist` avec le trou réel
de la relecture L6 (`no_stress` dans une cellule), et les cas qui ne doivent PAS alerter :
un code dans un attribut ou un JSON d'îlot (invisible), un identifiant de source déclaré, une
référence de document datée.
"""
from __future__ import annotations

import importlib.util

from engine.core import REPO_ROOT

_spec = importlib.util.spec_from_file_location(
    "check_codes_bruts_servis", REPO_ROOT / "scripts" / "check_codes_bruts_servis.py"
)
garde = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(garde)


def _dist(tmp_path, corps: str):
    d = tmp_path / "dist"
    (d / "de" / "dc" / "x").mkdir(parents=True)
    (d / "de" / "dc" / "x" / "index.html").write_text(f"<html><body>{corps}</body></html>", encoding="utf-8")
    return d


def test_le_trou_reel_de_la_relecture_est_vu(tmp_path):
    d = _dist(tmp_path, "<td>Wert</td><td>no_stress</td>")
    assert set(garde.codes_bruts(d)) == {"no_stress"}
    assert garde.main([str(d)]) == 1


def test_ce_qui_n_est_pas_lu_ou_est_declare_ne_crie_pas(tmp_path):
    d = _dist(
        tmp_path,
        '<astro-island props="{&quot;status&quot;:&quot;under_construction&quot;}"></astro-island>'
        '<script>const s = "under_construction";</script>'
        '<a href="/data/near_1_to_5km.json" data-code="no_stress">lien</a>'
        "<p>WRI Aqueduct 4.0 (bws_cat 3/4)</p>"
        "<p>réf. besch_ie_rl_equinix_2016_02_05</p>"
        "<p>api.d4project.org/1/metrics/{pue,erf,cop_th}</p>",
    )
    assert garde.codes_bruts(d) == {}
    assert garde.main([str(d)]) == 0


def test_chaque_exception_porte_sa_raison():
    for code, raison in garde.IDENTIFIANTS_DE_SOURCE.items():
        assert raison.strip(), f"exception muette : {code}"


def test_un_dist_absent_est_une_faute(tmp_path):
    assert garde.main([str(tmp_path / "rien")]) == 1
