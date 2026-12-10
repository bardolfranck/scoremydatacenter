# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""GATE de déploiement : valide le CORPUS RÉEL du newsroom (les ~1446 fiches servies),
pas les 2 fixtures du dépôt.

Raison d'être (incident 2026-09-30) : `make validate` réussissait sur les 2 fixtures
data/datacenters/ pendant que le build cassait sur les 1446 fiches du newsroom (KeyError
E6 : un indicateur de méthodo absent d'une fiche). Un gate qui ne voit pas le vrai corpus
n'est pas un gate.

Exigences (chef) :
  1. ÉCHOUE en SORTIE NON-NULLE, pas en imprimant un rapport (sinon ce n'est pas un gate).
  2. REFUSE un corpus absent ou TRONQUÉ : newsroom non monté, ou nombre de fiches sous un
     plancher (voir les 2 fixtures au lieu de 1446) → plantage, jamais vert.

Contrôles par fiche :
  · GATE 1 — jeu d'indicateurs COMPLET (chaque indicateur de la méthodo active présent) ;
  · GATE 8 — indicateur project/process mvp `not_collected` sur une fiche `published` (interdit) ;
  · SCORING — score_datacenter() ne lève AUCUNE exception (le contrôle qui aurait attrapé le
    KeyError E6).

    make validate-corpus
    NEWSROOM_CAL=/path NEWSROOM_MIN=500 make validate-corpus
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.core import datacenter_paths, load_methodology, watchlist_paths   # noqa: E402
from engine.scoring import score_datacenter                  # noqa: E402
from engine.validate import (_schema_errors, geo_gate, operator_gate, position_gate,  # noqa: E402
                             precision_gate,
                             prose_gate, statut_gate, filigrane_gate, grandeurs_gate,
                             hors_service_gate, nom_et_statut_gate,
                             official_documents_gate, documents_dictionary_gate)

CAL = Path(os.environ.get("NEWSROOM_CAL",
                          Path(__file__).resolve().parent.parent.parent / "smdc-newsroom" / "calibration"))
MIN_FICHES = int(os.environ.get("NEWSROOM_MIN", "500"))   # plancher anti-corpus-tronqué


def _methodology_sets(m: dict) -> tuple[set[str], set[str]]:
    """(tous les indicateurs, ceux project/process mvp) — lus à la source, jamais devinés.

    Une heuristique qui reconnaît un indicateur à la présence de `pillar`/`weight_in_pillar`
    ramasse aussi ce qui lui ressemble ailleurs dans la méthodo. Un gate ne devine pas le
    périmètre qu'il contrôle.
    """
    inds = m["indicators"]
    # Même exemption que `engine.validate` : un indicateur INFORMATIONNEL est mvp mais non noté,
    # donc hors GATE 8 — sinon ce gate ajouterait une obligation de collecte avant publication
    # que personne n'a décidée. Les deux implémentations de GATE 8 doivent dire la MÊME chose.
    return ({i["id"] for i in inds},
            {i["id"] for i in inds
             if i.get("block") in ("project", "process") and i.get("mvp") and not i.get("informational")})


def _fiches() -> list[Path]:
    """EXACTEMENT les fiches que le build score — `datacenter_paths`, l'accesseur du moteur.

    Un glob maison redonne un autre périmètre : `datacenters*/*.json` ramassait les 8 fiches
    `il-*.draft.json` que le build écarte volontairement (`_AUX_SUFFIXES`), soit 1446 contre
    1438. Un gate qui refuse le deploy sur un fichier qui ne part jamais en prod finit
    contourné — et un gate contourné ne protège rien.
    """
    return datacenter_paths(CAL)


def retraits_gate(cal: Path, paths: list[Path]) -> list[str]:
    reg = cal / "retraits.json"
    if not reg.is_file():
        return []
    try:
        retires = {r["id"]: r for r in json.loads(reg.read_text())}
    except (ValueError, KeyError, TypeError) as exc:
        return [f"GATE RETRAITS: registre illisible {reg} ({exc}) — corriger avant tout déploiement"]
    servis = {p.stem for p in paths}
    return [f"GATE RETRAITS: {i} est servi alors qu'il est RETIRÉ ({retires[i].get('type')} — "
            f"{retires[i].get('motif')}, {retires[i].get('date')}) : un producteur l'a recréé ; "
            f"le retirer du corpus, et corriger le producteur" for i in sorted(servis & set(retires))]


def main() -> int:
    # --- garde 1 : corpus présent
    if not CAL.is_dir():
        print(f"GATE CORPUS: newsroom introuvable à {CAL} — clone smdc-newsroom ou fixe NEWSROOM_CAL",
              file=sys.stderr)
        return 2
    paths = _fiches()
    # --- garde 2 : corpus non tronqué (jamais valider 2 fixtures pour ~1446 fiches)
    if len(paths) < MIN_FICHES:
        print(f"GATE CORPUS: {len(paths)} fiche(s) trouvée(s) sous le plancher {MIN_FICHES} — "
              f"corpus tronqué ou absent ({CAL}). Refus (ce n'est pas le corpus réel).", file=sys.stderr)
        return 2

    methodology = load_methodology()

    # --- garde 3 : la MÉTHODO ELLE-MÊME est valide (trou symétrique, 2026-10-06)
    # Ce gate est né parce que `make validate` ne voyait pas le vrai corpus. Le trou miroir
    # vient de se payer : il voit le corpus mais PAS le schéma de la méthodo, donc v0.3.0 a
    # été déployée avec un `calibration_status` hors énumération. Toute la suite de gates
    # s'arrête sur cette erreur structurelle (`run_gates` rend la main dès là), autrement dit
    # une méthodo invalide ÉTEINT les autres contrôles en silence. Le chemin de déploiement
    # doit donc valider les DEUX : les fiches contre la méthodo, et la méthodo contre son schéma.
    meth_schema = json.loads((Path(__file__).resolve().parent.parent
                              / "data" / "schema" / "methodology.schema.json").read_text())
    if erreurs := _schema_errors(methodology, meth_schema, "methodology"):
        for e in erreurs:
            print(e, file=sys.stderr)
        print(f"GATE MÉTHODO: {len(erreurs)} violation(s) du schéma — refus avant de regarder "
              f"les fiches (une méthodo invalide rendrait tous les autres gates muets).",
              file=sys.stderr)
        return 2

    # --- garde 4 : chaque FICHE est valide contre SON schéma (le trou jumeau, 2026-10-09)
    # La garde 3 valide la méthodo contre son schéma, les contrôles par fiche valident les fiches
    # contre la MÉTHODO — mais personne ne validait les fiches contre `datacenter.schema.json`.
    # Ce contrôle existait, dans `run_gates`, qui ne voit que les 2 fixtures du dépôt : elles
    # passaient, et le corpus réel dérivait. Mesuré le jour où on l'a branché : 13 528 écarts,
    # 26 causes — presque toutes des motifs DÉLIBÉRÉS que le schéma ne connaissait pas (provenance
    # OSM, raison d'un `not_collected`, développeur ICPE, dérogation géo, lead bilingue). Un
    # schéma qui ne voit jamais la donnée ne décrit plus rien.
    dc_schema = json.loads((Path(__file__).resolve().parent.parent
                            / "data" / "schema" / "datacenter.schema.json").read_text())

    meth_ids, scored_pp = _methodology_sets(methodology)
    na_allowed = {i["id"] for i in methodology["indicators"] if i.get("not_applicable_allowed")}
    problems: list[str] = []
    scored = 0

    for p in paths:
        label = p.name
        try:
            dc = json.loads(p.read_text())
        except Exception as e:  # noqa: BLE001
            problems.append(f"{label}: JSON illisible ({e})")
            continue
        problems += _schema_errors(dc, dc_schema, label)
        inds = {i["id"]: i for i in dc.get("indicators", [])}
        # GATE 1 — set complet
        missing = meth_ids - set(inds)
        if missing:
            problems.append(f"GATE 1 {label}: indicateurs absents {sorted(missing)}")
        # SCORING — aucune exception (le contrôle qui aurait attrapé le KeyError E6).
        # Remonté AVANT la GATE 8 : celle-ci a maintenant besoin de la note dérivée, et une
        # fiche non scorable est déjà signalée ici — on ne la juge pas deux fois.
        note_axe_projet = None
        try:
            note_axe_projet = score_datacenter(dc, methodology)["grades"]["project_process"].get("grade")
            scored += 1
        except Exception as e:  # noqa: BLE001
            problems.append(f"SCORING {label}: {type(e).__name__}: {str(e)[:120]}")

        # 🔴 GATE 8 — RÉ-ANCRÉE SUR LA NOTE DÉRIVÉE (arbitrage Franck 2026-10-26).
        # Elle ne se déclenchait que sur `publication.status == "published"` : un champ qui
        # vaut `draft` sur 3 267 fiches servies sur 3 267, et `published` sur aucune. Le gate
        # était désarmé par la valeur par défaut de son propre interrupteur, dans les DEUX
        # implémentations — celle-ci et celle d'engine/validate.py — qui disaient bien la même
        # chose, et la même chose était « ne rien faire ».
        #
        # On ne stocke que les DÉCISIONS, on dérive le reste. « Servie » et « lettre retenue »
        # sont des décisions, portées ailleurs (présence du fichier, data/veille.json,
        # provisional_band). La complétude se CALCULE : on demande à score_datacenter, déjà
        # appelé ci-dessus, si l'axe projet gagne vraiment une lettre.
        # SANS OBJET : seulement là où la méthodologie l'ouvre (`not_applicable_allowed`, v0.5.0).
        # Même règle que dans engine/validate.py — les deux implémentations disent la même chose.
        for iid, e in inds.items():
            if e.get("status") == "not_applicable" and iid not in na_allowed:
                problems.append(
                    f"GATE 8 {label}: {iid} not_applicable alors que la méthodologie ne l'autorise pas "
                    "sur cet indicateur (not_applicable_allowed) — sortie gratuite de la note"
                )
        if note_axe_projet in ("A", "B", "C", "D", "E"):
            for iid in scored_pp:
                if inds.get(iid, {}).get("status") == "not_collected":
                    problems.append(
                        f"GATE 8 {label}: {iid} not_collected alors que l'axe projet gagne un {note_axe_projet} "
                        "— une lettre de projet ne repose pas sur un indicateur jamais collecté"
                    )

    # GATE POSITION — deux fiches au même point sans adjudication. Il vit ICI, sur le corpus
    # réel, et pas seulement dans `make validate` qui ne voit que les 2 fixtures : c'est la
    # leçon du gate géo, câblé au bon endroit mais branché sur le vide.
    problems += position_gate(paths)

    # GATE GÉO — une coordonnée fabriquée ne part pas en ligne. Il existait depuis le
    # 2026-09-29, câblé dans `run_gates()`, donc dans `make validate`, qui ne voit que les
    # 2 fixtures du dépôt : son contrôle de couverture comparait les 1447 fiches mesurées
    # à... 2, et passait trivialement. Pendant ce temps le gate de deploy, qui voit le vrai
    # corpus, ne l'appelait pas. Le gate avait toutes ses dents, braquées sur le vide.
    # Il reçoit ici le périmètre RÉEL, le même que celui qu'il compte.
    problems += geo_gate(CAL)
    # GATE PRÉCISION — coordinates_precision ⇔ dérogation « localité » (photo brute dérivée du champ).
    problems += precision_gate(paths)
    # La PROSE est une valeur servie : une synthèse qui affirme une absence que
    # l'indicateur contredit ne doit pas pouvoir être SERVIE (97 fiches l'ont été
    # deux jours après la démotion L3 du 10-04, parce que rien ne regardait ici).
    problems += prose_gate(paths)
    # GATE OPÉRATEUR — une absence d'exploitant écrite en prose se fait passer pour un nom.
    # Il vit ICI et pas dans `make validate` pour la même raison que les deux au-dessus : la
    # fuite est dans le corpus servi, que `make validate` ne voit pas. Son mandat s'arrête au
    # servi — `validation/` (cohorte scellée) n'est pas dans `paths`, donc hors portée par
    # construction et non par exception.
    problems += operator_gate(paths)
    # GATE STATUT — « en service » est une AFFIRMATION, et elle doit avoir une source. Même
    # raison d'être ici que les trois au-dessus : le défaut vit dans le corpus SERVI. Il porte
    # un cliquet (`STATUT_NON_SOURCE`) au compte exact des fiches qui l'affirment sans source,
    # et il empêche la suivante. Trois fois le même défaut avant qu'il existe, trouvé à la
    # main chaque fois — dont 8 fiches irlandaises de licence EPA le 2026-10-29.
    problems += statut_gate(CAL)
    # GATE RETRAITS — une fiche RETIRÉE (fusion de doublon, ou parquée hors corpus parce que ce
    # n'est pas un data center : ligne, centrale, loi, moratoire) ne revient JAMAIS au servi.
    # Le registre `calibration/retraits.json` est la décision (Franck 2026-11-11) ; ce gate est le
    # verrou PRODUCTEUR : un tracker ou une vague qui recrée l'id échoue ici, bruyamment, au lieu
    # de republier en silence ce qu'on a retiré.
    problems += retraits_gate(CAL, paths)
    # GATE FILIGRANE — un résumé servi ne dit pas qu'il est un brouillon. 3 113 fiches sur
    # 3 275 l'ont dit pendant des mois ; le corpus est à zéro depuis le 2026-11-02, et ce
    # gate est ce qui l'y maintient. Le point d'écriture est un gabarit de pipeline : une
    # vague suivante peut le réintroduire sans que personne ne relise 3 275 résumés.
    problems += hors_service_gate(CAL)
    problems += nom_et_statut_gate(CAL)
    problems += filigrane_gate(paths)
    # Documents officiels (2026-11-20) : le lien servi pointe vers l'AUTORITÉ, daté — jamais
    # une copie (R2, archive web). Sur le corpus SERVI, pas seulement sur les fixtures.
    problems += official_documents_gate(paths)
    # Dictionnaire des sources (Franck 2026-11-21) : un document servi vient d'une source
    # CONNUE d'avance — entrée validée du pays, ou héritage nommé. Pas de moisson freestyle.
    sources = CAL.parent / "analysis" / "sources"
    problems += documents_dictionary_gate(paths, sources / "dictionnaire",
                                          sources / "catalogue-sources.json")
    problems += grandeurs_gate(CAL)
    # GATE WATCHLIST — la couche « En veille » est SERVIE (build_prod_artifacts lit
    # load_watchlist(CAL)), mais son schéma n'était vérifié que par `make validate`, qui ne
    # voit que la fixture zz du dépôt. Mesuré le 2026-11-10 (trouvé par agent-data-pipeline-EU) :
    # 17 écarts servis (sources sans `accessed`, entrées sans coordonnée, kind hors enum).
    # Même accesseur que le build — pas de glob maison — et refus d'un dossier vide : un
    # contrôle qui ne lit rien est vert à vide.
    wl_schema = json.loads((Path(__file__).resolve().parent.parent
                            / "data" / "schema" / "watchlist.schema.json").read_text())
    wl_paths = watchlist_paths(CAL)
    if not wl_paths:
        problems.append(f"GATE WATCHLIST: aucun fichier sous {CAL / 'watchlist'} — "
                        "la couche servie « En veille » serait validée à vide")
    for wp in wl_paths:
        try:
            entries = json.loads(wp.read_text())
        except Exception as e:  # noqa: BLE001
            problems.append(f"GATE WATCHLIST {wp.name}: JSON illisible ({e})")
            continue
        problems += _schema_errors(entries, wl_schema, f"watchlist/{wp.name}")

    if problems:
        print(f"GATE CORPUS: {len(problems)} problème(s) sur {len(paths)} fiches "
              f"(méthodo {methodology.get('version')}) :", file=sys.stderr)
        for pb in problems[:50]:
            print(f"  - {pb}", file=sys.stderr)
        if len(problems) > 50:
            print(f"  … et {len(problems) - 50} de plus", file=sys.stderr)
        return 1

    print(f"validate-corpus: OK — {len(paths)} fiches, {scored} scorées sans erreur, "
          f"jeu d'indicateurs complet (méthodo {methodology.get('version')}).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
