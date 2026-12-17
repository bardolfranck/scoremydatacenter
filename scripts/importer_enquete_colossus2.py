# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Importe l'enquête Colossus 2 (fichiers chartés) dans `site/public/fr/enquetes/colossus-2/`.

Les trois pages sont des documents AUTONOMES, écrits et relus hors du dépôt (agent rapports,
BAT de Franck le 2026-12-17). On les sert tels quels, à trois retouches près, toutes
mécaniques et vérifiées ici :

1. Polices : le lien Google Fonts est remplacé par les Chivo VARIABLES déjà servies par le
   site (`/fonts/`). Aucune requête vers un tiers : c'est la règle A-09 du site entier.
2. Adresse canonique ajoutée si la page n'en porte pas.
3. Images de partage compressées sous 300 Ko (aperçus WhatsApp), avec pngquant.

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
CIBLE = REPO_ROOT / "site" / "public" / "fr" / "enquetes" / "colossus-2"
SITE = "https://scoremydatacenter.org"

# fichier source (relatif au dossier source) → chemin servi (relatif à CIBLE)
PAGES = {
    "Enquete-V2/enquete-charte-SMDC.html": "index.html",
    "Enquete-V2/annexes-charte-SMDC.html": "annexes/index.html",
    "teaser-V3/teaser-colossus-2-charte-SMDC.html": "en-bref/index.html",
}
MEDIA = {
    "Enquete-V2/animation.mp4": "animation.mp4",
    "Enquete-V2/carte.png": "carte.png",
    "Enquete-V2/chronologie.png": "chronologie.png",
    "Enquete-V2/partage.png": "partage.png",
    "Enquete-V2/emissions.csv": "emissions.csv",
    "Enquete-V2/epa.csv": "epa.csv",
    "Enquete-V2/population.csv": "population.csv",
    # La carte de partage à la charte (2026-12-17) : l'og:image des trois pages.
    "teaser-V3/colossus-2-partage-charte.jpg": "colossus-2-partage-charte.jpg",
}
PARTAGE = {"partage.png", "colossus-2-partage-charte.jpg"}
MEDIA_CITE = re.compile(r"/fr/enquetes/colossus-2/media/([^\"'#?) ]+)")
PLAFOND_PARTAGE = 300 * 1024

COPERNICUS = "Contient des données Copernicus Sentinel modifiées"
GOOGLE_FONTS = re.compile(
    r'[ \t]*<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', re.I)
POLICES = """<style>
@font-face{font-family:"Chivo";src:url("/fonts/chivo-var.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"Chivo Mono";src:url("/fonts/chivo-mono-var.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
</style>
"""


def retoucher(html: str, servi: str) -> str:
    if COPERNICUS not in html:
        raise SystemExit(f"{servi} : mention Copernicus absente — import refusé")
    if "à paraître" in html:
        raise SystemExit(f"{servi} : « à paraître » encore présent — import refusé")
    if not GOOGLE_FONTS.search(html):
        raise SystemExit(f"{servi} : lien Google Fonts introuvable — la page a changé, relire")
    html = GOOGLE_FONTS.sub("", html)
    html = html.replace("</head>", POLICES + "</head>", 1)
    if 'rel="canonical"' not in html:
        url = f"{SITE}/fr/enquetes/colossus-2/" + servi.removesuffix("index.html")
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


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--source", required=True, type=Path, help="dossier _GPT-Colossus-2")
    a = p.parse_args(argv)
    for rel in [*PAGES, *MEDIA]:
        if not (a.source / rel).is_file():
            raise SystemExit(f"introuvable : {a.source / rel}")
    for rel, servi in PAGES.items():
        dest = CIBLE / servi
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(retoucher((a.source / rel).read_text(encoding="utf-8"), servi),
                        encoding="utf-8")
        print(f"page  {dest.relative_to(REPO_ROOT)}")
    (CIBLE / "media").mkdir(parents=True, exist_ok=True)
    for rel, nom in MEDIA.items():
        dest = CIBLE / "media" / nom
        shutil.copyfile(a.source / rel, dest)
        if nom in PARTAGE:
            compresser(dest)
        print(f"media {dest.relative_to(REPO_ROOT)} ({dest.stat().st_size // 1024} Ko)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
