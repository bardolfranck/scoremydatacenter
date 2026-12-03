# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Barrière d'après-build : aucun CODE BRUT (`no_stress`, `near_1_to_5km`…) dans le texte lu.

🔴 POURQUOI (2026-12-03, relecture native L6 de l'édition allemande). La table des libellés
de valeurs n'avait pas de colonne `de` : `libelleValeur` rend alors la valeur brute, et
`no_stress`, `near_1_to_5km`, `artificialized` partaient sur 207 à 370 portraits /de/. Le
contrôle de la préviz cherchait « undefined » et NaN — pas un code. La même famille de trou
servait déjà, en TOUTES langues, `no_interference` sur 46 fiches suisses (F3 sans table).

Le build arrête désormais une langue déclarée sans libellé (`indicatorValues.ts`). Cette
barrière-ci regarde le RÉSULTAT, toutes langues : le texte VISIBLE de chaque page `dist`
(nœuds texte seulement — ni attributs, ni scripts, ni JSON d'îlots), où un mot en
`snake_case` est un code qui a échappé à son libellé.

Ce qu'elle ne voit pas, et c'est dit : un code d'un seul mot (`marginal`, `high`) ressemble
à un mot. Celui-là, c'est le garde données → table de la suite qui le tient
(`test_toute_valeur_servie_a_son_libelle`).

EXCEPTIONS DÉCLARÉES, chacune avec sa raison : des identifiants de SOURCE cités à dessein
dans une note de provenance (le nom du champ lu chez l'émetteur), et les références de
document. Une exception muette serait un trou ; une exception sans raison, une liste qui ment.

Usage : python3 scripts/check_codes_bruts_servis.py [dossier] (défaut : site/dist)
"""
from __future__ import annotations

import collections
import pathlib
import re
import sys
from html.parser import HTMLParser

RACINE = pathlib.Path(__file__).resolve().parent.parent

CODE = re.compile(r"(?<![\w/.@#=:{,-])[a-z][a-z0-9]*(?:_[a-z0-9]+)+(?![\w/.@}-])")

# Identifiant cité tel que l'émetteur l'écrit, dans une note « Mesuré · source … ».
IDENTIFIANTS_DE_SOURCE: dict[str, str] = {
    "bws_cat": "WRI Aqueduct 4.0 : champ de catégorie de stress hydrique, cité dans la note W1",
    "has_seveso": "EEA IED_SiteMap : drapeau Seveso, cité dans la note L3 (dette producteur : note EN)",
    "pf_seveso_con": "Mercator Vlaanderen : couche WFS des sites Seveso, citée dans la note L3 (BE)",
    "installations_classees": "Géorisques : nom du jeu ICPE, cité dans la note L3 (FR)",
    "w1_water_regime": "renvoi au bloc de provenance W1 dans la note (SG)",
    "natural_or_enaf": "catégorie Corine du recoupement F2, citée dans la note (dette producteur NL)",
    "cop_th": "métrique de l'API D4 (Infomaniak), citée dans le gabarit d'URL de la note",
    "heat_kwh": "métrique de l'API D4 (Infomaniak), citée dans le gabarit d'URL de la note",
    # La note F3 du producteur CH recopie sa propre catégorie (« → no_interference ») : dette
    # des notes monolingues (pipelines/spatial/ch.py:228, liste L6 n° 2). La VALEUR, elle, a
    # son libellé depuis le 2026-12-03 ; l'exception tombe avec la note.
    "no_interference": "catégorie F3 recopiée dans la note de provenance CH (dette producteur)",
}
# Une référence de document daté (`besch_ie_rl_equinix_2016_02_05`, Regierungspräsidium).
REFERENCE_DE_DOCUMENT = re.compile(r"_\d{4}_\d{2}_\d{2}$")


class _Texte(HTMLParser):
    MUETS = {"script", "style", "svg", "code", "pre", "template", "noscript"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.profondeur_muette = 0
        self.morceaux: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in self.MUETS:
            self.profondeur_muette += 1

    def handle_endtag(self, tag):
        if tag in self.MUETS and self.profondeur_muette:
            self.profondeur_muette -= 1

    def handle_data(self, data):
        if not self.profondeur_muette:
            self.morceaux.append(data)


def texte_visible(html: str) -> str:
    p = _Texte()
    p.feed(html)
    return " ".join(p.morceaux)


def codes_bruts(dist: pathlib.Path) -> dict[str, list[str]]:
    """code → pages (relatives à dist) où il est lu, exceptions déclarées retirées."""
    trouve: dict[str, list[str]] = collections.defaultdict(list)
    for page in sorted(dist.rglob("*.html")):
        for code in set(CODE.findall(texte_visible(page.read_text(encoding="utf-8", errors="replace")))):
            if code in IDENTIFIANTS_DE_SOURCE or REFERENCE_DE_DOCUMENT.search(code):
                continue
            trouve[code].append(str(page.relative_to(dist)))
    return dict(trouve)


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    dist = pathlib.Path(argv[0]) if argv else RACINE / "site" / "dist"
    if not dist.is_dir():
        print(f"check_codes_bruts_servis : {dist} introuvable — rien à juger, c'est une faute")
        return 1
    trouve = codes_bruts(dist)
    if trouve:
        lignes = [
            f"{code} — {len(pages)} page(s), ex. {pages[0]}"
            for code, pages in sorted(trouve.items(), key=lambda kv: -len(kv[1]))
        ]
        print(
            f"🔴 {len(trouve)} code(s) brut(s) dans le texte servi :\n  " + "\n  ".join(lignes[:40])
            + "\n\nUn code lisible est un libellé qui manque : ajoutez-le à sa table "
            "(config/indicatorValues.ts, toutes langues déclarées). Si c'est un identifiant de "
            "SOURCE cité à dessein, déclarez-le dans IDENTIFIANTS_DE_SOURCE avec sa raison."
        )
        return 1
    print(f"check_codes_bruts_servis : aucun code brut dans le texte de {dist} — OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
