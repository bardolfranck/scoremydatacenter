# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Précision déclarée d'une coordonnée (Franck 2026-12-10) : chaque valeur admise par le schéma
a une légende dans CHAQUE langue déclarée, et l'artefact servi porte le champ."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _valeurs_schema() -> set[str]:
    s = json.loads((ROOT / "data/schema/datacenter.schema.json").read_text())
    trouve = []

    def cherche(n):
        if isinstance(n, dict):
            if "coordinates_precision" in n and isinstance(n["coordinates_precision"], dict):
                trouve.append(set(n["coordinates_precision"]["enum"]))
            for v in n.values():
                cherche(v)
        elif isinstance(n, list):
            for v in n:
                cherche(v)

    cherche(s)
    assert trouve, "coordinates_precision absent du schéma"
    return trouve[0]


def _langues() -> list[str]:
    src = (ROOT / "site/src/content/langues.ts").read_text()
    langues = []
    for nom in ("LANGUES_VIVANTES", "LANGUES_EN_PREPARATION"):
        m = re.search(rf"{nom}\s*=\s*\[([^\]]*)\]", src)
        assert m, nom
        langues += re.findall(r'"([a-z]{2})"', m.group(1))
    assert len(langues) >= 4, langues  # un test vide ne prouve rien
    return langues


def test_chaque_precision_a_sa_legende_dans_chaque_langue():
    src = (ROOT / "site/src/content/precision.ts").read_text()
    valeurs = _valeurs_schema()
    for lang in _langues():
        bloc = re.search(rf"\n  {lang}: \{{(.*?)\n  \}},", src, re.S)
        assert bloc, f"langue {lang} sans légende de précision"
        cles = set(re.findall(r"\n    (\w+): \"", bloc.group(1)))
        assert cles == valeurs, f"{lang}: {sorted(cles)} ≠ schéma {sorted(valeurs)}"


def test_l_artefact_servi_porte_la_precision():
    src = (ROOT / "engine/artifacts.py").read_text()
    assert '"coordinates_precision": dc["identity"]["coordinates_precision"]' in src
