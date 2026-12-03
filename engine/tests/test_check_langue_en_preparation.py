# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Contre-épreuve de `check_langue_en_preparation_absente.py` : le garde voit chaque surface.

Un garde qu'on n'a jamais vu échouer ne prouve rien. On fabrique un `dist` qui fuit sur
CHACUNE des quatre surfaces (fichiers, sitemap, hreflang/lien, redirections), un `dist`
propre, et le cas qui ne doit PAS alerter : un lien externe vers une page allemande.
"""
from __future__ import annotations

import importlib.util

from engine.core import REPO_ROOT

_spec = importlib.util.spec_from_file_location(
    "check_langue_en_preparation_absente",
    REPO_ROOT / "scripts" / "check_langue_en_preparation_absente.py",
)
garde = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(garde)


def _dist_propre(tmp_path):
    d = tmp_path / "dist"
    (d / "fr").mkdir(parents=True)
    (d / "index.html").write_text(
        '<link rel="alternate" hreflang="fr" href="https://scoremydatacenter.org/fr/">'
        '<a href="https://www.gesetze-im-internet.de/bimschg/">BImSchG</a>'
        '<a href="https://example.com/de/seite">externe</a>',
        encoding="utf-8",
    )
    (d / "sitemap-0.xml").write_text(
        "<urlset><url><loc>https://scoremydatacenter.org/fr/</loc></url>"
        # La page chiffres de l'ALLEMAGNE : un code pays, pas une édition. Vu sur le
        # premier vrai dist, où le garde criait à tort.
        "<url><loc>https://scoremydatacenter.org/figures/de/</loc></url>"
        "<url><loc>https://scoremydatacenter.org/fr/chiffres/de/</loc></url></urlset>",
        encoding="utf-8",
    )
    (d / "figures" / "de").mkdir(parents=True)
    (d / "figures" / "de" / "index.html").write_text(
        '<a href="/figures/de/">Allemagne</a>', encoding="utf-8"
    )
    (d / "_redirects").write_text("/fr/old /fr/new 301\n", encoding="utf-8")
    return d


def test_un_dist_propre_passe_et_un_lien_externe_n_est_pas_une_fuite(tmp_path):
    d = _dist_propre(tmp_path)
    assert garde.fuites(d, ["de"]) == []
    assert garde.main([str(d)]) == 0 or garde.langues_jugees() == []


def test_chaque_surface_de_fuite_est_vue(tmp_path):
    d = _dist_propre(tmp_path)
    (d / "de" / "karte").mkdir(parents=True)
    (d / "de" / "karte" / "index.html").write_text("<p>Karte</p>", encoding="utf-8")
    (d / "sitemap-0.xml").write_text(
        "<urlset><url><loc>https://scoremydatacenter.org/de/karte/</loc></url></urlset>",
        encoding="utf-8",
    )
    (d / "page.html").write_text(
        '<link rel="alternate" hreflang="de" href="https://scoremydatacenter.org/de/">'
        '<a href="/de/rangliste/">DE</a>',
        encoding="utf-8",
    )
    (d / "_redirects").write_text("/de /de/ 301\n", encoding="utf-8")
    trouve = garde.fuites(d, ["de"])
    surfaces = {t.split(" :", 1)[0] for t in trouve}
    assert surfaces == {"fichiers", "sitemap", "hreflang", "lien", "redirection"}, trouve


def test_un_dist_absent_est_une_faute(tmp_path):
    assert garde.main([str(tmp_path / "rien")]) == 1


def test_les_langues_jugees_sont_lues_a_la_source_unique():
    from engine.langues import langues_declarees, langues_vivantes

    attendu = [lg for lg in langues_declarees() if lg not in langues_vivantes()]
    assert garde.langues_jugees() == attendu
