# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""La connexion par lien e-mail (lot 1 de la fiche technique sous inscription,
site/functions/_shared/acces.ts) est testée en TypeScript avec `node --test`, sur le vrai
schéma D1 (node:sqlite). Ce test l'embarque dans `make test`, donc dans le filet qui précède
chaque déploiement : un jeton réutilisable, une redirection ouverte ou un interrupteur qui
n'éteint plus arrêtent la mise en ligne."""

import shutil
import subprocess
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
TESTS = REPO / "site" / "functions" / "_shared" / "acces.test.ts"


@pytest.mark.skipif(shutil.which("node") is None, reason="node absent")
def test_la_connexion_par_lien_tient_ses_regles():
    r = subprocess.run(["node", "--test", str(TESTS)], capture_output=True, text=True, timeout=120)
    assert r.returncode == 0, r.stdout[-3000:] + r.stderr[-2000:]
