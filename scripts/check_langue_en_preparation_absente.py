# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Barrière d'avant-mise-en-ligne : une langue EN PRÉPARATION ne laisse AUCUNE trace dans ce qui part.

🔴 POURQUOI CETTE BARRIÈRE EXISTE (2026-12-03, chantier « allemand vivant »). Les pages /de/
sont écrites sur main AVANT la bascule : elles se relisent en préviz locale (SMDC_PREVIZ=1),
derrière un portillon dans `getStaticPaths`. Si le portillon fuit, on publie une édition
qui n'a pas été relue — et on l'annonce : Google la reçoit par le sitemap, IndexNow la
pousse, le hreflang la déclare jumelle des pages servies, le sélecteur de langue la propose.
Une fuite ne se voit PAS en servant : chaque page /de/ s'affiche correctement, c'est sa
présence qui est la faute.

AUCUN TEST DE LA SUITE NE PEUT VOIR ÇA : la suite tourne sur les sources, avant le build.
Le contrôle porte donc sur `dist`, juste avant le départ, et sur QUATRE surfaces — parce
qu'un portillon qui ferme les pages mais oublie le sitemap est une fuite quand même :

  1. les FICHIERS : aucun chemin `dist/<lg>/…` ;
  2. le SITEMAP : aucune adresse `/<lg>/` (c'est aussi la liste que lit `indexnow_ping.py`) ;
  3. le HTML : ni `hreflang="<lg>"`, ni lien interne vers `/<lg>/` (sélecteur, menu, pied) ;
  4. les REDIRECTIONS (`_redirects`) : aucune règle vers ou depuis `/<lg>/`.

Les langues jugées sont celles de `LANGUES_EN_PREPARATION` qui ne sont pas VIVANTES, lues à
la source unique (`engine.langues`) — jamais une liste recopiée ici. Le jour de la bascule,
la langue sort de la préparation et ce contrôle cesse de la juger sans qu'on le touche.

Un lien EXTERNE qui contient `/de/` (une page allemande d'un autre site) n'est pas une
fuite, ni une page de PAYS (`/figures/de/`, les chiffres de l'Allemagne) : seul le PREMIER
segment du chemin, sur notre domaine ou en relatif, désigne une édition.

Usage : python3 scripts/check_langue_en_preparation_absente.py [dossier] (défaut : site/dist)
"""
from __future__ import annotations

import pathlib
import re
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE))
from engine.langues import langues_declarees, langues_vivantes  # noqa: E402

DOMAINE = "scoremydatacenter.org"


def langues_jugees() -> list[str]:
    vivantes = set(langues_vivantes())
    return [lg for lg in langues_declarees() if lg not in vivantes]


def fuites(dist: pathlib.Path, langues: list[str]) -> list[str]:
    """Chaque trace d'une langue en préparation dans `dist`, nommée par surface et fichier."""
    trouve: list[str] = []
    for lg in langues:
        # 1. Les fichiers.
        dossier = dist / lg
        if dossier.exists():
            n = sum(1 for p in dossier.rglob("*") if p.is_file())
            trouve.append(f"fichiers : dist/{lg}/ existe ({n} fichier(s))")

        lien = re.compile(
            rf'(?:href|src|action)\s*=\s*["\'](?:https?://(?:www\.)?{re.escape(DOMAINE)})?/{lg}(?:/|["\'#?])'
        )
        hreflang = re.compile(rf'hreflang\s*=\s*["\']{lg}(?:-[A-Za-z]+)?["\']')
        # À la RACINE seulement : `/figures/de/` est la page chiffres de l'ALLEMAGNE (code
        # pays), pas l'édition allemande. Premier passage de ce garde sur un vrai dist : deux
        # fausses alertes exactement là [[controle-au-mauvais-niveau]].
        loc = re.compile(rf"<loc>\s*https?://(?:www\.)?{re.escape(DOMAINE)}/{lg}/")

        # 2. Le sitemap.
        for sm in sorted(dist.glob("sitemap*.xml")):
            n = len(loc.findall(sm.read_text(encoding="utf-8", errors="replace")))
            if n:
                trouve.append(f"sitemap : {sm.name} annonce {n} adresse(s) /{lg}/")

        # 3. Le HTML (sélecteur de langue, menu, pied, balises alternate).
        for page in sorted(dist.rglob("*.html")):
            texte = page.read_text(encoding="utf-8", errors="replace")
            if hreflang.search(texte):
                trouve.append(f"hreflang : {page.relative_to(dist)} déclare hreflang=\"{lg}\"")
            if lien.search(texte):
                trouve.append(f"lien : {page.relative_to(dist)} pointe vers /{lg}/")

        # 4. Les redirections.
        redirects = dist / "_redirects"
        if redirects.exists():
            for i, ligne in enumerate(redirects.read_text(encoding="utf-8").splitlines(), 1):
                if re.search(rf"(?:^|\s)/{lg}(?:/|\s|$)", ligne):
                    trouve.append(f"redirection : _redirects:{i} touche /{lg}/")
    return trouve


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    dist = pathlib.Path(argv[0]) if argv else RACINE / "site" / "dist"
    if not dist.is_dir():
        print(f"check_langue_en_preparation_absente : {dist} introuvable — rien à juger, c'est une faute")
        return 1
    langues = langues_jugees()
    if not langues:
        print("check_langue_en_preparation_absente : aucune langue en préparation — OK")
        return 0
    trouve = fuites(dist, langues)
    if trouve:
        print(
            f"🔴 {len(trouve)} trace(s) d'une langue EN PRÉPARATION ({', '.join(langues)}) dans {dist} :\n  "
            + "\n  ".join(trouve[:40])
            + ("\n  …" if len(trouve) > 40 else "")
            + "\n\nLe portillon fuit : une édition non relue partirait, et serait annoncée. "
            "Vérifiez `getStaticPaths` des routes /<lg>/ (SMDC_PREVIZ ne doit pas être posé "
            "pour un déploiement) et les tables qui émettent sitemap, hreflang et sélecteur."
        )
        return 1
    print(f"check_langue_en_preparation_absente : aucune trace de {', '.join(langues)} dans {dist} — OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
