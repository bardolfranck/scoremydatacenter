# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Le vote décrit le territoire ; il ne sert à AUCUN calcul (spec R&D 2026-11-29, §2 et §8).

Franck a renversé l'amendement 56 le 2026-11-29 : les résultats électoraux officiels de la
commune sont publiés dans le portrait. À une condition qui ne se négocie pas : la note n'en
sait rien. L'étude interne a trouvé une association entre vote communal et contestation ;
si le vote touchait la note, la note encoderait la contestation par un détour — et le
lien publié, c'est la règle (payante) livrée. Trois gardes bloquants :

  (1) INVARIANCE — la note et chaque indicateur sont identiques, tranche électorale
      collée sur la fiche ou non, sur tout le corpus ;
  (2) GREP — aucune référence à la table électorale sous engine/ ni dans methodology/ ;
  (3) EXHAUSTIVITÉ — chaque fiche FR servie porte les 6 scrutins et leurs 11 tours, avec
      des lignes officielles ou un statut qui dit pourquoi il n'y en a pas.
"""
import copy
import json
import re

import pytest

from engine.core import REPO_ROOT, load_datacenters, load_methodology
from engine.scoring import score_datacenter

SOURCE = REPO_ROOT.parent / "smdc-newsroom" / "electoral" / "fr"
TABLE = SOURCE / "electoral_fr_communes.json"
CARTE = SOURCE / "fiches_communes.json"
SCRIPT = REPO_ROOT / "scripts" / "build_electoral.py"
COMPOSANT = REPO_ROOT / "site" / "src" / "components" / "VoletElectoral.astro"
TEXTES = REPO_ROOT / "site" / "src" / "content" / "electoral.ts"
EXPLAINER = REPO_ROOT / "site" / "src" / "content" / "portrait-explainer.ts"

needs_newsroom = pytest.mark.skipif(not TABLE.exists(), reason="table électorale absente (pas de newsroom)")


def _jsonable(x):
    return json.loads(json.dumps(x, sort_keys=True, default=str))


@needs_newsroom
def test_la_note_ignore_le_vote():
    table = json.loads(TABLE.read_text(encoding="utf-8"))
    carte = json.loads(CARTE.read_text(encoding="utf-8"))
    methodology = load_methodology()
    dcs = load_datacenters(REPO_ROOT.parent / "smdc-newsroom" / "calibration")
    vus = 0
    for dc_id, dc in dcs.items():
        entree = carte.get(dc_id)
        if not entree:
            continue
        avec = copy.deepcopy(dc)
        # Le pire cas : la tranche collée sur la fiche, sous plusieurs clés tentantes.
        tranche = {c["insee"]: table.get(c["insee"]) for c in entree["communes"]}
        avec["electoral"] = tranche
        avec.setdefault("identity", {})["electoral"] = tranche
        assert _jsonable(score_datacenter(avec, methodology)) == _jsonable(score_datacenter(dc, methodology)), dc_id
        vus += 1
    assert vus > 300, f"seulement {vus} fiches comparées — l'invariance ne prouverait rien"


def test_aucun_module_de_calcul_ne_lit_la_table():
    motif = re.compile(r"electoral|électoral", re.I)
    fautes = []
    for racine in (REPO_ROOT / "engine", REPO_ROOT / "methodology"):
        if not racine.exists():
            continue
        for f in racine.rglob("*"):
            if not f.is_file() or "tests" in f.parts or f.suffix not in {".py", ".json", ".yaml", ".yml", ".md"}:
                continue
            if motif.search(f.read_text(encoding="utf-8", errors="ignore")):
                fautes.append(str(f.relative_to(REPO_ROOT)))
    assert not fautes, f"la table électorale est référencée par le calcul : {fautes}"


@needs_newsroom
def test_chaque_fiche_fr_a_les_six_scrutins():
    import importlib.util
    spec = importlib.util.spec_from_file_location("build_electoral", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    if not any(mod.DC_DIR.glob("*.json")):
        pytest.skip("fiches servies pas encore construites")
    out, trous = mod.construire()
    assert not trous, trous[:10]
    assert len(out) > 300
    for dc_id, v in out.items():
        for c in v["communes"]:
            assert [s["type"] for s in c["scrutins"]] == [t for t, _ in mod.PANEL], dc_id
            assert sum(len(s["tours"]) for s in c["scrutins"]) == 11, (dc_id, c["insee"])


def test_le_volet_ne_commente_ni_ne_colore():
    code = COMPOSANT.read_text(encoding="utf-8")
    # Aucun scrutin ouvert d'office, aucune couleur tirée d'un parti ou d'une nuance.
    assert "<details open" not in code and "open={" not in code
    assert not re.search(r"(nuance|parti|famille)[^\n]{0,40}(color|couleur|background)", code, re.I)
    textes = "\n".join(l for l in TEXTES.read_text(encoding="utf-8").splitlines() if not l.lstrip().startswith("//"))
    assert not re.search(r"contestation|opposition|verzet|\bscore\b", textes, re.I), \
        "le texte fixe du volet rapproche le vote de la contestation"


def test_le_portrait_ne_dit_plus_pas_une_donnee_de_plus():
    texte = EXPLAINER.read_text(encoding="utf-8")
    for phrase in ("pas une donnée de plus", "not one datum more", "geen gegeven extra"):
        assert phrase not in texte, f"« {phrase} » est faux depuis le volet électoral"
