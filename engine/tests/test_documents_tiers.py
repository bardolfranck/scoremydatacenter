# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""« Contributions et recours de tiers » (Franck 2026-11-30, Fouju).

La fiche servait le dossier du porteur et sa réponse au public, rien des opposants : une histoire
à un seul camp. Les objections ARGUMENTÉES entrent à quatre conditions, toutes procédurales — nous
ne jugeons jamais qui a raison :
  1. déposées dans une procédure officielle (recours, enquête publique, concertation, audience) ;
  2. par une organisation identifiée (association, collectivité, cabinet d'expertise), jamais une
     personne, une pétition ou un tract ;
  3. liées chez leur auteur ou au registre officiel, jamais une copie — et quand l'auteur ne les
     publie pas, ATTESTÉES par un acte officiel de la même fiche (`attested_by`) ;
  4. jamais dans la note.
"""
import copy
import json
import re
from pathlib import Path

from engine.artifacts import build_artifacts
from engine.core import DATA_DIR, load_datacenters, load_json, load_methodology
from engine.validate import _schema_errors, documents_dictionary_gate, official_documents_gate

REPO = Path(__file__).resolve().parents[2]
TABLE = REPO / "site" / "src" / "content" / "documents-tiers.ts"

ACTE = {"type": "appeal_decision", "authority": "Tribunal administratif de Melun", "reference": "2616159",
        "date": "2026-10-30", "url": "https://melun.tribunal-administratif.fr/decision/2616159",
        "accessed": "2026-11-30", "supports": ["project_status"],
        "match": {"operator": "Campus AI", "address": "Fouju (77)", "proof": "dc_named"}}
TIERS = {"role": "association", "author": "France Nature Environnement Seine-et-Marne",
         "type": "consultation_contribution", "procedure": "Concertation préalable CNDP, 13-10 → 23-11-2025",
         "title": "Contribution à la concertation Campus IA", "date": "2025-10-10",
         "url": "https://www.fne77.example/contribution-campus-ia.pdf", "accessed": "2026-11-30"}


def _schema():
    return load_json(DATA_DIR / "schema" / "datacenter.schema.json")


def _fiche(**ident):
    dc = copy.deepcopy(next(iter(load_datacenters().values())))
    dc["identity"].update(ident)
    return dc


def _enum(champ):
    return _schema()["properties"]["identity"]["properties"]["third_party_documents"]["items"]["properties"][champ]["enum"]


def test_le_schema_accepte_une_contribution_liee_chez_son_auteur():
    assert _schema_errors(_fiche(third_party_documents=[TIERS]), _schema(), "t") == []


def test_une_personne_ou_une_petition_n_a_pas_de_role():
    for role in ("person", "petition", "collectif", "resident"):
        assert _schema_errors(_fiche(third_party_documents=[{**TIERS, "role": role}]), _schema(), "t"), role


def test_hors_procedure_rien_n_entre():
    """Un communiqué, une tribune, un tract ne sont pas déposés dans une procédure."""
    for typ in ("press_release", "op_ed", "leaflet"):
        assert _schema_errors(_fiche(third_party_documents=[{**TIERS, "type": typ}]), _schema(), "t"), typ
    sans = {k: v for k, v in TIERS.items() if k != "procedure"}
    assert _schema_errors(_fiche(third_party_documents=[sans]), _schema(), "t")


def test_non_publie_par_son_auteur_il_faut_l_acte_qui_l_atteste(tmp_path):
    """Point de vigilance de Franck : l'auteur ne publie pas toujours son recours. Le document
    reste alors sans lien, et son existence se prouve par l'acte officiel qui l'enregistre."""
    sans_lien = {**TIERS, "type": "court_filing", "procedure": "Tribunal administratif de Melun, n° 2616159",
                 "url": None}
    assert _schema_errors(_fiche(third_party_documents=[sans_lien]), _schema(), "t")
    atteste = {**sans_lien, "attested_by": ACTE["url"]}
    assert _schema_errors(_fiche(official_documents=[ACTE], third_party_documents=[atteste]), _schema(), "t") == []
    f = tmp_path / "fr-x.json"
    f.write_text(json.dumps({"identity": {"country": "FR", "official_documents": [ACTE],
                                          "third_party_documents": [atteste]}}))
    assert official_documents_gate([f]) == []
    f.write_text(json.dumps({"identity": {"country": "FR", "official_documents": [],
                                          "third_party_documents": [atteste]}}))
    assert any("attested_by" in p for p in official_documents_gate([f]))


def test_une_copie_ou_un_agregateur_ne_se_sert_pas(tmp_path):
    for url in ("https://web.archive.org/web/2026/https://www.fne77.example/c.pdf",):
        f = tmp_path / "fr-x.json"
        f.write_text(json.dumps({"identity": {"country": "FR", "third_party_documents": [{**TIERS, "url": url}]}}))
        assert official_documents_gate([f]), url


def _dico(tmp_path, entrees):
    d = tmp_path / "dictionnaire"
    d.mkdir(exist_ok=True)
    (d / "fr.json").write_text(json.dumps({"pays": "FR", "entrees": entrees}))
    (d / "_heritage.json").write_text(json.dumps({"documents": []}))
    (d / "_heritage_rattachement.json").write_text(json.dumps({"documents": []}))
    cat = tmp_path / "catalogue.json"
    cat.write_text(json.dumps({"sources": [{"source_id": "fr-fne77", "access": {"url": "https://www.fne77.example/"}}]}))
    return d, cat


def _entree(**extra):
    e = {"entry_id": "fr-tiers-fne77", "categorie": "tiers", "pays": "FR", "role": "association",
         "statut": "validee", "go_franck": "2026-11-30", "temoin": {"fiche_id": "fr-campus-ia-fouju"},
         "sources": [{"rang": 1, "source_id": "fr-fne77"}]}
    e.update(extra)
    return e


def _fiches(tmp_path, **ident):
    f = tmp_path / "fr-x.json"
    f.write_text(json.dumps({"identity": {"country": "FR", **ident}}))
    return [f]


def test_un_tiers_s_ouvre_comme_un_acteur_role_et_hote(tmp_path):
    d, cat = _dico(tmp_path, [_entree()])
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[TIERS]), d, cat) == []
    ailleurs = {**TIERS, "url": "https://blog-militant.example/fne-campus.pdf"}
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[ailleurs]), d, cat)
    expert = {**TIERS, "role": "expert_firm"}
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[expert]), d, cat)
    d, cat = _dico(tmp_path, [_entree(statut="candidate")])
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[TIERS]), d, cat)


def test_un_acteur_valide_n_ouvre_pas_un_tiers(tmp_path):
    """Les deux catégories ne se mélangent pas : l'hôte du porteur n'ouvre pas la rubrique des tiers."""
    d, cat = _dico(tmp_path, [_entree(categorie="acteurs_du_projet")])
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[TIERS]), d, cat)


def test_chaque_role_et_type_a_son_libelle_dans_chaque_langue():
    """Une liste à deux endroits ment : l'énumération du schéma et la table sont comparées."""
    texte = TABLE.read_text(encoding="utf-8")
    blocs = re.findall(r"^const ([A-Z]{2})(?:: typeof FR)? = \{(.*?)^\};", texte, re.S | re.M)
    assert {b[0] for b in blocs} >= {"FR", "EN", "NL"}
    for langue, corps in blocs:
        for cle, enum in (("roles", "role"), ("types", "type")):
            sous = re.search(rf"^  {cle}: \{{(.*?)^  \}},", corps, re.S | re.M)
            assert sous, f"{langue}: bloc {cle} introuvable"
            assert set(re.findall(r"^    (\w+):", sous.group(1), re.M)) == set(_enum(enum)), f"{langue}.{cle}"


def test_l_artefact_les_sert_plus_recent_d_abord_et_la_note_les_ignore(tmp_path):
    from engine.scoring import score_datacenter
    vieux = {**TIERS, "date": "2025-01-15", "url": "https://www.fne77.example/a.pdf"}
    dc = _fiche(third_party_documents=[vieux, TIERS])
    build_artifacts({dc["id"]: dc}, load_methodology(), out_dir=tmp_path, watchlist=[])
    servi = json.loads((tmp_path / "dc" / f"{dc['id']}.json").read_text())
    assert [d["date"] for d in servi["third_party_documents"]] == ["2025-10-10", "2025-01-15"]
    sans = _fiche()
    m = load_methodology()
    norm = lambda x: json.loads(json.dumps(x, sort_keys=True, default=str))
    assert norm(score_datacenter(dc, m)) == norm(score_datacenter(sans, m))


def test_la_fiche_monte_le_bloc_apres_les_acteurs():
    fiche = (REPO / "site" / "src" / "components" / "DcFiche.astro").read_text(encoding="utf-8")
    assert fiche.index("<DocumentsActeurs") < fiche.index("<DocumentsTiers")


def test_un_hote_partage_ne_s_ouvre_que_par_son_chemin(tmp_path):
    """Overblog sert les PDF de TOUS ses blogs sur data.over-blog-kiwi.com. Déclaré avec le chemin
    de FNE 77, l'hôte n'ouvre que ce préfixe — jamais le PDF d'un autre blog."""
    e = _entree(sources=[{"rang": 1, "source_id": "fr-fne77",
                          "hotes_documents": ["data.over-blog-kiwi.com/1/39/22/77/"]}])
    d, cat = _dico(tmp_path, [e])
    bon = {**TIERS, "url": "https://data.over-blog-kiwi.com/1/39/22/77/20251004/ob_contribution.pdf"}
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[bon]), d, cat) == []
    autre = {**TIERS, "url": "https://data.over-blog-kiwi.com/9/99/99/99/20251004/ob_tract.pdf"}
    assert documents_dictionary_gate(_fiches(tmp_path, third_party_documents=[autre]), d, cat)


def test_le_controle_des_liens_ouvre_aussi_les_tiers():
    """Versement Fouju du 2026-11-30 : « aucun lien nouveau » — le contrôle ignorait la rubrique.
    Un lien servi est un lien contrôlé ; un tiers sans lien (url null) n'en ajoute aucun."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("controle_liens", REPO / "scripts" / "controle_liens.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    fiche = {"identity": {"third_party_documents": [TIERS, {**TIERS, "url": None, "attested_by": ACTE["url"]}]}}
    assert mod.liens(fiche) == {TIERS["url"]}
