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

ELECTORAL = REPO_ROOT.parent / "smdc-newsroom" / "electoral"
SOURCE = ELECTORAL / "fr"
TABLE = SOURCE / "electoral_fr_communes.json"
SCRIPT = REPO_ROOT / "scripts" / "build_electoral.py"
COMPOSANT = REPO_ROOT / "site" / "src" / "components" / "VoletElectoral.astro"
TEXTES = REPO_ROOT / "site" / "src" / "content" / "electoral.ts"
EXPLAINER = REPO_ROOT / "site" / "src" / "content" / "portrait-explainer.ts"

needs_newsroom = pytest.mark.skipif(not TABLE.exists(), reason="table électorale absente (pas de newsroom)")


def _builder():
    import importlib.util
    spec = importlib.util.spec_from_file_location("build_electoral", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _tables():
    """(table, carte) de chaque pays versé — FR, NL, … : tous passent les mêmes gardes."""
    mod = _builder()
    for pays, (dossier, nom_table, _adapter) in mod.PAYS.items():
        d = ELECTORAL / dossier
        if (d / nom_table).exists():
            yield pays, json.loads((d / nom_table).read_text(encoding="utf-8")), \
                json.loads((d / mod.CARTES.get(pays, "fiches_communes.json")).read_text(encoding="utf-8"))


def _jsonable(x):
    return json.loads(json.dumps(x, sort_keys=True, default=str))


@needs_newsroom
def test_la_note_ignore_le_vote():
    methodology = load_methodology()
    dcs = load_datacenters(REPO_ROOT.parent / "smdc-newsroom" / "calibration")
    vus = 0
    for pays, table, carte in _tables():
        if pays == "US":
            carte = _builder()._carte_us(carte)
        for dc_id, dc in dcs.items():
            entree = carte.get(dc_id)
            if not entree or not entree.get("communes"):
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
def test_chaque_fiche_a_tout_le_panel_de_son_pays():
    mod = _builder()
    if not any(mod.DC_DIR.glob("*.json")):
        pytest.skip("fiches servies pas encore construites")
    out, trous, _attente = mod.construire()
    assert not trous, trous[:10]
    assert sum(1 for v in out.values() if v["pays"] == "FR") > 300
    panels = {"FR": [t for t, _ in mod.PANEL_FR], "NL": [t for _, t in mod.PANEL_NL], "US": list(mod.PANEL_US)}
    for dc_id, v in out.items():
        for c in v["communes"]:
            assert [s["type"] for s in c["scrutins"]] == panels[v["pays"]], dc_id
            if v["pays"] == "FR":
                assert sum(len(s["tours"]) for s in c["scrutins"]) == 11, (dc_id, c["insee"])
            for s in c["scrutins"]:
                assert s["tours"] and all(b.get("lignes") or b.get("statut") for b in s["tours"]), (dc_id, s["type"])


def test_l_adaptateur_nl_renomme_sans_calculer():
    """Le bloc NL ramené à la forme commune garde chaque valeur officielle telle quelle :
    aucun nombre n'apparaît en sortie qui ne soit pas déjà dans l'entrée."""
    mod = _builder()
    bloc = {
        "scrutin": "GR2026", "type": "Gemeenteraad", "date": "2026-03-18",
        "source": {"jeu": "https://data.overheid.nl/dataset/x", "fichier_zip": "https://data.overheid.nl/x.zip",
                   "mention": "Bron: Kiesraad (data.overheid.nl), CC0"},
        "compteurs": [{"element": "Cast", "valeur": "100"}, {"element": "TotalCounted", "valeur": "60"},
                      {"element": "RejectedVotes", "valeur": "2", "ReasonCode": "blanco"}],
        "listes": [{"AffiliationIdentifier": "1", "RegisteredName": "A", "ValidVotes": "40"},
                   {"AffiliationIdentifier": "2", "RegisteredName": "B", "ValidVotes": "20"}],
        "listes_elues": [{"AffiliationIdentifier": "1", "RegisteredName": "A", "Elected": "yes"}],
    }
    out = mod._nl_bloc(bloc)
    ligne = out["lignes"][0]
    assert ligne["participation"] == {"Cast": "100", "TotalCounted": "60", "RejectedVotes blanco": "2"}
    assert [r["ValidVotes"] for r in ligne["resultats"]] == ["40", "20"]
    assert [r.get("Elected") for r in ligne["resultats"]] == ["yes", None]
    assert out["source"]["fichier"] == "https://data.overheid.nl/dataset/x"  # jamais le zip brut
    nombres_entree = set(re.findall(r"\d+", json.dumps(bloc)))
    assert set(re.findall(r"\d+", json.dumps(out))) <= nombres_entree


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


def test_l_adaptateur_us_renomme_sans_calculer():
    mod = _builder()
    bloc = {
        "type": "presidentielle", "tour": "general", "date": "2024-11-05", "millesime": 2024,
        "certification": {"statut": "certifie"},
        "source": {"page": "https://elections.example.gov/p", "fichier": "https://elections.example.gov/f.csv",
                   "organe": "Example Department of Elections", "consulte": "2026-11-30", "sha256": "ab"},
        "lignes": [{"unite": "X County", "contest": "President", "resultats": [
            {"candidat": "A", "parti": "P", "voix": "120"}, {"candidat": "Total Votes Cast", "parti": "", "voix": "200"}]}],
    }
    out = mod._us_bloc(bloc)
    assert out["lignes"][0]["participation"] == {}
    assert [r["voix"] for r in out["lignes"][0]["resultats"]] == ["120", "200"]
    assert out["source"]["fichier"] == "https://elections.example.gov/p"
    sans = mod._us_bloc({"type": "senat", "tour": "general", "date": "2026-11-03", "millesime": 2026,
                         "statut": "non_certifie", "raison": "UNOFFICIAL"})
    assert "lignes" not in sans and sans["statut"] == "non_certifie"
    assert set(re.findall(r"\d+", json.dumps(out))) <= set(re.findall(r"\d+", json.dumps(bloc)))
