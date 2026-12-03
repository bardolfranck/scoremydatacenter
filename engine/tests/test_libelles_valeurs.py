# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Toute valeur TEXTE servie par un indicateur a son libellé dans `config/indicatorValues.ts`.

🔴 POURQUOI (2026-12-03, relecture native L6). `libelleValeur` rend la valeur BRUTE quand la
table ne la connaît pas : c'est voulu (un trou visible plutôt qu'un anglais qui se ferait
passer pour la langue), mais rien ne comptait ces trous. F3 n'avait AUCUNE table :
`no_interference` (46 fiches CH) et `marginal` (4) partaient bruts en toutes langues.

La barrière d'après-build `check_codes_bruts_servis.py` attrape un code `snake_case` dans le
texte servi ; elle ne peut pas voir `marginal`, qui ressemble à un mot. Ce test-ci part des
DONNÉES : chaque paire (indicateur, valeur texte) d'une fiche servie doit avoir son entrée.
Que chaque entrée porte toutes les langues déclarées, c'est le build qui l'exige
(`exigerToutesLesLangues`).
"""
from __future__ import annotations

import json
import re

import pytest

from engine.core import REPO_ROOT

TABLE = REPO_ROOT / "site" / "src" / "config" / "indicatorValues.ts"
ARTEFACTS = REPO_ROOT / "site" / "public" / "data" / "dc"


def _paires_connues() -> set[tuple[str, str]]:
    """(indicateur, valeur) de la table VALEURS, entrées sur une ou plusieurs lignes."""
    texte = TABLE.read_text(encoding="utf-8")
    debut = texte.index("export const VALEURS:")
    bloc = texte[debut : texte.index("\n};", debut)]
    paires, indicateur = set(), None
    for m in re.finditer(r"^ {2}(\w+):\s*\{|^ {4}(\w+):\s*L\(", bloc, re.M):
        if m[1]:
            indicateur = m[1]
        else:
            paires.add((indicateur, m[2]))
    return paires


def test_le_releve_de_la_table_voit_bien_les_libelles():
    """Contre-épreuve : un relevé vide déclarerait toute valeur inconnue — ou, pire, rien."""
    paires = _paires_connues()
    assert len(paires) >= 60, f"{len(paires)} paires relevées — le relevé ne lit plus la table"
    # une entrée écrite sur plusieurs lignes, et la table F3 née de ce test
    assert ("F6", "oui") in paires and ("F7", "oui") in paires
    assert ("F3", "no_interference") in paires and ("F3", "marginal") in paires


def test_toute_valeur_servie_a_son_libelle():
    fiches = sorted(ARTEFACTS.glob("*.json"))
    if not fiches:
        pytest.skip("artefacts non construits (corpus privé) — rien à confronter")
    connues = _paires_connues()
    manque: dict[tuple[str, str], list[str]] = {}
    for f in fiches:
        for ind in json.loads(f.read_text(encoding="utf-8")).get("indicators") or []:
            v = ind.get("value")
            cle = (ind.get("id") or ind.get("code"), v)
            if isinstance(v, str) and cle not in connues:
                manque.setdefault(cle, []).append(f.stem)
    assert not manque, (
        f"{len(manque)} valeur(s) servie(s) sans libellé — elles partiraient BRUTES :\n"
        + "\n".join(f"  {k[0]} = {k[1]!r} : {len(v)} fiche(s), ex. {v[0]}" for k, v in sorted(manque.items()))
        + "\n\nAjoutez l'entrée dans VALEURS (config/indicatorValues.ts), toutes langues déclarées."
    )
