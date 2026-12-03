import pytest
import re
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Numbers asserted here were computed BY HAND from the draft methodology —
they are an independent check of the engine, not a copy of its output."""

from engine.scoring import score_datacenter
from engine.core import REPO_ROOT


def test_alpha_dual_grades(methodology, alpha):
    r = score_datacenter(alpha, methodology)
    site = r["grades"]["site"]
    # no editorial gloss: the letter and the one-decimal score, nothing else
    # 79,3 -> 79,8 le 2026-10-17 : L1 est passé en `penalty_only`, donc son état « aucune
    # pénalité » est inerte et ne tire plus la moyenne du pilier. La LETTRE ne bouge pas.
    # 79,8 -> 78,9 le 2026-11-08 : L2 se note par décade (barème 0.4.0, bassin de 50 km) et
    # le ratio d'alpha vaut 14,2 au lieu de 30. La LETTRE ne bouge pas non plus — le détail
    # du mouvement est figé dans test_le_barème_0_4_0_fait_tomber_limpact_local_dalpha.
    # 78,9 -> 74,7 le 2026-12-03 (v0.6.0) : L6/L7 deviennent informationnels. alpha est une des
    # rares fiches où ils sont RENSEIGNÉS (fixture), et favorables : ils tiraient le pilier
    # d'impact local vers le haut. Sur le corpus servi, L6/L7 sont vides partout : 0 note bouge.
    assert (site["grade"], site["score"]) == ("B", 74.7)
    assert "close_to" not in site
    pp = r["grades"]["project_process"]
    # v0.2.0: heat recovery split out of F5 → E7 (project) entered MVP; alpha discloses no
    # E7 commitment (missing) → project coverage 0.871 and the project/process score 50.6
    # under the reweighted Energy grid.
    # v0.5.0 (2026-11-16) : L4 (emplois) et L5 (retombées fiscales) deviennent INFORMATIONNELS.
    # alpha déclarait 37,5 emplois/100 MW (L4, bon sous-score) : il ne compte plus, le projet
    # tombe de 50,6 à 49,2 et passe sous la frontière C/D. Couverture 0,871 → 0,849.
    assert (pp["grade"], pp["score"], pp["coverage"]) == ("D", 49.2, 0.849)


def test_alpha_confidence_two_causes(methodology, alpha):
    c = score_datacenter(alpha, methodology)["confidence"]
    assert c["level"] == "high"
    # v0.2.0: E7 (heat-recovery commitment) undisclosed by alpha → a sliver of missing_data;
    # the unverifiable_declarative share renormalizes over the reweighted importance pool.
    # v0.5.0 : L4/L5 (déclaratifs « announced » chez alpha) sortent de l'importance — la part
    # invérifiable descend de 0,096 à 0,059 ; le manque reste à 0,018.
    # v0.6.0 : L6/L7 (renseignés chez alpha) sortent de l'importance → 0,018 / 0,059 → 0,019 / 0,062.
    assert c["causes"]["missing_data"] == 0.019
    assert c["causes"]["unverifiable_declarative"] == 0.062


def test_beta_site_grade_on_rounded_score(methodology, beta):
    site = score_datacenter(beta, methodology)["grades"]["site"]
    # iter-2 base thresholds move beta to 30.0 -> E. The rounding guarantee this
    # test pins (letter graded on the rounded published score, so number and letter
    # can never contradict) holds at any value; re-pin a .x5 boundary case at freeze.
    # 30,0 -> 29,5 le 2026-10-17 : beta porte L1=`sensitive`, et une colonne à pénalité seule
    # ne peut plus faire MONTER son pilier (elle le faisait : 29,5 -> 30,0, c'est la contrainte
    # éthique qui l'a attrapé). La LETTRE ne bouge pas.
    assert (site["grade"], site["score"]) == ("E", 29.5)


def test_beta_project_process_insufficient_data(methodology, beta):
    pp = score_datacenter(beta, methodology)["grades"]["project_process"]
    assert pp == {"grade": "insufficient_data", "coverage": 0.0}


def test_beta_confidence_missing_cause(methodology, beta):
    c = score_datacenter(beta, methodology)["confidence"]
    assert c["level"] == "medium"
    # v0.2.0: E6/E7 entered MVP; beta discloses no project data and its heat-network E6 is
    # not collected, nudging missing_data up to 0.336.
    # v0.5.0 : L4/L5 `missing` chez beta ne pèsent plus (informationnels) → 0,336 → 0,309.
    # v0.6.0 : L6/L7 `missing` chez beta ne pèsent plus non plus → 0,309 → 0,267.
    assert c["causes"]["missing_data"] == 0.267
    assert c["causes"]["unverifiable_declarative"] == 0.0


def test_une_sous_note_calculee_est_affichee_quelle_que_soit_sa_couverture(methodology, beta):
    """Une couverture basse ne retire plus la sous-note (Franck, 2026-10-20).

    Jusqu'à cette date une sous-note sous `min_coverage` était remplacée par un tiret, pour
    ne pas infliger « une lettre punitive tirée d'inconnues ». Mais cette lettre entrait DÉJÀ
    dans la note de site publiée, au même poids : la cacher ne protégeait pas l'opérateur,
    elle privait le lecteur du pilier qui explique la note. Ce qu'on ignore se dit en toutes
    lettres à côté, pas par un tiret muet.
    """
    pillars = score_datacenter(beta, methodology)["pillars"]
    assert pillars["energy"]["coverage"] == 0.602 and pillars["energy"]["grade"] == "E"
    # 0,4 était exactement le seuil ; il n'y a plus de seuil du tout.
    # v0.5.0 : L4/L5 (poids 0) ne comptent plus dans la couverture du pilier → 0,4 → 0,533.
    # v0.6.0 : L6/L7 (informationnels) ne comptent plus non plus → 0,533 → 1,0 (L1–L3 présents).
    assert pillars["local_impact"]["coverage"] == 1.0 and pillars["local_impact"]["grade"] == "E"
    # couverture NULLE et pourtant une lettre — et c'est juste : T1 et T2 sont `missing`,
    # c'est-à-dire LUS ET ABSENTS du dossier. Une opacité vérifiée est l'information même que
    # le pilier transparence mesure, pas un trou de collecte. La couverture, elle, ne compte
    # que les données substantielles : elle ne sait pas distinguer « rien lu » de « lu et vide ».
    assert pillars["transparency_governance"]["coverage"] == 0.0
    assert pillars["transparency_governance"]["grade"] == "E"


def test_pas_de_lettre_quand_il_n_y_a_rien_a_agreger(methodology, beta):
    """Le seul cas où le tiret dit la vérité — et la garde se pose sur l'AGRÉGAT.

    Elle ne peut pas se poser sur la couverture : les deux ensembles ne coïncident pas. Un
    indicateur de polarité « ne peut que pénaliser » dans son état neutre est INERTE (il ne
    déplace pas la note) tout en comptant dans la couverture. Un pilier peut donc afficher
    une couverture non nulle sans avoir une seule valeur à moyenner — c'est le cas de
    fr-cloudata en production, et garder la couverture comme garde faisait planter le moteur
    sur cette fiche-là (`NoneType __round__`).
    """
    import copy
    muet = copy.deepcopy(beta)
    for ind in muet["indicators"]:
        if ind["id"] == "L1":                       # penalty_only : « aucune pénalité » = inerte
            ind["value"], ind["status"] = "neutral", "measured"
        elif ind["id"] in ("L2", "L3", "L4", "L5", "L6", "L7"):
            ind["status"], ind["value"] = "not_collected", None
    local = score_datacenter(muet, methodology)["pillars"]["local_impact"]
    assert local["grade"] == "insufficient_data"
    assert local["coverage"] > 0                     # la couverture, elle, n'est PAS nulle
    assert "documentation" not in local              # pas de lettre, donc pas de pastille


def test_alpha_pillar_subscores(methodology, alpha):
    pillars = score_datacenter(alpha, methodology)["pillars"]
    # F5 (heat recovery) entered MVP (0.1.0-draft (f)) and alpha does not disclose it;
    # F5=0 pulls the land pillar from 87.5 (over F1–F4) to 78.8 (78.75 rounded), dropping A→B.
    assert pillars["land_biodiversity"]["grade"] == "B"
    assert pillars["land_biodiversity"]["score"] == 78.8
    assert set(pillars) == {"energy", "water", "land_biodiversity", "local_impact", "transparency_governance"}


def _langues_declarees() -> set[str]:
    """Les langues déclarées, lues à leur source unique — jamais recopiées dans un test."""
    texte = (REPO_ROOT / "site" / "src" / "content" / "langues.ts").read_text(encoding="utf-8")
    vivantes = re.search(r"LANGUES_VIVANTES = \[([^\]]*)\]", texte)
    prepa = re.search(r"LANGUES_EN_PREPARATION = \[([^\]]*)\]", texte)
    assert vivantes, "LANGUES_VIVANTES introuvable"
    return set(re.findall(r'"(\w+)"', vivantes.group(1))) | (
        set(re.findall(r'"(\w+)"', prepa.group(1))) if prepa else set()
    )


def test_documentation_accompanies_every_grade(methodology, alpha):
    """Une lettre ne s'affiche jamais sans sa pastille de documentation.

    🔴 La liste des langues n'est plus écrite ici. Elle l'était — `== {"fr", "en"}` — et
    l'arrivée du néerlandais a fait échouer dix-neuf tests sur une donnée SAINE : la pastille
    portait une langue de plus, ce qu'on venait précisément de lui demander. Une égalité
    stricte sur un ensemble de langues est une liste à deux endroits de plus ; on exige donc
    la PRÉSENCE de chaque langue déclarée, et le droit d'en porter une nouvelle.
    """
    # Les langues DUES par la donnée : les déclarées, moins une langue en préparation dont la
    # dette de producteurs court encore (l'allemand, 2026-12-01 — ses pastilles attendent leur
    # traducteur). Une seule source pour cette règle : `test_langues_producteurs`.
    from engine.tests.test_langues_producteurs import langues_dues_par_la_donnee

    langues = _langues_declarees() & langues_dues_par_la_donnee()
    r = score_datacenter(alpha, methodology)
    for badge in ("site", "project_process"):
        doc = r["grades"][badge]["documentation"]
        assert doc["level"] in {"high", "medium", "low"}
        assert 1 <= doc["dots"] <= 4
        assert langues <= set(doc["label"]), (
            f"pastille de documentation du badge {badge} : {sorted(doc['label'])}, "
            f"il manque {sorted(langues - set(doc['label']))}"
        )
    for pillar, detail in r["pillars"].items():
        assert 1 <= detail["documentation"]["dots"] <= 4, pillar
        assert langues <= set(detail["documentation"]["label"]), (
            f"pastille du pilier {pillar} : il manque "
            f"{sorted(langues - set(detail['documentation']['label']))}"
        )


def test_no_documentation_without_a_grade(methodology, beta):
    # insufficient_data means no letter — and therefore no documentation chip either.
    # Porté sur l'AXE depuis le 2026-10-20 : les sous-notes par pilier ne sont plus retirées
    # pour couverture basse, donc beta n'a plus de pilier sans lettre. Le cas « pilier sans
    # rien à agréger » est figé par test_pas_de_lettre_quand_il_n_y_a_rien_a_agreger.
    r = score_datacenter(beta, methodology)
    assert r["grades"]["project_process"] == {"grade": "insufficient_data", "coverage": 0.0}
    assert "documentation" not in r["grades"]["project_process"]


def test_citable_quote_contrasts_when_a_pillar_is_worse(methodology, beta):
    # iter-2: beta's site fell to E, so it can no longer have a strictly-worse pillar.
    # Rebuild the contrast case from beta with a healthy grid (E2 ample, E3 low):
    # site rises to D while local_impact stays E (16.2) -> the headline names the contrast.
    import copy
    contrast = copy.deepcopy(beta)
    for ind in contrast["indicators"]:
        if ind["id"] == "E2": ind["value"] = "ample"
        if ind["id"] == "E3": ind["value"] = "low"
    q = score_datacenter(contrast, methodology)["citable_quote"]
    # Le pilier désigné est passé d'« Impact local » à « Transparence & gouvernance » quand
    # les sous-notes ont cessé d'être masquées (2026-10-20) : la phrase choisit le pilier le
    # plus bas parmi celles qui sont notées, et démasquer change cet ensemble. Transparence
    # est à 0.0 ici — T1 et T2 lus et absents du dossier, deux zéros vérifiés, donc une assise
    # de deux indicateurs : le titre est recevable.
    assert q["fr"].replace(chr(0xa0), " ") == "Noté D sur le site, mais E sur « Transparence & gouvernance »."
    assert q["en"] == "Rated D on site, but E on “Transparency & governance”."


def test_la_phrase_citable_ne_designe_pas_un_pilier_porte_par_un_seul_indicateur(methodology, beta):
    """MONTRER ET METTRE EN AVANT SONT DEUX MÉTIERS (Franck, 2026-10-20).

    Toutes les sous-notes s'affichent sur la fiche, sans plancher — mais là elles se lisent à
    côté des indicateurs manquants, nommés. La phrase citable, elle, voyage seule et finit
    dans un article. Mesuré avant la règle : 815 fiches sur 2 973 auraient donné un titre
    reposant sur UN indicateur, parfois à 13 % du poids du pilier.

    Ce n'est pas un plancher de couverture déguisé : la lettre reste publiée et comptée dans
    la note, c'est le TITRE qui se tait et retombe sur la phrase factuelle.
    """
    import copy
    from engine.scoring import _citable_quote
    site = {"grade": "B"}
    pp = {"grade": "C"}
    piliers = {"water": {"grade": "E", "score": 10.0, "coverage": 0.3}}

    seul = _citable_quote(site, pp, piliers, methodology, assise={"water": 1})
    assert "Eau" not in seul["fr"] and "mais" not in seul["fr"], \
        "un seul indicateur : le titre ne désigne pas le pilier"
    assert seul["fr"] == "Noté B sur le site, C en projet & processus."

    deux = _citable_quote(site, pp, piliers, methodology, assise={"water": 2})
    assert deux["fr"].replace(chr(0xa0), " ") == "Noté B sur le site, mais E sur « Eau »."


def test_citable_quote_is_factual_without_a_worse_pillar(methodology):
    """AUCUN PILIER PLUS BAS QUE LE SITE → pas de contraste inventé, les deux notes énoncées.

    Ce test s'appuyait sur la fiche alpha, « sans pilier plus bas que B ». Le barème 0.4.0 a
    fait tomber son impact local à C (63,1) : la prémisse du test est devenue fausse et le
    test aurait pu être « réparé » en recopiant la nouvelle phrase — ce qui aurait supprimé
    le garde au lieu de le tenir. Il construit donc son cas lui-même, comme le test voisin
    sur l'assise, et ne dépend plus d'un millésime de méthodologie.
    """
    from engine.scoring import _citable_quote
    site = {"grade": "B"}
    pp = {"grade": "C"}
    # Deux piliers notés, tous deux au moins aussi bons que le site : rien à contraster.
    piliers = {"water": {"grade": "B", "score": 70.0, "coverage": 0.9},
               "energy": {"grade": "A", "score": 85.0, "coverage": 0.9}}
    q = _citable_quote(site, pp, piliers, methodology, assise={"water": 3, "energy": 3})
    assert q["fr"] == "Noté B sur le site, C en projet & processus."
    assert q["en"] == "Rated B on site, C on project & process."
    assert "mais" not in q["fr"], "aucun pilier plus bas : la phrase n'invente pas de contraste"


def test_le_barème_0_4_0_fait_tomber_limpact_local_dalpha(methodology, alpha):
    """La conséquence CHIFFRÉE du barème sur la fiche de référence, figée exprès.

    alpha sert un ratio L2 d'environ 14 MW pour 1000 habitants. Par paliers il valait 30 ;
    par décade il vaut 14,2. Son pilier d'impact local passe donc de B à C et la note du site
    de 79,8 à 78,9 — la lettre tient (B), et c'est le seul mouvement attendu sur la fiche.

    Figé ici pour que le prochain changement de barème se voie sur un cas lisible, au lieu
    d'apparaître d'abord comme une dérive du golden.
    """
    r = score_datacenter(alpha, methodology)
    assert r["indicators"]["L2"] == pytest.approx(14.2, abs=0.05)
    # v0.5.0 : le pilier d'impact local ne porte plus L4/L5 (son L4 de 37,5 emplois le tirait
    # dans la sous-note affichée) — il remonte à B. La note de SITE ne bouge pas : L4/L5 sont
    # du bloc projet, et les poids de base du pilier sont rééchelonnés en proportion.
    # v0.6.0 (2026-12-03) : L6/L7 informationnels. Chez alpha ils sont renseignés et favorables ;
    # sans eux le pilier redescend à D et la note de site à 74,7. La lettre de site tient (B).
    assert r["pillars"]["local_impact"]["grade"] == "D"
    assert r["grades"]["site"]["grade"] == "B"
    assert r["grades"]["site"]["score"] == pytest.approx(74.7, abs=0.05)


def test_grade_boundary_is_inclusive(methodology, alpha):
    thresholds = {t["grade"]: t["min"] for t in methodology["grade_thresholds"]}
    assert thresholds["B"] == 65  # sanity: draft grid
    from engine.scoring import _grade
    assert _grade(65.0, methodology)["grade"] == "B"
    assert _grade(64.949, methodology)["grade"] == "C"  # rounds to 64.9


def test_estimated_is_a_distinct_confidence_cause(methodology, alpha):
    # 1c contract: estimated dents confidence with the SAME penalty weight as declarative,
    # but stays a DISTINCT cause (the pre-mortem two-causes discipline, extended to three).
    import copy
    dc = copy.deepcopy(alpha)
    e4 = next(e for e in dc["indicators"] if e["id"] == "E4")
    assert e4["status"] == "announced"
    baseline = score_datacenter(alpha, methodology)["confidence"]
    e4["status"] = "estimated"
    shifted = score_datacenter(dc, methodology)["confidence"]
    moved = shifted["causes"]["model_estimated"]
    assert moved > 0
    # share moved cause, not weight (±0.0015: causes are rounded independently, plus float eps)
    assert abs(shifted["causes"]["unverifiable_declarative"] + moved
               - baseline["causes"]["unverifiable_declarative"]) <= 0.0015
    assert shifted["score"] == baseline["score"]                # same penalty → same confidence


def test_les_quatre_phrases_du_titre_citable_existent_dans_chaque_langue_declaree():
    """Les gabarits du titre citable : un cas manquant dans une langue est un cas MUET.

    Cette phrase voyage seule — c'est celle qu'un journaliste copie telle quelle. Elle est
    sortie du code (quatre branches de `return` avec deux langues énumérées à la main) vers
    une table par cas et par langue. Le risque a changé de forme : ce n'est plus une langue
    oubliée dans un f-string, c'est une CASE vide dans la table. Ce test la voit.

    🔴 Le témoin sur le corpus privé n'éprouve que trois des quatre cas : 389 fiches en
    « contraste », 71 en « projet insuffisant », 1 en « deux notes », et AUCUNE en « site
    insuffisant ». Ce cas-là est donc tenu ici, et il le mérite : c'est lui qui empêche la
    phrase de sortir « Noté insufficient_data sur le site » dans un article.
    """
    from engine.scoring import CITABLE, _phrase

    attendus = {"site_insuffisant", "contraste", "projet_insuffisant", "deux_notes"}
    assert set(CITABLE) == attendus, f"cas déclarés : {set(CITABLE)}"

    langues = set(CITABLE["site_insuffisant"])
    assert {"fr", "en"} <= langues, langues
    for cas, gabarits in CITABLE.items():
        manquantes = langues - set(gabarits)
        assert not manquantes, f"le cas « {cas} » ne parle pas {manquantes}"

    # et le cas sans interpolation doit sortir une phrase, pas un gabarit
    phrase = _phrase("site_insuffisant")
    assert set(phrase) == langues
    for langue, texte in phrase.items():
        assert "{" not in texte, (langue, texte)
        assert "insufficient_data" not in texte, (
            f"la phrase {langue} contient l'énumération interne — c'est exactement ce que "
            f"ce cas existe pour empêcher"
        )
