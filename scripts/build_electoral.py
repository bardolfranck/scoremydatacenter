# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Volet « Électoral » du portrait : une tranche par fiche servie, pays par pays.

🔴 HORS NOTE PAR CONSTRUCTION (spec R&D 2026-11-29, §2 ; GO Franck 2026-11-29 pour la
France, 2026-11-30 pour les Pays-Bas et les États-Unis). Ce script vit sous scripts/,
jamais sous engine/ : aucun module de calcul ne lit les tables électorales (garde :
engine/tests/test_volet_electoral.py). La sortie va dans site/.generated/, hors de
public/ : elle n'est lue qu'au build, par le portrait, et n'est jamais servie en bloc.

Entrées (newsroom, versées par codeur-site), un dossier par pays :
  electoral/fr/electoral_fr_communes.json   {INSEE: [un bloc par scrutin et par tour]}
  electoral/nl/electoral_nl_gemeenten.json  {GMxxxx: [un bloc par scrutin, et par waterschap]}
  electoral/us/electoral_us_unites.json     {GEOID: {scrutins: [un bloc par scrutin et par tour]}}
  electoral/<pays>/fiches_communes.json     {fiche: {communes: [{insee, nom}], …}}
  electoral/us/fiches_unites.json           {fiche: {unites: [{geoid, nom}], …}}

Chaque pays garde la forme de ses fichiers officiels ; un ADAPTATEUR la ramène à une forme
commune (scrutins → tours → lignes {participation, resultats} → source), sans rien calculer :
il renomme et regroupe, il n'additionne jamais. Les libellés de colonnes restent ceux de la
source.

EXHAUSTIVITÉ BLOQUANTE (§8). Chaque fiche servie d'un pays couvert a ses communes, et chaque
commune a tous les scrutins du panel du pays — des lignes officielles, ou un statut qui dit
pourquoi il n'y en a pas. Un trou arrête le build : un scrutin ne disparaît jamais en
silence. Une fiche « a_trancher » (unité non tranchée, en attente d'une décision) n'a pas
de volet ; elle est listée au build, jamais oubliée.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
NEWSROOM = REPO.parent / "smdc-newsroom"
DC_DIR = REPO / "site" / "public" / "data" / "dc"
OUT = REPO / "site" / ".generated" / "electoral.json"

# FR — tous les scrutins généraux au suffrage direct, tous les tours (§3). Ordre fixe.
PANEL_FR = (
    ("municipales", ("T1", "T2")),
    ("legislatives", ("T1", "T2")),
    ("europeennes", ("unique",)),
    ("presidentielle", ("T1", "T2")),
    ("regionales", ("T1", "T2")),
    ("departementales", ("T1", "T2")),
)
PANEL = PANEL_FR  # nom historique, lu par les tests

# NL — le dernier scrutin de chaque type élu au suffrage direct (dictionnaire électoral,
# section NL). Un tour unique ; le waterschap a un bloc PAR waterschap de la gemeente.
PANEL_NL = (
    ("TK", "tweede_kamer"),
    ("EP", "europees_parlement"),
    ("PS", "provinciale_staten"),
    ("AB", "waterschap"),
    ("GR", "gemeenteraad"),
)


def _fr(table: dict, insee: str, trous: list[str], dc_id: str) -> list | None:
    blocs = table.get(insee)
    if blocs is None:
        trous.append(f"{dc_id} : commune {insee} absente de la table")
        return None
    par_cle = {(b["type"], b["tour"]): b for b in blocs}
    scrutins = []
    for typ, tours in PANEL_FR:
        ts = []
        for tour in tours:
            b = par_cle.get((typ, tour))
            if b is None or not (b.get("lignes") or b.get("statut")):
                trous.append(f"{dc_id} : {insee} {typ} {tour} sans lignes ni statut")
                continue
            ts.append(b)
        scrutins.append({"type": typ, "tours": ts})
    return scrutins


def _nl_bloc(b: dict) -> dict:
    """Un bloc EML (ou le fichier du CSB) ramené à la forme commune — renommer, jamais calculer."""
    src = b.get("source") or {}
    out = {
        "tour": "unique",
        "date": b.get("date"),
        "millesime": int(str(b.get("date", "0000"))[:4]),
        "source": {
            # Le lien mène à la page officielle du jeu (Kiesraad) ou au fichier du bureau
            # central (CSB communal) — jamais au zip brut, illisible pour un lecteur.
            "fichier": src.get("fichier") or src.get("jeu"),
            "jeu": src.get("jeu"),
            "mention": src.get("mention", ""),
            "consulte": src.get("consulte"),
        },
    }
    if b.get("waterschap") or str(b.get("scrutin", "")).startswith("AB"):
        out["libelle"] = b.get("ElectionName") or b.get("waterschap")
    if b.get("variante"):
        out["variante"] = b["variante"]
    if b.get("statut"):
        out["statut"] = b["statut"]
        out["raison"] = b.get("raison")
        return out
    # Compteurs : la clé est le libellé de la source (élément EML + ReasonCode, ou libellé du CSB).
    participation = {}
    for c in b.get("compteurs") or []:
        if "element" in c:
            cle = c["element"] + (f" {c['ReasonCode']}" if c.get("ReasonCode") else "")
            participation[cle] = c.get("valeur")
        else:
            participation[c.get("libelle", "")] = c.get("Totaal")
    elues = {e.get("AffiliationIdentifier"): e.get("Elected") for e in (b.get("listes_elues") or [])}
    resultats = []
    for l in b.get("listes") or []:
        r = dict(l)
        if elues and l.get("AffiliationIdentifier") in elues:
            r["Elected"] = elues[l["AffiliationIdentifier"]]
        resultats.append(r)
    out["lignes"] = [{"participation": participation, "resultats": resultats}]
    if b.get("listes_elues") is None and b.get("listes_elues_raison"):
        out["raison"] = b["listes_elues_raison"]
    return out


def _nl(table: dict, insee: str, trous: list[str], dc_id: str) -> list | None:
    blocs = table.get(insee)
    if blocs is None:
        trous.append(f"{dc_id} : gemeente {insee} absente de la table")
        return None
    scrutins = []
    for prefixe, typ in PANEL_NL:
        ts = [_nl_bloc(b) for b in blocs if str(b.get("scrutin", "")).startswith(prefixe)]
        ts = [t for t in ts if t.get("lignes") or t.get("statut")]
        if not ts:
            trous.append(f"{dc_id} : {insee} {typ} sans lignes ni statut")
            continue
        scrutins.append({"type": typ, "tours": ts, "plusieurs": len(ts) > 1})
    return scrutins


# US — le county (ou la town, là où la source publie par town), panel tranché le
# 2026-11-29 : présidentielle, Sénat (dernier scrutin de CHAQUE siège), Chambre, gouverneur ;
# runoffs et partielles comme tours ; résultats CERTIFIÉS seulement, sinon un statut.
PANEL_US = ("presidentielle", "senat", "chambre", "gouverneur")


def _us_bloc(b: dict) -> dict:
    """Un bloc US ramené à la forme commune — renommer, jamais calculer."""
    out = {"tour": b.get("tour"), "date": b.get("date"), "millesime": b.get("millesime")}
    src = b.get("source") or (b.get("sources") or [{}])[0]
    if src:
        organe = src.get("organe", "")
        out["source"] = {
            # La page officielle d'abord : lisible par un humain ; le fichier sinon.
            "fichier": src.get("page") or src.get("fichier"),
            "mention": organe,
            "consulte": src.get("consulte"),
        }
    if b.get("statut"):
        out["statut"] = b["statut"]
        out["raison"] = b.get("raison")
        return out
    lignes = []
    for l in b.get("lignes") or []:
        sous = " · ".join(str(x) for x in (l.get("contest"), l.get("district")) if x)
        lignes.append({"sous": sous or None, "participation": {}, "resultats": l.get("resultats") or []})
    out["lignes"] = lignes
    return out


def _us(table: dict, geoid: str, trous: list[str], dc_id: str) -> list | None:
    unite = table.get(geoid)
    if unite is None:
        trous.append(f"{dc_id} : unité {geoid} absente de la table")
        return None
    scrutins = []
    for typ in PANEL_US:
        ts = [_us_bloc(b) for b in unite.get("scrutins", []) if b.get("type") == typ]
        ts = [t for t in ts if t.get("lignes") or t.get("statut")]
        if not ts:
            trous.append(f"{dc_id} : {geoid} {typ} sans lignes ni statut")
            continue
        scrutins.append({"type": typ, "tours": ts})
    return scrutins


def _carte_us(carte: dict) -> dict:
    """fiches_unites.json (US) → la forme {communes: [{insee, nom}]} des autres pays."""
    return {k: {"communes": [{"insee": u["geoid"], "nom": u["nom"]} for u in v.get("unites", [])]}
            for k, v in carte.items()}


PAYS = {
    "FR": ("fr", "electoral_fr_communes.json", _fr),
    "NL": ("nl", "electoral_nl_gemeenten.json", _nl),
    "US": ("us", "electoral_us_unites.json", _us),
}
CARTES = {"US": "fiches_unites.json"}


def _fiches_servies(pays: str) -> list[str]:
    ids = []
    for f in sorted(DC_DIR.glob("*.json")):
        dc = json.loads(f.read_text(encoding="utf-8"))
        if dc.get("country") == pays and not dc.get("gone"):
            ids.append(dc["id"])
    return ids


def construire(pays_filtre: tuple[str, ...] | None = None) -> tuple[dict, list[str], list[str]]:
    out: dict = {}
    trous: list[str] = []
    attente: list[str] = []
    for pays, (dossier, nom_table, adapter) in PAYS.items():
        if pays_filtre and pays not in pays_filtre:
            continue
        source = NEWSROOM / "electoral" / dossier
        if not (source / nom_table).exists():
            continue  # pays pas encore versé : pas de volet, pas de trou
        table = json.loads((source / nom_table).read_text(encoding="utf-8"))
        carte = json.loads((source / CARTES.get(pays, "fiches_communes.json")).read_text(encoding="utf-8"))
        if pays == "US":
            carte = _carte_us(carte)
        for dc_id in _fiches_servies(pays):
            entree = carte.get(dc_id)
            if entree and entree.get("statut") == "a_trancher":
                attente.append(f"{dc_id} : {entree.get('raison', 'unité à trancher')}")
                continue
            if not entree or not entree.get("communes"):
                trous.append(f"{dc_id} : aucune commune")
                continue
            communes = []
            for c in entree["communes"]:
                scrutins = adapter(table, c["insee"], trous, dc_id)
                if scrutins is not None:
                    communes.append({"insee": c["insee"], "nom": c["nom"], "scrutins": scrutins})
            out[dc_id] = {
                "pays": pays,
                "communes": communes,
                # Pourquoi plusieurs communes : un acte officiel qui les nomme, ou un point trop
                # imprécis près d'une limite. Dit tel quel ; jamais d'addition entre communes.
                "plusieurs": ("document" if entree.get("preuve_multi") else "limite")
                if len(communes) > 1 else None,
            }
    return out, trous, attente


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if not (NEWSROOM / "electoral").exists():
        # Sans newsroom (CI) : fichier vide, le portrait n'affiche pas le volet.
        OUT.write_text("{}", encoding="utf-8")
        print("electoral: newsroom absente — volet non rendu")
        return 0
    out, trous, attente = construire()
    if trous:
        print("electoral: EXHAUSTIVITÉ ROMPUE — build arrêté :\n  - " + "\n  - ".join(trous[:40]),
              file=sys.stderr)
        return 1
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    par_pays: dict[str, int] = {}
    for v in out.values():
        par_pays[v["pays"]] = par_pays.get(v["pays"], 0) + 1
    n_multi = sum(1 for v in out.values() if v["plusieurs"])
    print(f"electoral: {par_pays} fiches · {n_multi} sur plusieurs communes · panel complet")
    if attente:
        print(f"electoral: {len(attente)} fiche(s) sans volet, unité à trancher :\n  - " + "\n  - ".join(attente))
    return 0


if __name__ == "__main__":
    sys.exit(main())
