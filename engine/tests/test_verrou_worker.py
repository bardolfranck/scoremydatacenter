# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Le verrou de la fiche technique (lot 3 de la fiche technique sous inscription,
site/worker/verrou.ts) est testé en TypeScript avec `node --test`, sur le vrai
schéma D1 (node:sqlite). Ce test l'embarque dans `make test`, donc dans le filet qui précède
chaque déploiement : une valeur servie sans session, une page ouverte gardée en cache ou
un chemin d'erreur qui ouvre au lieu de fermer arrêtent la mise en ligne."""

import shutil
import subprocess
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
TESTS = REPO / "site" / "worker" / "verrou.test.ts"


@pytest.mark.skipif(shutil.which("node") is None, reason="node absent")
def test_le_verrou_de_la_fiche_tient_ses_regles():
    r = subprocess.run(["node", "--test", str(TESTS)], capture_output=True, text=True, timeout=120)
    assert r.returncode == 0, r.stdout[-3000:] + r.stderr[-2000:]
