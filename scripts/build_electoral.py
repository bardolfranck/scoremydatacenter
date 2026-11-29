# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Volet « Électoral » du portrait : une tranche par fiche française servie.

🔴 HORS NOTE PAR CONSTRUCTION (spec R&D 2026-11-29, §2 ; GO Franck 2026-11-29). Ce script
vit sous scripts/, jamais sous engine/ : aucun module de calcul ne lit la table électorale
(garde : engine/tests/test_volet_electoral.py). La sortie va dans site/.generated/, hors de
public/ : elle n'est lue qu'au build, par le portrait, et n'est jamais servie en bloc.

Entrées (newsroom, versées par codeur-site) :
  electoral/fr/electoral_fr_communes.json   {INSEE: [un bloc par scrutin et par tour]}
  electoral/fr/fiches_communes.json         {fiche: {communes: [{insee, nom}], …}}

EXHAUSTIVITÉ BLOQUANTE (§8). Chaque fiche FR servie a ses communes, et chaque commune a
les 11 tours des 6 scrutins — soit des lignes officielles, soit un statut qui dit pourquoi
il n'y en a pas. Un trou arrête le build : un scrutin ne disparaît jamais en silence.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
NEWSROOM = REPO.parent / "smdc-newsroom"
SOURCE = NEWSROOM / "electoral" / "fr"
DC_DIR = REPO / "site" / "public" / "data" / "dc"
OUT = REPO / "site" / ".generated" / "electoral-fr.json"

# Le panel : TOUS les scrutins généraux au suffrage direct, tous les tours (§3). L'ordre
# d'affichage est fixe, chronologique décroissant — aucun scrutin n'est mis en avant.
PANEL = (
    ("municipales", ("T1", "T2")),
    ("legislatives", ("T1", "T2")),
    ("europeennes", ("unique",)),
    ("presidentielle", ("T1", "T2")),
    ("regionales", ("T1", "T2")),
    ("departementales", ("T1", "T2")),
)


def _fiches_fr_servies() -> list[str]:
    ids = []
    for f in sorted(DC_DIR.glob("*.json")):
        dc = json.loads(f.read_text(encoding="utf-8"))
        if dc.get("country") == "FR" and not dc.get("gone"):
            ids.append(dc["id"])
    return ids


def construire() -> tuple[dict, list[str]]:
    table = json.loads((SOURCE / "electoral_fr_communes.json").read_text(encoding="utf-8"))
    carte = json.loads((SOURCE / "fiches_communes.json").read_text(encoding="utf-8"))
    out: dict = {}
    trous: list[str] = []
    for dc_id in _fiches_fr_servies():
        entree = carte.get(dc_id)
        if not entree or not entree.get("communes"):
            trous.append(f"{dc_id} : aucune commune")
            continue
        communes = []
        for c in entree["communes"]:
            blocs = table.get(c["insee"])
            if blocs is None:
                trous.append(f"{dc_id} : commune {c['insee']} absente de la table")
                continue
            par_cle = {(b["type"], b["tour"]): b for b in blocs}
            scrutins = []
            for typ, tours in PANEL:
                ts = []
                for tour in tours:
                    b = par_cle.get((typ, tour))
                    if b is None or not (b.get("lignes") or b.get("statut")):
                        trous.append(f"{dc_id} : {c['insee']} {typ} {tour} sans lignes ni statut")
                        continue
                    ts.append(b)
                scrutins.append({"type": typ, "tours": ts})
            communes.append({"insee": c["insee"], "nom": c["nom"], "scrutins": scrutins})
        out[dc_id] = {
            "communes": communes,
            # Pourquoi plusieurs communes : un acte officiel qui les nomme, ou un point trop
            # imprécis près d'une limite. Dit tel quel ; jamais d'addition entre communes.
            "plusieurs": ("document" if entree.get("preuve_multi") else "limite")
            if len(communes) > 1 else None,
        }
    return out, trous


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if not (SOURCE / "electoral_fr_communes.json").exists():
        # Sans newsroom (CI) : fichier vide, le portrait n'affiche pas le volet.
        OUT.write_text("{}", encoding="utf-8")
        print("electoral: table absente (pas de newsroom) — volet non rendu")
        return 0
    out, trous = construire()
    if trous:
        print("electoral: EXHAUSTIVITÉ ROMPUE — build arrêté :\n  - " + "\n  - ".join(trous[:40]),
              file=sys.stderr)
        return 1
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    n_multi = sum(1 for v in out.values() if v["plusieurs"])
    print(f"electoral: {len(out)} fiches FR · {n_multi} sur plusieurs communes · 6 scrutins, 11 tours chacune")
    return 0


if __name__ == "__main__":
    sys.exit(main())
