# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""« État en direct (exploitant) » (Franck 2026-12-14) : seul un bâtiment EN SERVICE, au code
exact sur la liste de son exploitant, reçoit `operator_live` ; l'absence n'écrit rien (ce n'est
jamais un vote) ; un champ périmé est retiré ; seule la part au vert (lv0) est publiée."""
import json

import scripts.build_prod_artifacts as B


def _setup(tmp_path, monkeypatch, fiches, artefacts):
    sp = tmp_path / "cal" / "status-proof"
    sp.mkdir(parents=True)
    (sp / "operator_live.json").write_text(json.dumps(
        {"meta": {"releve_le": "2026-12-14"}, "fiches": fiches}))
    dc = tmp_path / "art" / "dc"
    dc.mkdir(parents=True)
    for i, d in artefacts.items():
        (dc / f"{i}.json").write_text(json.dumps({"id": i, **d}))
    monkeypatch.setattr(B, "CAL", tmp_path / "cal")
    monkeypatch.setattr(B, "ARTIFACTS_DIR", tmp_path / "art")
    return dc


def _lit(dc, i):
    return json.loads((dc / f"{i}.json").read_text())


def test_ovh_scaleway_absent_ferme_et_perime(tmp_path, monkeypatch):
    ovh = {"verdict": "surveille_en_direct", "exploitant": "ovh",
           "officiel": {"libelle": "RBX-8", "baies": 10, "niveaux": {"0": 8, "2": 2},
                        "page": "https://vms.status-ovhcloud.com/index_rbx8.html"}}
    scw = {"verdict": "surveille_en_direct", "exploitant": "scaleway",
           "officiel": {"libelle": "DC3", "etat": "operational"}}
    dc = _setup(tmp_path, monkeypatch,
                {"a-ovh": ovh, "b-scw": scw, "c-absent": {"verdict": "absent_de_la_liste"},
                 "d-ferme": ovh},
                {"a-ovh": {"project_status": "operational"},
                 "b-scw": {"project_status": "operational"},
                 "c-absent": {"project_status": "operational", "operator_live": {"page": "x"}},
                 "d-ferme": {"project_status": "decommissioned"}})
    assert B.patch_operator_live() == 2
    a = _lit(dc, "a-ovh")["operator_live"]
    assert a == {"exploitant": "ovh", "code": "RBX-8", "releve_le": "2026-12-14",
                 "page": "https://vms.status-ovhcloud.com/index_rbx8.html",
                 "baies": 10, "baies_au_vert": 8}
    b = _lit(dc, "b-scw")["operator_live"]
    assert b["page"] == "https://status.scaleway.com/" and "baies" not in b
    assert "operator_live" not in _lit(dc, "c-absent")   # absence : rien, et le périmé part
    assert "operator_live" not in _lit(dc, "d-ferme")    # un site fermé n'a pas d'état en direct


def test_sans_sidecar_rien(tmp_path, monkeypatch):
    monkeypatch.setattr(B, "CAL", tmp_path)
    assert B.patch_operator_live() == 0


def test_libelle_jamais_panne():
    from pathlib import Path
    src = (Path(__file__).resolve().parents[2] / "site/src/content/etat-en-direct.ts").read_text()
    # Hors commentaires, « panne » n'apparaît que sous sa négation : « …, pas une panne ».
    code = [l for l in src.splitlines() if not l.lstrip().startswith("//")]
    avec = [l for l in code if "panne" in l]
    assert avec and all("pas une panne" in l for l in avec)
    assert "serveurs clients qui ne répondent plus" in src
