# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Lot 3 : l'extracteur vide dist/ sans jamais perdre une valeur, et la barrière de
déploiement attrape une valeur partie en clair (scripts/verrou_extraire.py,
scripts/check_verrou_servi.py)."""

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))

import check_verrou_servi  # noqa: E402
import verrou_extraire  # noqa: E402

SYNTH = "Le réseau électrique local affiche une intensité carbone très faible, 17,6 gCO2 par kWh."
PAGE = (
    '<html><head><meta name="description" content="Titre public"></head><body>'
    f'<smdc-v k="syn-site" data-astro-cid-abc><p>{SYNTH}</p></smdc-v><smdc-p>🔒</smdc-p>'
    '<td><smdc-v k="ind-E1-v">\n 17,6 gCO2e/kWh\n</smdc-v><smdc-p>🔒</smdc-p></td>'
    "</body></html>"
)


def _dist(tmp: Path, page: str = PAGE) -> tuple[Path, Path]:
    dist, sortie = tmp / "dist", tmp / ".verrou"
    f = dist / "fr" / "dc" / "x" / "tech" / "index.html"
    f.parent.mkdir(parents=True)
    f.write_text(page, encoding="utf-8")
    (dist / "index.html").write_text("<html>accueil</html>", encoding="utf-8")
    return dist, sortie


def test_extraction_vide_dist_et_range_les_valeurs(tmp_path):
    dist, sortie = _dist(tmp_path)
    assert verrou_extraire.main(dist, sortie) == 0
    servi = (dist / "fr/dc/x/tech/index.html").read_text(encoding="utf-8")
    assert "17,6" not in servi
    assert '<smdc-v k="syn-site" data-astro-cid-abc></smdc-v>' in servi
    valeurs = json.loads((sortie / "fr/dc/x/tech.json").read_text(encoding="utf-8"))
    assert valeurs["syn-site"] == f"<p>{SYNTH}</p>"
    assert "17,6 gCO2e/kWh" in valeurs["ind-E1-v"]
    assert check_verrou_servi.verifier(dist, sortie) == []


def test_relancer_ne_remplace_jamais_les_valeurs_par_du_vide(tmp_path):
    dist, sortie = _dist(tmp_path)
    verrou_extraire.main(dist, sortie)
    avant = (sortie / "fr/dc/x/tech.json").read_text(encoding="utf-8")
    verrou_extraire.main(dist, sortie)
    assert (sortie / "fr/dc/x/tech.json").read_text(encoding="utf-8") == avant


def test_une_page_qui_n_est_plus_servie_perd_ses_valeurs(tmp_path):
    """Lot 2 : la fiche passe de /fr/dc/x/ à /fr/dc/x/tech/. L'ancien fichier de valeurs ne
    doit pas survivre au build, sinon verrou_publier le repousserait sous une clé morte."""
    dist, sortie = _dist(tmp_path)
    perime = sortie / "fr" / "dc" / "x.json"
    perime.parent.mkdir(parents=True)
    perime.write_text('{"syn-site":"ancien"}', encoding="utf-8")
    verrou_extraire.main(dist, sortie)
    assert not perime.exists()
    assert (sortie / "fr/dc/x/tech.json").is_file()
    # relance sur un dist déjà vidé : la page servie garde ses valeurs
    verrou_extraire.main(dist, sortie)
    assert (sortie / "fr/dc/x/tech.json").is_file()


def test_la_barriere_refuse_une_valeur_partie_en_clair(tmp_path):
    dist, sortie = _dist(tmp_path)  # astro build seul, sans extraction
    fautes = check_verrou_servi.verifier(dist, sortie)
    assert any("PLEIN" in f for f in fautes)
    assert any("pas de" in f for f in fautes)


def test_la_barriere_refuse_une_synthese_qui_fuit_par_la_meta(tmp_path):
    fuite = PAGE.replace('content="Titre public"', f'content="{SYNTH}"')
    dist, sortie = _dist(tmp_path, fuite)
    verrou_extraire.main(dist, sortie)
    assert any("apparaît ailleurs" in f for f in check_verrou_servi.verifier(dist, sortie))


def test_la_barriere_refuse_un_dist_sans_verrou(tmp_path):
    dist, sortie = _dist(tmp_path, "<html>fiche sans verrou</html>")
    assert any("perdu son verrou" in f for f in check_verrou_servi.verifier(dist, sortie))
