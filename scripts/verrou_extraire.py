# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Fiche technique sous inscription (lot 3) : sortir les valeurs verrouillées de dist/.

La fiche enveloppe chaque valeur verrouillée dans ``<smdc-v k="…">…</smdc-v>``
(site/src/content/verrou.ts). Ce script, lancé par ``make build`` juste après
``astro build`` :

1. VIDE chaque ``<smdc-v>`` de dist/ — la page publique ne porte plus que le 🔒 ;
2. range le contenu retiré dans site/.verrou/<chemin de page>.json, HORS de dist/.
   scripts/verrou_publier.py le pousse ensuite dans KV, où le Worker le relit pour
   une session valide.

🔴 FAIL-CLOSED. Une page servie sans Worker (``/fr/dc/x/index.html`` : `run_worker_first`
exclut les chemins à point) n'a rien à laisser fuir, puisque la valeur n'est plus dans le
fichier. scripts/check_verrou_servi.py refuse le déploiement si un ``<smdc-v>`` part plein.

Idempotent : une page déjà vidée (tous ses ``<smdc-v>`` vides) est laissée telle quelle et
son fichier .verrou n'est PAS réécrit — relancer le script ne remplace jamais les valeurs
par du vide.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DIST = RACINE / "site" / "dist"
SORTIE = RACINE / "site" / ".verrou"

BALISE = "smdc-v"
# Les attributs peuvent contenir l'identifiant de portée d'Astro (data-astro-cid-…).
MOTIF = re.compile(r"<smdc-v\b([^>]*)>(.*?)</smdc-v>", re.S)
MOTIF_CLE = re.compile(r'\bk="([^"]+)"')


def chemin_de_page(fichier: Path, dist: Path) -> str:
    """dist/fr/dc/x/index.html → /fr/dc/x/ (le chemin que le Worker reçoit)."""
    rel = fichier.relative_to(dist).as_posix()
    if rel.endswith("index.html"):
        rel = rel[: -len("index.html")]
    return "/" + rel


def extraire_page(html: str) -> tuple[str, dict[str, str]]:
    """Vide les <smdc-v> ; renvoie (html vidé, {clé: contenu})."""
    valeurs: dict[str, str] = {}

    def vider(m: re.Match) -> str:
        attrs, contenu = m.group(1), m.group(2)
        cle = MOTIF_CLE.search(attrs)
        if not cle:
            raise ValueError(f"<{BALISE}> sans attribut k : {m.group(0)[:120]}")
        if "<smdc-v" in contenu:
            raise ValueError(f"<{BALISE}> imbriqué sous la clé {cle.group(1)}")
        if cle.group(1) in valeurs:
            raise ValueError(f"clé {cle.group(1)} en double dans la page")
        valeurs[cle.group(1)] = contenu
        return f"<{BALISE}{attrs}></{BALISE}>"

    return MOTIF.sub(vider, html), valeurs


def main(dist: Path = DIST, sortie: Path = SORTIE) -> int:
    if not dist.is_dir():
        print(f"verrou_extraire : {dist} introuvable — rien à faire", file=sys.stderr)
        return 1
    pages = videes = deja = 0
    attendus: set[Path] = set()
    for f in sorted(dist.rglob("*.html")):
        html = f.read_text(encoding="utf-8")
        if "<smdc-v" not in html:
            continue
        pages += 1
        cible = sortie / (chemin_de_page(f, dist).strip("/") + ".json")
        attendus.add(cible)
        nouveau, valeurs = extraire_page(html)
        if all(v == "" for v in valeurs.values()):
            deja += 1
            continue
        cible.parent.mkdir(parents=True, exist_ok=True)
        cible.write_text(json.dumps(valeurs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        f.write_text(nouveau, encoding="utf-8")
        videes += 1
    # Une page qui n'est plus servie (fiche retirée, adresse changée — lot 2 : /dc/x/ →
    # /dc/x/tech/) ne garde pas ses valeurs ici : sinon verrou_publier les repousserait sous
    # une clé que plus aucune page ne lit. On ne retire QUE ce qu'aucune page de dist ne
    # réclame : une page déjà vidée garde ses valeurs (relance sur le même dist).
    perimees = [g for g in sortie.rglob("*.json") if g not in attendus] if sortie.is_dir() else []
    for g in perimees:
        g.unlink()
    print(f"verrou_extraire : {pages} page(s) à valeurs verrouillées — {videes} vidée(s), "
          f"{deja} déjà vide(s), {len(perimees)} périmée(s) retirée(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
