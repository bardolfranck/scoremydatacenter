# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Barrière de déploiement : aucune valeur verrouillée ne part dans dist/ (lot 3).

Refuse le déploiement (code 1) si :

1. un ``<smdc-v>`` de dist/ n'est pas vide — la valeur partirait en clair, y compris par
   ``…/index.html`` que le Worker ne voit jamais ;
2. une page à ``<smdc-v>`` n'a pas son fichier site/.verrou/…json, ou si ses clés ne
   correspondent pas — l'inscrit verrait des 🔒 à la place des valeurs ;
3. un texte verrouillé assez long pour être de la prose (synthèse, source) se retrouve
   ailleurs dans la même page — une fuite par un autre canal (meta, JSON-LD, script…).
   Les valeurs courtes (« 17,6 », « Modéré ») ne sont pas cherchées : elles apparaissent
   légitimement ailleurs, et la règle est de ne pas réécrire le reste de la fiche.
"""

from __future__ import annotations

import html as htmllib
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE / "scripts"))
from verrou_extraire import DIST, MOTIF, MOTIF_CLE, SORTIE, chemin_de_page  # noqa: E402

PROSE_MIN = 40
BALISES = re.compile(r"<[^>]+>")
ESPACES = re.compile(r"\s+")


def texte(fragment: str) -> str:
    return ESPACES.sub(" ", htmllib.unescape(BALISES.sub(" ", fragment))).strip()


def verifier(dist: Path = DIST, sortie: Path = SORTIE) -> list[str]:
    fautes: list[str] = []
    pages = 0
    for f in sorted(dist.rglob("*.html")):
        page = f.read_text(encoding="utf-8")
        if "<smdc-v" not in page:
            continue
        pages += 1
        chemin = chemin_de_page(f, dist)
        cles = []
        for m in MOTIF.finditer(page):
            k = MOTIF_CLE.search(m.group(1))
            cles.append(k.group(1) if k else "?")
            if m.group(2) != "":
                fautes.append(f"{chemin} : <smdc-v k={cles[-1]}> part PLEIN (valeur en clair)")
        if "<smdc-v" in page and not cles:
            fautes.append(f"{chemin} : <smdc-v> mal formé")
        side = sortie / (chemin.strip("/") + ".json")
        if not side.is_file():
            fautes.append(f"{chemin} : pas de {side.name} dans {sortie.name}/ — l'inscrit ne verrait que des 🔒")
            continue
        valeurs = json.loads(side.read_text(encoding="utf-8"))
        if sorted(valeurs) != sorted(cles):
            fautes.append(f"{chemin} : clés .verrou ≠ clés de la page")
        reste = MOTIF.sub("", page)
        # Deux lectures : le texte visible, et le source brut (attributs meta, JSON-LD).
        visible = texte(reste)
        brut = ESPACES.sub(" ", htmllib.unescape(reste))
        for k, frag in valeurs.items():
            t = texte(frag)
            if len(t) >= PROSE_MIN and (t in visible or t in brut):
                fautes.append(f"{chemin} : le texte verrouillé {k} apparaît ailleurs dans la page")
    if pages == 0:
        fautes.append("aucune page à <smdc-v> dans dist/ — la fiche a perdu son verrou ?")
    return fautes


def main() -> int:
    fautes = verifier()
    if fautes:
        print(f"🔴 check_verrou_servi : {len(fautes)} faute(s)")
        for x in fautes[:30]:
            print("  ·", x)
        return 1
    print("✓ check_verrou_servi : aucune valeur verrouillée dans dist/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
