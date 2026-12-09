# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Pousse les valeurs verrouillées (site/.verrou/) dans KV, avant ``wrangler deploy`` (lot 3).

Clé KV : ``v1:<chemin de page>`` (``v1:/fr/dc/x/``), valeur : le JSON {clé: fragment HTML}
écrit par scripts/verrou_extraire.py. Le Worker la relit pour une session valide.

Ne réécrit QUE les pages dont le contenu a changé : les empreintes de ce qui est déjà dans
KV vivent dans site/.verrou-kv.json (état local du poste qui déploie, comme site/.indexnow/).
Le manifeste n'est mis à jour qu'après un lot accepté par Cloudflare : un envoi interrompu
reprend là où il s'est arrêté. ``--tout`` ignore le manifeste (KV vidé à la main, etc.).
``--local`` écrit dans le KV simulé de ``wrangler dev`` (essais).

Code de sortie non nul au moindre lot refusé : ``make deploy`` s'arrête AVANT de publier
des pages dont les valeurs ne seraient pas dans KV.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SITE = RACINE / "site"
SOURCE = SITE / ".verrou"
MANIFESTE = SITE / ".verrou-kv.json"
TMP = SITE / ".verrou-envoi"
PREFIXE = "v1:"
# Limites de `wrangler kv bulk put` : 10 000 paires et 100 Mo par requête. On reste loin.
MAX_PAIRES = 5000
MAX_OCTETS = 40 * 1024 * 1024


def cle_kv(fichier: Path) -> str:
    rel = fichier.relative_to(SOURCE).as_posix()[: -len(".json")]
    return f"{PREFIXE}/{rel}/"


def lots(paires: list[dict]) -> list[list[dict]]:
    out: list[list[dict]] = []
    cur: list[dict] = []
    taille = 0
    for p in paires:
        t = len(p["value"].encode("utf-8")) + len(p["key"]) + 32
        if cur and (len(cur) >= MAX_PAIRES or taille + t > MAX_OCTETS):
            out.append(cur)
            cur, taille = [], 0
        cur.append(p)
        taille += t
    if cur:
        out.append(cur)
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tout", action="store_true", help="ignorer le manifeste, tout renvoyer")
    ap.add_argument("--local", action="store_true", help="KV simulé de wrangler dev")
    args = ap.parse_args()

    if not SOURCE.is_dir():
        print(f"🔴 verrou_publier : {SOURCE} absent — lancer `make build` d'abord", file=sys.stderr)
        return 1
    manifeste_path = MANIFESTE.with_suffix(".local.json") if args.local else MANIFESTE
    deja: dict[str, str] = {}
    if manifeste_path.is_file() and not args.tout:
        deja = json.loads(manifeste_path.read_text(encoding="utf-8"))

    paires: list[dict] = []
    empreintes: dict[str, str] = {}
    total = 0
    for f in sorted(SOURCE.rglob("*.json")):
        total += 1
        valeur = f.read_text(encoding="utf-8")
        k = cle_kv(f)
        h = hashlib.sha256(valeur.encode("utf-8")).hexdigest()
        empreintes[k] = h
        if deja.get(k) != h:
            paires.append({"key": k, "value": valeur})
    if total == 0:
        print("🔴 verrou_publier : aucune page verrouillée à publier — la fiche a perdu son verrou ?", file=sys.stderr)
        return 1
    print(f"verrou_publier : {total} page(s), {len(paires)} à écrire dans KV")

    TMP.mkdir(exist_ok=True)
    mode = "--local" if args.local else "--remote"
    for i, lot in enumerate(lots(paires), 1):
        fichier = TMP / f"lot-{i}.json"
        fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")
        r = subprocess.run(
            ["npx", "wrangler", "kv", "bulk", "put", str(fichier), "--binding", "VERROU",
             "--config", "wrangler.worker.jsonc", mode],
            cwd=SITE,
        )
        fichier.unlink()
        if r.returncode != 0:
            print(f"🔴 verrou_publier : lot {i} refusé (code {r.returncode}) — déploiement arrêté", file=sys.stderr)
            return r.returncode or 1
        for p in lot:
            deja[p["key"]] = empreintes[p["key"]]
        manifeste_path.write_text(json.dumps(deja, separators=(",", ":")), encoding="utf-8")
        print(f"  lot {i} : {len(lot)} page(s) écrites")
    print("✓ verrou_publier : KV à jour")
    return 0


if __name__ == "__main__":
    sys.exit(main())
