# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Importe la table R&D des fourchettes de localité → data/locality_uncertainty.json.

Une fiche dont la position n'est connue qu'à la ville (commune|county|district) ne sait pas
quelles valeurs F1 (distance aux aires protégées) et F2 (sol) son bâtiment porterait. R&D a
calculé, sur la zone de la localité, les COMBINAISONS F1 × F2 qui existent au même endroit sur
une tache d'au moins 1 ha (seuil validé par Franck, 2026-12-31). On ne stocke que ces faits
bruts et leur provenance — JAMAIS de lettre : le moteur recalcule la fourchette à chaque build,
pour qu'elle suive tout autre indicateur qui bougerait.

Usage : uv run python scripts/import_locality_uncertainty.py <table-rd.json>
"""
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "locality_uncertainty.json"


def _combos(s: str) -> list[dict]:
    out = []
    for part in (s or "").split(";"):
        part = part.strip()
        if not part:
            continue
        f1, f2 = (x.strip() for x in part.split("|"))
        out.append({"F1": f1, "F2": f2})
    return out


def main(src: str) -> None:
    rows = json.loads(Path(src).read_text())
    table = {}
    for r in sorted(rows, key=lambda r: r["id"]):
        combos = _combos(r.get("combinaisons_possibles_1ha"))
        if not combos:
            raise SystemExit(f"{r['id']}: aucune combinaison — refus (une fourchette vide n'existe pas)")
        table[r["id"]] = {
            "combos": combos,
            "threshold_ha": 1,
            # Valeurs F1/F2 du point au moment du calcul : si la fiche est recalée et que ces
            # valeurs changent, la fourchette est périmée et le moteur refuse de la servir.
            "point": {"F1": r["F1_point"], "F2": r["F2_point"]},
            "zone_source": r["zone_source"],
            "zone_km2": r.get("zone_km2"),
            "F1_d_min_m": r.get("F1_d_min_m"),
            "F1_d_max_m": r.get("F1_d_max_m"),
            "F2_parts": json.loads(r["F2_parts"]) if isinstance(r.get("F2_parts"), str) else r.get("F2_parts"),
            "accessed": r.get("date_lecture") or "2026-12-31",
            "method": "agent-RD, calcul-rd-fourchette-localite-2026-12-31 (OSM ODbL / TIGERweb 2020 ; WDPA / PAD-US GAP 1–2 ; Sentinel-2 IO 2023 / NLCD 2021)",
        }
    OUT.write_text(json.dumps(table, ensure_ascii=False, indent=2) + "\n")
    print(f"locality_uncertainty: {len(table)} fiches → {OUT}")


if __name__ == "__main__":
    main(sys.argv[1])
