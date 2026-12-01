# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""La fiche dit des indicateurs de contestation ce que le moteur en fait : rien dans la note.

🔴 CE QUE CE GARDE A TROUVÉ À SA NAISSANCE (2026-11-29). L6 « contestation observée » et
L7 « position des élus » sont retirés du calcul par le moteur (non-circularité :
test_noncircularity.py). La fiche les affichait pourtant « Absent du dossier — compte
comme un zéro dans la note », sur les 3 512 fiches. Deux fois faux sur Segro (ordonnance
du juge des référés) et sur Wissous (délibération votée) : le fait existait, et il ne
comptait pas. Décision Franck : la fiche dit « Hors note », les faits vont dans le bloc
« Contestation & signal », qui ne touche jamais la note.
"""
import re

from engine.langues import langues_declarees
from engine.core import REPO_ROOT
from engine.indices import CONTESTATION_EXCLUDED
from engine.plage_bands import CONTESTATION_ADJACENT

FICHE = REPO_ROOT / "site" / "src" / "components" / "DcFiche.astro"
TEXTES = REPO_ROOT / "site" / "src" / "content" / "fiche.ts"


def test_la_fiche_et_le_moteur_retirent_les_memes_indicateurs():
    code = FICHE.read_text(encoding="utf-8")
    m = re.search(r"const HORS_NOTE = new Set\(\[([^\]]*)\]\)", code)
    assert m, "HORS_NOTE introuvable dans DcFiche.astro"
    site = set(re.findall(r'"([A-Z]\d+)"', m.group(1)))
    assert site == set(CONTESTATION_ADJACENT) == set(CONTESTATION_EXCLUDED), (
        f"fiche {sorted(site)} ≠ moteur {sorted(CONTESTATION_ADJACENT)} — un indicateur retiré "
        "du calcul serait affiché « compte comme un zéro »")


def test_l_etat_affiche_passe_par_hors_note():
    code = FICHE.read_text(encoding="utf-8")
    assert "t.indStatus[ind.status]" not in code, "la case d'état lit encore le statut brut"
    assert "t.indStatusHint[ind.status]" not in code, "l'infobulle lit encore le statut brut"


def test_hors_note_est_dit_dans_les_trois_langues_sans_le_mot_zero():
    texte = TEXTES.read_text(encoding="utf-8")
    libelles = re.findall(r'^\s*hors_note:\s*"([^"]+)"', texte, re.M)
    n = len(langues_declarees())
    assert len(libelles) == 2 * n, f"attendu {n} libellés + {n} infobulles, trouvé {len(libelles)}"
    for l in libelles:
        # « null » : le zéro allemand (2026-12-01), même faute que « zéro » en français.
        assert not re.search(r"\bz[ée]ro\b|\bnul\b|\bnull\b", l, re.I), l
    assert texte.count("{horsNote}") == n
