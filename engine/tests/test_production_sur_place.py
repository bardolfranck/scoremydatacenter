# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""ÉLECTRICITÉ PRODUITE SUR PLACE (Franck, 2026-12-31).

E1 lit le carbone du RÉSEAU. Quand l'alimentation PRINCIPALE du site est produite sur place
(prouvée par un permis ou un rapport annuel), la note retient toujours le calcul le MOINS
favorable, avec ou sans E1. Produire son électricité ne doit jamais rapporter de points.

Ce que ce fichier fige :
  - réseau carboné : retirer E1 ferait monter la note → E1 reste, la note ne bouge pas ;
  - réseau propre : retirer E1 fait baisser la note → le retrait joue ;
  - sans `power_supply`, rien ne change (contre-test) ;
  - le schéma exige la preuve (pas de `power_supply` sans `evidence` ni `source`).
"""

import copy
import json

from jsonschema import Draft202012Validator

from engine.core import DATA_DIR
from engine.scoring import score_datacenter
from engine.tests.conftest import indicator

SUR_PLACE = {"main": "on_site", "evidence": "annual_report",
             "source": {"title": "10-K test", "url": None, "accessed": "2026-12-31"}}


def _score(dc, methodology):
    return score_datacenter(dc, methodology)["grades"]["site"]["score"]


def _avec_e1(dc, valeur):
    d = copy.deepcopy(dc)
    indicator(d, "E1").update({"status": "measured", "value": valeur})
    return d


def _sans_e1(dc):
    d = copy.deepcopy(dc)
    e = indicator(d, "E1")
    e.clear()
    e.update({"id": "E1", "status": "not_collected"})
    return d


def _sur_place(dc):
    d = copy.deepcopy(dc)
    d["identity"]["power_supply"] = SUR_PLACE
    return d


def test_reseau_carbone_le_retrait_ne_fait_pas_monter_la_note(alpha, methodology):
    sale = _avec_e1(alpha, 900)
    assert _score(_sans_e1(sale), methodology) > _score(sale, methodology)  # le piège existe
    assert _score(_sur_place(sale), methodology) == _score(sale, methodology)


def test_reseau_propre_le_retrait_joue(alpha, methodology):
    propre = _avec_e1(alpha, 5)
    assert _score(_sans_e1(propre), methodology) < _score(propre, methodology)
    assert _score(_sur_place(propre), methodology) == _score(_sans_e1(propre), methodology)


def test_le_pilier_energie_suit_la_meme_regle(alpha, methodology):
    sale = _avec_e1(alpha, 900)
    avec = score_datacenter(sale, methodology)["pillars"]["energy"]
    sur_place = score_datacenter(_sur_place(sale), methodology)["pillars"]["energy"]
    assert sur_place["grade"] == avec["grade"]


def test_sans_power_supply_rien_ne_change(alpha, methodology):
    assert _score(alpha, methodology) == _score(copy.deepcopy(alpha), methodology)
    assert "power_supply" not in alpha["identity"]


def test_le_schema_exige_la_preuve():
    schema = json.loads((DATA_DIR / "schema" / "datacenter.schema.json").read_text())
    ps = schema["properties"]["identity"]["properties"]["power_supply"]
    v = Draft202012Validator({**ps, "$defs": schema["$defs"]})
    assert not list(v.iter_errors(SUR_PLACE))
    assert list(v.iter_errors({"main": "on_site"}))                     # sans preuve
    assert list(v.iter_errors({**SUR_PLACE, "evidence": "backup_genset"}))  # secours exclu
    assert list(v.iter_errors({**SUR_PLACE, "main": "grid"}))           # absent = réseau
