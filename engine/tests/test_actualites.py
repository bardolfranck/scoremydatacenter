# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""« Dans l'actualité » (Franck 2026-12-01) : les règles validées, gardées là où elles vivent.

1. Le composant re-filtre ce qu'il sert : jamais une URL d'agrégateur (news.google.com), jamais
   une page d'accueil d'éditeur en guise d'article — même si le producteur se trompait.
2. Le bloc est HORS NOTE : aucun module du moteur ne lit `par-fiche.json`.
3. Le build ne casse pas sans producteur : `make actu-latest` émet un fichier vide.
4. Le portrait montre les 3 derniers, la fiche technique tous, et les deux surfaces le montent.
"""

import re
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent.parent
COMPOSANT = REPO / "site" / "src" / "components" / "Actualites.astro"
MAKEFILE = REPO / "Makefile"


def test_le_composant_refuse_agregateur_et_page_d_accueil():
    src = COMPOSANT.read_text()
    assert '"news.google.com"' in src, "la liste des agrégateurs refusés a disparu"
    assert "estUnArticle(a.url)" in src, "le filtre n'est plus appliqué aux items servis"
    assert re.search(r'pathname\.replace\(/\\/\+\$/, ""\) !== ""', src), (
        "une page d'accueil (chemin vide) doit être refusée comme lien d'article")


def test_le_moteur_ne_lit_jamais_les_actualites():
    for p in (REPO / "engine").glob("*.py"):
        assert "par-fiche" not in p.read_text(), f"{p.name} lit les actualités : le bloc doit rester hors note"


def test_le_build_tient_sans_producteur():
    mk = MAKEFILE.read_text()
    bloc = mk[mk.index("\nactu-latest:"):]
    bloc = bloc[: bloc.index("\n\n")]
    assert "par-fiche.json" in bloc and '"fiches": {}' in bloc, (
        "actu-latest doit émettre un par-fiche.json vide quand la lane actu ne le produit pas")


def test_portrait_trois_derniers_fiche_tous():
    src = COMPOSANT.read_text()
    assert 'mode === "portrait" ? tous.slice(0, 3) : tous' in src
    fiche = (REPO / "site" / "src" / "components" / "DcFiche.astro").read_text()
    portrait = (REPO / "site" / "src" / "components" / "SitePortrait.astro").read_text()
    assert '<Actualites dcId={dc.id} lang={lang} mode="fiche"' in fiche
    assert '<Actualites dcId={dc.id} lang={lang} mode="portrait"' in portrait
