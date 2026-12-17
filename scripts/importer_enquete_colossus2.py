# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Importe l'enquête Colossus 2 (fichiers chartés) dans `site/public/fr/enquetes/colossus-2/`
et sa version courte anglaise dans `site/public/investigations/colossus-2/`.

Les trois pages sont des documents AUTONOMES, écrits et relus hors du dépôt (agent rapports,
BAT de Franck le 2026-12-17). On les sert tels quels, à trois retouches près, toutes
mécaniques et vérifiées ici :

1. Polices : le lien Google Fonts est remplacé par les Chivo VARIABLES déjà servies par le
   site (`/fonts/`). Aucune requête vers un tiers : c'est la règle A-09 du site entier.
2. Adresse canonique ajoutée si la page n'en porte pas.
3. Images de partage compressées sous 300 Ko (aperçus WhatsApp), avec pngquant.

4. Version anglaise : les liens du pied de page vers les pages FRANÇAISES du site
   (accueil, contact, presse, qui sommes-nous) sont remappés vers leurs équivalents
   anglais (Franck 2026-12-17). Seul le lien vers l'enquête complète, annoncée « in
   French », reste en français.

Et deux refus : une page sans la mention Copernicus exacte, ou qui dit encore « à paraître »,
n'est pas importée. Relancer après chaque nouvelle version des fichiers :

    uv run python scripts/importer_enquete_colossus2.py --source "<dossier _GPT-Colossus-2>"
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
PUBLIC = REPO_ROOT / "site" / "public"
CIBLE = PUBLIC / "fr" / "enquetes" / "colossus-2"
SITE = "https://scoremydatacenter.org"

# fichier source (relatif au dossier source) → (chemin servi relatif à site/public, langue)
PAGES = {
    "Enquete-V2/enquete-charte-SMDC.html": ("fr/enquetes/colossus-2/index.html", "fr"),
    "Enquete-V2/annexes-charte-SMDC.html": ("fr/enquetes/colossus-2/annexes/index.html", "fr"),
    "teaser-V3/teaser-colossus-2-charte-SMDC.html": ("fr/enquetes/colossus-2/en-bref/index.html", "fr"),
    # Version courte anglaise (Franck 2026-12-17) : traduite de la version courte FR en ligne.
    "teaser-V3/teaser-colossus-2-charte-SMDC-EN.html": ("investigations/colossus-2/index.html", "en"),
    # Enquête complète anglaise (Franck 2026-12-17), puis ses annexes.
    "Enquete-V2/enquete-charte-SMDC-EN.html": ("investigations/colossus-2/full/index.html", "en"),
    "Enquete-V2/annexes-charte-SMDC-EN.html": ("investigations/colossus-2/full/annexes/index.html", "en"),
}
MEDIA = {
    "Enquete-V2/animation.mp4": "animation.mp4",
    "Enquete-V2/carte.png": "carte.png",
    "Enquete-V2/chronologie.png": "chronologie.png",
    # Leurs versions anglaises (Franck 2026-12-17), citées par les annexes EN.
    "Enquete-V2/carte-en.png": "carte-en.png",
    "Enquete-V2/chronologie-en.png": "chronologie-en.png",
    "Enquete-V2/emissions.csv": "emissions.csv",
    "Enquete-V2/epa.csv": "epa.csv",
    "Enquete-V2/population.csv": "population.csv",
    # La carte de partage à la charte (2026-12-17) : l'og:image des trois pages.
    "teaser-V3/colossus-2-partage-charte.jpg": "colossus-2-partage-charte.jpg",
    # Sa version anglaise (Franck 2026-12-17) : l'og:image de /investigations/colossus-2/.
    "teaser-V3/colossus-2-share-charte.jpg": "colossus-2-share-charte.jpg",
}
PARTAGE = {"colossus-2-partage-charte.jpg", "colossus-2-share-charte.jpg"}
# Vignettes de la page Enquêtes (Franck 2026-12-17 : « le titre figure 2 fois »). La carte de
# partage PORTE le titre en image ; posée à côté du titre de la carte, il se lisait deux fois.
# La vignette est sa moitié droite — la carte seule, sans texte —, une par langue.
VIGNETTES = {
    "colossus-2-partage-charte.jpg": "colossus-2-vignette-fr.jpg",
    "colossus-2-share-charte.jpg": "colossus-2-vignette-en.jpg",
}
MEDIA_CITE = re.compile(r"/fr/enquetes/colossus-2/media/([^\"'#?) ]+)")
PLAFOND_PARTAGE = 300 * 1024

# Ce que chaque page doit porter (la mention Copernicus de SA langue) et ne plus dire. Ce ne
# sont pas des champs servis par langue : deux pages, deux contrôles.
COPERNICUS_FR = "Contient des données Copernicus Sentinel modifiées"
COPERNICUS_EN = "Contains modified Copernicus Sentinel data"
A_PARAITRE_FR = ("à paraître",)
A_PARAITRE_EN = ("à paraître", "forthcoming", "coming soon")


def exigences(langue: str) -> tuple[str, tuple[str, ...]]:
    if langue == "en":
        return COPERNICUS_EN, A_PARAITRE_EN
    return COPERNICUS_FR, A_PARAITRE_FR
# Pied de page de la version anglaise : page française → son équivalent anglais.
LIENS_EN = {
    f'"{SITE}/fr/contact/"': f'"{SITE}/contact/"',
    f'"{SITE}/fr/presse/"': f'"{SITE}/press/"',
    f'"{SITE}/fr/qui-sommes-nous/"': f'"{SITE}/who-we-are/"',
    f'"{SITE}/fr/"': f'"{SITE}/"',
}
GOOGLE_FONTS = re.compile(
    r'[ \t]*<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', re.I)
POLICES = """<style>
@font-face{font-family:"Chivo";src:url("/fonts/chivo-var.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"Chivo Mono";src:url("/fonts/chivo-mono-var.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
</style>
"""


def retoucher(html: str, servi: str, langue: str = "fr") -> str:
    copernicus, a_paraitre = exigences(langue)
    if copernicus not in html:
        raise SystemExit(f"{servi} : mention Copernicus absente — import refusé")
    for mot in a_paraitre:
        if mot in html.lower():
            raise SystemExit(f"{servi} : « {mot} » encore présent — import refusé")
    if langue == "en":
        if f'<html lang="en"' not in html:
            raise SystemExit(f"{servi} : la page anglaise ne déclare pas lang=\"en\"")
        for fr, en in LIENS_EN.items():
            html = html.replace(fr, en)
        # Une fiche citée en français → la même fiche en anglais (/dc/<id>/ existe pour toutes).
        html = re.sub(rf'"{re.escape(SITE)}/fr/dc/([a-z0-9-]+)/"', rf'"{SITE}/dc/\1/"', html)
        restants = re.findall(rf'"{re.escape(SITE)}/fr/(?!enquetes/colossus-2/)[^"]*"', html)
        if restants:
            raise SystemExit(f"{servi} : lien vers une page française restant : {restants}")
    if not GOOGLE_FONTS.search(html):
        raise SystemExit(f"{servi} : lien Google Fonts introuvable — la page a changé, relire")
    html = GOOGLE_FONTS.sub("", html)
    html = html.replace("</head>", POLICES + "</head>", 1)
    if 'rel="canonical"' not in html:
        url = f"{SITE}/" + servi.removesuffix("index.html")
        html = html.replace("</title>", f'</title>\n<link rel="canonical" href="{url}">', 1)
    servis = set(MEDIA.values())
    manquants = sorted(set(MEDIA_CITE.findall(html)) - servis)
    if manquants:
        raise SystemExit(f"{servi} : média cité mais pas servi : {', '.join(manquants)}")
    if re.search(r"googleapis|gstatic", html):
        raise SystemExit(f"{servi} : appel Google restant après retouche")
    return html


def compresser(png: Path) -> None:
    if png.stat().st_size <= PLAFOND_PARTAGE:
        return
    if png.suffix != ".png":
        raise SystemExit(f"{png.name} : {png.stat().st_size // 1024} Ko (> 300 Ko)")
    subprocess.run(["pngquant", "--force", "--skip-if-larger", "--quality", "70-95",
                    "--output", str(png), str(png)], check=True)
    taille = png.stat().st_size
    if taille > PLAFOND_PARTAGE:
        raise SystemExit(f"{png.name} : {taille // 1024} Ko après compression (> 300 Ko)")


def vignette(carte: Path, dest: Path) -> None:
    from PIL import Image
    with Image.open(carte) as im:
        if im.size != (1200, 630):
            raise SystemExit(f"{carte.name} : {im.size}, attendu 1200×630 — la découpe suppose ce format")
        im.crop((600, 0, 1200, 630)).convert("RGB").save(dest, "JPEG", quality=85, optimize=True)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--source", required=True, type=Path, help="dossier _GPT-Colossus-2")
    a = p.parse_args(argv)
    for rel in [*PAGES, *MEDIA]:
        if not (a.source / rel).is_file():
            raise SystemExit(f"introuvable : {a.source / rel}")
    for rel, (servi, langue) in PAGES.items():
        dest = PUBLIC / servi
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(retoucher((a.source / rel).read_text(encoding="utf-8"), servi, langue),
                        encoding="utf-8")
        print(f"page  {dest.relative_to(REPO_ROOT)}")
    (CIBLE / "media").mkdir(parents=True, exist_ok=True)
    for rel, nom in MEDIA.items():
        dest = CIBLE / "media" / nom
        shutil.copyfile(a.source / rel, dest)
        if nom in PARTAGE:
            compresser(dest)
        if nom in VIGNETTES:
            vignette(dest, CIBLE / "media" / VIGNETTES[nom])
            print(f"media {(CIBLE / 'media' / VIGNETTES[nom]).relative_to(REPO_ROOT)} (vignette)")
        print(f"media {dest.relative_to(REPO_ROOT)} ({dest.stat().st_size // 1024} Ko)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
