# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Dual scoring, confidence and grading.

Missing-data semantics (the transparency floor, pre-mortem R3):

- BASE indicators (context the project endures — public facts): a missing
  datum is OUR collection gap, not the operator's opacity. It is excluded and
  the remaining weights are renormalized; the gap is reported through
  confidence (cause: missing_data), not through the substantive score.
- PROJECT/PROCESS indicators (operator choices and disclosures): a `missing`
  datum — verified absent from a dossier we actually read — counts as 0. Hiding a
  datum can therefore never beat disclosing it. But a `not_collected` datum (nobody
  has looked yet) is NOT a 0: it is dropped from the score and instead lowers
  coverage. A 0 for something we never read would be as false as an A of complacency
  (RED FLAG fix, decision Franck Bardol 2026-07-09). The insufficient_data escape
  (overall pp coverage below parameters.axe_projet_couverture_min, OR no project-block
  indicator looked at) prevents grading an operator on near-zero — or un-examined —
  information.

Only MVP indicators are scored; tier-3 out-of-MVP indicators are ignored for
both score and confidence.
"""

from .normalize import PENALTY_ONLY, normalized_score, is_inert

# Right-of-reply window length (doctrine A-24/A-26). Single source; validate re-exports it.

BLOCK_BASE = "base"
NOT_APPLICABLE = "not_applicable"
BLOCK_PROJECT = "project"
BLOCKS_PROJECT_PROCESS = ("project", "process")
INSUFFICIENT_DATA = "insufficient_data"

# ÉLECTRICITÉ PRODUITE SUR PLACE (Franck Bardol, 2026-12-31). E1 lit le facteur carbone du
# RÉSEAU ; un site dont l'alimentation PRINCIPALE est produite sur place (turbines, centrale
# propre, charbon de déchets) n'en consomme pas l'électricité. Le facteur du réseau n'est alors
# plus représentatif — et il peut se tromper dans les deux sens.
#   - « Sur place » = alimentation PRINCIPALE, prouvée par un permis ou un rapport annuel
#     (`identity.power_supply`, schéma). Les groupes électrogènes de SECOURS ne comptent pas :
#     tout data center en a, et les compter retirerait E1 de tout le corpus.
#   - Règle « on garde toujours la note la moins favorable » : la note du site (et le pilier
#     Énergie) est calculée AVEC et SANS E1, et on retient le minimum. Mesuré le 2026-12-31 :
#     retirer E1 aurait fait MONTER Colossus 2 (41,6 → 45,4), Granbury (66,4 → 78,0) et
#     Scrubgrass (70,5 → 76,2) — produire son électricité au gaz ou au charbon ne doit jamais
#     rapporter de points. Sur un réseau propre (Greenidge, NY : 48,5 → 38,6), le retrait joue.
#   - La valeur reste PUBLIÉE sur la fiche, marquée « indicative » : une seule phrase, qui reste
#     vraie que E1 porte la note ou non (la mécanique est sur la page Méthode, pas sur la fiche).
POWER_ON_SITE = "on_site"
GRID_CARBON_ID = "E1"


def power_on_site(dc: dict) -> bool:
    """Vrai quand l'alimentation PRINCIPALE du site est produite sur place, sur preuve."""
    return ((dc.get("identity") or {}).get("power_supply") or {}).get("main") == POWER_ON_SITE


def _mvp(methodology: dict) -> list[dict]:
    return [i for i in methodology["indicators"] if i["mvp"]]


def _pillar_weights(methodology: dict) -> dict[str, float]:
    return {p["id"]: p["weight"] for p in methodology["pillars"]}


def _grade(score: float, methodology: dict) -> dict:
    # Graded on the ROUNDED score: the published number and the published letter
    # must never contradict each other (a public "35.0" graded E while the grid
    # says D starts at 35 would be a free shot for any counter-expert).
    # No editorial gloss ("close to X"): the one-decimal score already shows
    # boundary proximity, and any asymmetric wording would dent independence
    # (methodology-lead review 2026-07-05).
    rounded = round(score, 1)
    thresholds = sorted(methodology["grade_thresholds"], key=lambda t: t["min"], reverse=True)
    grade = next(t["grade"] for t in thresholds if rounded >= t["min"])
    return {"grade": grade, "score": rounded}


def _reserve_top_grade(graded: dict, verified: bool, methodology: dict) -> dict:
    """A is reserved — it is PROVEN in operation, never granted by favorable data alone (A-25,
    « le A se prouve, jamais sur promesses »). Without third-party operational verification, an
    A-scoring grade is published one rung down at B, carrying `reserved_from: "A"` so the badge
    reads "B · A réservé — se prouve en exploitation" (a stated published rule, not a hidden
    number/letter contradiction). The real score is kept intact; the day an operator proves its
    operations (an indicator gains `verification_source`), the A unlocks by itself.
    """
    if not methodology["parameters"].get("reserve_A_for_verified"):
        return graded
    if graded.get("grade") == "A" and not verified:
        return {**graded, "grade": "B", "reserved_from": "A"}
    return graded


def _operationally_verified(entries: dict) -> bool:
    """True iff any indicator carries third-party operational proof (A-25 unlock signal)."""
    return any(e.get("verification_source") for e in entries.values())


def _aggregate(scored: dict[str, float | None], definitions: list[dict],
               pillar_weights: dict[str, float]) -> float | None:
    """Two-level weighted mean over the entries that carry a substantive value.
    A None is dropped (renormalized away); the caller pre-encodes a verified-absent
    project/process datum as an explicit 0.0 before aggregating (see `_substantive`)."""
    pillar_scores: dict[str, float] = {}
    for pillar in pillar_weights:
        here = [d for d in definitions if d["pillar"] == pillar]
        pairs = [(d["weight_in_pillar"], scored[d["id"]])
                 for d in here if scored[d["id"]] is not None]
        if pairs:
            total_w = sum(w for w, _ in pairs)
            pillar_scores[pillar] = sum(w * s for w, s in pairs) / total_w
            # 🔴 UNE COLONNE QUI NE SAIT QUE PÉNALISER NE DOIT JAMAIS FAIRE MONTER LE PILIER.
            # Rendre son état neutre inerte ne suffisait PAS, et c'est la contrainte éthique
            # signée qui l'a montré : sur zz-test-beta, passer L1 de `neutral` à `sensitive`
            # faisait passer la note de 29,5 à 30,0 — plus de vulnérabilité, meilleure note.
            # La cause est que la pénalité entre comme une VALEUR DANS UNE MOYENNE : quand le
            # reste du pilier est pire que la pénalité, la pénalité tire vers le haut.
            # On dérive donc du fait déclaré sa conséquence entière — « penalty_only » veut dire
            # « ne peut que baisser » — en comparant le pilier AVEC et SANS la colonne et en
            # retenant le minimum. La contrainte éthique tient alors par construction, et non
            # par chance sur la composition du pilier.
            penal = [d for d in here if d.get("polarity") == PENALTY_ONLY and scored[d["id"]] is not None]
            if penal and len(pairs) > len(penal):
                reste = [(d["weight_in_pillar"], scored[d["id"]])
                         for d in here if d not in penal and scored[d["id"]] is not None]
                w_reste = sum(w for w, _ in reste)
                sans = sum(w * s for w, s in reste) / w_reste
                pillar_scores[pillar] = min(pillar_scores[pillar], sans)
    if not pillar_scores:
        return None
    total_pw = sum(pillar_weights[p] for p in pillar_scores)
    return sum(pillar_weights[p] * s for p, s in pillar_scores.items()) / total_pw


def _confidence(dc_entries: dict[str, dict], definitions: list[dict],
                pillar_weights: dict[str, float], methodology: dict) -> dict:
    params = methodology["parameters"]
    tier_w = methodology["confidence"]["tier_weights"]
    total = missing = declarative = estimated = 0.0
    for d in definitions:
        importance = pillar_weights[d["pillar"]] * d["weight_in_pillar"] * tier_w[str(d["tier"])]
        total += importance
        status = dc_entries[d["id"]]["status"]
        if status in ("missing", "not_collected"):
            missing += importance  # both are data gaps that dent confidence (not the substantive score)
        elif status == "announced":
            declarative += importance
        elif status == "estimated":
            estimated += importance  # OUR model output — a third cause, never folded into the others
    missing_share = missing / total
    declarative_share = declarative / total
    estimated_share = estimated / total
    # estimated is penalized with the SAME weight as declarative (our estimate must never be
    # treated as better-documented than an operator claim); it stays a DISTINCT cause so the
    # two-causes discipline of the pre-mortem (never confuse why confidence is low) extends
    # cleanly to three.
    raw = max(0.0, 1.0 - missing_share
              - params["declarative_confidence_penalty"] * (declarative_share + estimated_share))
    levels = params["confidence_thresholds"]
    level = "high" if raw >= levels["high"] else "medium" if raw >= levels["medium"] else "low"
    return {
        "level": level,
        "score": round(raw, 3),
        "causes": {
            "missing_data": round(missing_share, 3),
            "unverifiable_declarative": round(declarative_share, 3),
            "model_estimated": round(estimated_share, 3),
        },
    }


_DOC_LABELS = {
    "high": {"fr": "documentation solide", "en": "well documented", "nl": "ruim gedocumenteerd", "de": "solide Dokumentation", "es": "documentación sólida"},
    "medium": {"fr": "documentation moyenne", "en": "moderately documented", "nl": "gedeeltelijk gedocumenteerd", "de": "durchschnittliche Dokumentation", "es": "documentación media"},
    "low": {"fr": "documentation faible", "en": "sparsely documented", "nl": "dun gedocumenteerd", "de": "dünne Dokumentation", "es": "documentación escasa"},
}

_GRADE_ORDER = "ABCDE"  # index rises with severity (A best, E worst)


def _dots(score: float) -> int:
    """Documentation availability on the 0-4 scorecard scale (the ●●●○ dots).
    A graded thing always shows at least one dot — it was documented enough to grade."""
    if score >= 0.80:
        return 4
    if score >= 0.60:
        return 3
    if score >= 0.40:
        return 2
    return 1


def _documentation(conf: dict) -> dict:
    """Turn a (possibly scoped) confidence result into the public documentation chip:
    the label the badge shows and the dots the scorecard shows. A grade never appears
    without it (product rule n°1: a letter is always coupled with its documentation)."""
    return {
        "level": conf["level"],
        "score": conf["score"],
        "dots": _dots(conf["score"]),
        "label": _DOC_LABELS[conf["level"]],
    }


_CITABLE_MIN_INDICATEURS = 2


# ───────────────────────────────────────────────────────────────────────────────────────
# LE TITRE CITABLE, UNE PHRASE PAR CAS ET PAR LANGUE.
#
# Ces quatre phrases vivaient en f-strings dans les quatre branches de `return` de
# `_citable_quote` : deux langues énumérées à la main, quatre fois. Une troisième langue s'y
# perdait en silence — et c'est précisément la phrase qui VOYAGE SEULE, celle qu'un
# journaliste copie telle quelle. Servie en anglais sur un portrait néerlandais, elle est
# la dernière chose qu'on voudrait voir décrocher.
#
# Les guillemets font partie de la PHRASE, pas du code : le français met des chevrons avec
# espaces insécables, l'anglais des guillemets courbes, et le néerlandais a sa propre
# convention. Chaque langue porte donc la sienne, à l'intérieur de son gabarit.
#
# `{lettre}` est la note du site, `{pire}` celle du pilier le plus bas, `{pilier}` son nom
# dans la langue, `{projet}` la note projet & processus.
#
# ⚠ Les gabarits ci-dessous ont été EXTRAITS du code octet pour octet (espaces insécables
# compris) : la sortie est inchangée, et le test de non-régression du moteur le vérifie.
CITABLE: dict[str, dict[str, str]] = {
    "site_insuffisant": {
        "fr": "Données insuffisantes pour noter ce site ; aucune note n'est publiée.",
        "en": "Insufficient data to grade this site; no grade is published.",
        "nl": "Onvoldoende gegevens om deze site een cijfer te geven; er wordt geen cijfer gepubliceerd.", "de": "Unzureichende Datenlage für eine Bewertung dieses Standorts; es wird keine Bewertung veröffentlicht.", "es": "Datos insuficientes para calificar este emplazamiento; no se publica calificación alguna.",
    },
    "contraste": {
        "fr": "Noté {lettre} sur le site, mais {pire} sur « {pilier} ».",
        "en": "Rated {lettre} on site, but {pire} on “{pilier}”.",
        "nl": "Beoordeeld met {lettre} op de site, maar {pire} op ‘{pilier}’.", "de": "Bewertung {lettre} für den Standort, aber {pire} bei „{pilier}“.", "es": "Calificación {lettre} para el emplazamiento, pero {pire} en «{pilier}».",
    },
    "projet_insuffisant": {
        "fr": "Noté {lettre} sur le site ; données de projet insuffisantes pour une note projet & processus.",
        "en": "Rated {lettre} on site; project data insufficient to grade project & process.",
        "nl": "Beoordeeld met {lettre} op de site; onvoldoende projectgegevens voor een cijfer project & proces.", "de": "Bewertung {lettre} für den Standort; unzureichende Projektdaten für eine Bewertung Projekt & Verfahren.", "es": "Calificación {lettre} para el emplazamiento; datos de proyecto insuficientes para una calificación de proyecto y proceso.",
    },
    "deux_notes": {
        "fr": "Noté {lettre} sur le site, {projet} en projet & processus.",
        "en": "Rated {lettre} on site, {projet} on project & process.",
        "nl": "Beoordeeld met {lettre} op de site, {projet} op project & proces.", "de": "Bewertung {lettre} für den Standort, {projet} für Projekt & Verfahren.", "es": "Calificación {lettre} para el emplazamiento, {projet} en proyecto y proceso.",
    },
}


def _phrase(cas: str, **valeurs) -> dict:
    """La phrase du cas, dans chaque langue que le gabarit porte.

    Une langue absente du gabarit n'apparaît pas dans le résultat : l'affichage retombe
    alors sur son repli déclaré, et la barrière de langue servie le compte. Mieux qu'une
    phrase composée avec un nom de pilier emprunté à une autre langue.

    Une valeur peut être un dict par langue (le nom d'un pilier) ou une chaîne (une lettre,
    la même partout).
    """
    sortie = {}
    for langue, gabarit in CITABLE[cas].items():
        v = {
            cle: (val.get(langue) if isinstance(val, dict) else val)
            for cle, val in valeurs.items()
        }
        if any(x is None for x in v.values()):
            continue
        sortie[langue] = gabarit.format(**v)
    return sortie

def _citable_quote(site: dict, project_process: dict, pillar_details: dict, methodology: dict,
                   assise: dict[str, int] | None = None) -> dict:
    """The headline the journalist screenshots — GENERATED, never editorial, so it stays
    opposable: it only makes the contrast claim ('B overall, but E on water') when a graded
    pillar is strictly worse than the site letter; otherwise it states both notes factually.
    No adjectives, same discipline as the grade (no 'close to X').

    MONTRER ET METTRE EN AVANT SONT DEUX MÉTIERS (Franck, 2026-10-20). Toutes les sous-notes
    s'affichent sur la fiche, sans plancher — mais là elles se lisent à côté des indicateurs
    manquants, nommés. Cette phrase-ci voyage SEULE, détachée de son contexte, et c'est elle
    qui finit dans un article. Elle ne désigne donc un pilier que si au moins deux indicateurs
    le portent. Mesuré avant la règle : sur 2 973 fiches qui désignaient un pilier, 815 (27 %)
    l'auraient fait sur un seul indicateur, parfois à 13 % du poids du pilier.

    Ce n'est PAS un plancher de couverture qui reviendrait par la fenêtre : la lettre reste
    publiée et comptée, c'est le TITRE qui se tait. Sans `assise`, aucun filtre — l'ancien
    comportement, pour les appels qui n'ont pas l'information.
    """
    labels = {p["id"]: p["label"] for p in methodology["pillars"]}
    site_grade = site["grade"]
    # L'AXE SITE AUSSI PEUT ÊTRE RETIRÉ (seuil `min_site_coverage`, 2026-10-02). Cette phrase
    # est faite pour être copiée telle quelle par un journaliste : elle ne doit jamais contenir
    # l'énumération interne. Sans ce cas, elle sortait « Noté insufficient_data sur le site ».
    # Et quand on ne note ni le site ni le projet, la seule phrase opposable est celle qui le
    # dit — pas une qui compare deux notes absentes.
    if site_grade == INSUFFICIENT_DATA:
        return _phrase("site_insuffisant")
    graded = {pid: d for pid, d in pillar_details.items()
              if d["grade"] != INSUFFICIENT_DATA
              and (assise is None or assise.get(pid, 0) >= _CITABLE_MIN_INDICATEURS)}
    if graded:
        worst_id = max(graded, key=lambda pid: (_GRADE_ORDER.index(graded[pid]["grade"]), -graded[pid]["score"]))
        worst = graded[worst_id]
        if _GRADE_ORDER.index(worst["grade"]) > _GRADE_ORDER.index(site_grade):
            lab = labels[worst_id]
            return _phrase("contraste", lettre=site_grade, pire=worst["grade"], pilier=lab)
    pp = project_process["grade"]
    if pp == INSUFFICIENT_DATA:
        return _phrase("projet_insuffisant", lettre=site_grade)
    return _phrase("deux_notes", lettre=site_grade, projet=pp)


def citable_quote_probable(result: dict, methodology: dict, band: dict | None,
                           pillar_bands: dict | None) -> dict:
    """LA PHRASE SUIT LA LETTRE AFFICHÉE (2026-12-16, fr-pipa-dc1-h-dc-blyes : le bandeau
    disait « note probable C », la phrase dessous « Noté D sur le site, mais E sur Énergie »).
    Quand une bande publie une note probable, la fiche et le portrait montrent SA lettre
    centrale, et les piliers leur sous-note probable : la phrase citable est refaite sur ces
    mêmes lettres, avec la même règle d'assise. Sans bande : la phrase d'origine, inchangée."""
    central = (band or {}).get("central")
    if not (isinstance(central, str) and central in _GRADE_ORDER):
        return result["citable_quote"]
    site = {**result["grades"]["site"], "grade": central}
    piliers = {}
    for pid, d in result["pillars"].items():
        pc = ((pillar_bands or {}).get(pid) or {}).get("central")
        piliers[pid] = {**d, "grade": pc} if isinstance(pc, str) and pc in _GRADE_ORDER else d
    return _citable_quote(site, result["grades"]["project_process"], piliers, methodology,
                          assise=result.get("_citable_assise"))


def score_datacenter(dc: dict, methodology: dict) -> dict:
    """Compute the full scoring result for one data center (pure function, no I/O)."""
    params = methodology["parameters"]
    pillar_weights = _pillar_weights(methodology)
    entries = {e["id"]: e for e in dc["indicators"]}
    # SANS OBJET (v0.5.0, 2026-11-16). Un instrument qui ne s'applique pas à CE site (F5 pour
    # un DC sous le seuil de l'étude d'impact) sort de TOUT pour cette fiche : agrégat,
    # couverture, « a-t-on regardé le projet », confiance, sous-notes par pilier. Le retirer
    # des définitions une fois, ici, plutôt que de l'exempter à chaque calcul : une exemption
    # oubliée dans un seul des cinq calculs referait de « sans objet » une lacune (couverture)
    # ou un zéro. Ni 0 ni trou — l'indicateur n'existe pas pour ce site.
    definitions = [d for d in _mvp(methodology)
                   if entries[d["id"]]["status"] != NOT_APPLICABLE]

    per_indicator = {d["id"]: normalized_score(d, entries[d["id"]], params) for d in definitions}

    base_defs = [d for d in definitions if d["block"] == BLOCK_BASE]
    pp_defs = [d for d in definitions if d["block"] in BLOCKS_PROJECT_PROCESS]
    project_defs = [d for d in definitions if d["block"] == BLOCK_PROJECT]

    # Substantive value per indicator (fed to the score aggregate):
    #   base missing / not_collected -> None (dropped, weights renormalized)
    #   project/process `missing`    -> 0.0  (verified absent = opacity; hiding never beats disclosing)
    #   project/process not_collected-> None (nobody looked yet; a 0 would be as false as an A of
    #                                          complacency — decision Franck Bardol, 2026-07-09)
    def _substantive(d: dict) -> float | None:
        s = per_indicator[d["id"]]
        if s is not None:
            # POLARITÉ (R&D, 2026-10-17) : sur une colonne qui ne peut que pénaliser, l'état
            # « aucune pénalité » est INERTE — il ne tire pas la moyenne du pilier et n'active
            # pas son poids. Sans ça, poser une colonne sur un pilier mince déplace des lettres
            # par pure renormalisation : mesuré, 102 sur 121 bougeaient AVEC LA COLONNE VIDE DE
            # SENS. La valeur reste PUBLIÉE sur la fiche — inerte veut dire « ne déplace pas la
            # note », pas « n'existe pas ».
            if is_inert(d, s):
                return None
            return s
        # Un INFORMATIONNEL `missing` ne vaut pas 0 : il ne note rien, pas même l'opacité.
        # Mesuré au passage en v0.5.0 (L4/L5 deviennent informationnels, 3 L4 `missing` au
        # corpus) : le 0 entrait avec un poids nul et faisait diviser l'agrégat par zéro.
        if d.get("informational"):
            return None
        if d["block"] in BLOCKS_PROJECT_PROCESS and entries[d["id"]]["status"] == "missing":
            return 0.0
        return None
    scored = {d["id"]: _substantive(d) for d in definitions}

    verified = _operationally_verified(entries)
    site_score = _aggregate(scored, base_defs, pillar_weights)
    # Production sur place : AVEC et SANS E1, on garde le moins favorable (voir POWER_ON_SITE).
    sur_place = power_on_site(dc) and scored.get(GRID_CARBON_ID) is not None
    scored_sans_reseau = {**scored, GRID_CARBON_ID: None} if sur_place else None
    if sur_place:
        sans = _aggregate(scored_sans_reseau, base_defs, pillar_weights)
        if sans is not None:
            site_score = min(site_score, sans)
    # L'ÉCHAPPATOIRE « DONNÉES INSUFFISANTES » VAUT AUSSI POUR L'AXE SITE (Franck, 2026-10-02).
    # Elle n'existait que pour l'axe projet depuis le 2026-07-09 — « un 0 pour quelque chose
    # qu'on n'a jamais lu serait aussi faux qu'un A de complaisance ». La même phrase vaut pour
    # le territoire, et le cas s'est présenté : trois fiches dont la coordonnée était fabriquée
    # ont vu leurs indicateurs de point passer en `not_collected`, et leur note de site est
    # tombée de C à E. L'acte honnête — dire qu'on ignore où est le site — produisait un
    # jugement public PLUS DUR que de garder une position fausse. C'est exactement l'inverse
    # de ce que la note doit faire.
    #
    # SEUIL PROPRE À L'AXE, et surtout pas `min_coverage` (0,4), calibré pour les 7 indicateurs
    # projet/processus. Mesuré sur le corpus du 2026-10-02 : à 0,4 l'axe site perdrait sa note
    # sur 670 fiches de 1568 — toute l'Allemagne, tout le Royaume-Uni, toute la Suisse, toute
    # la Norvège. Hors de France la plupart des pays n'ont que 4 à 6 sources sur 15 indicateurs
    # de base : une couverture basse y est la norme, pas une pathologie.
    #
    # 0,10 tombe dans un VIDE de la distribution, et c'est ce qui le rend défendable : les
    # trois fiches pathologiques sont à 0,049, la suivante (fr-microsoft) à 0,187, puis 0,228.
    # Tout seuil entre 0,05 et 0,15 donne exactement le même résultat — le nombre n'est pas un
    # réglage fin, c'est une frontière entre « on ne sait rien » et « on sait peu ».
    base_total_w = sum(pillar_weights[d["pillar"]] * d["weight_in_pillar"] for d in base_defs)
    base_filled_w = sum(pillar_weights[d["pillar"]] * d["weight_in_pillar"]
                        for d in base_defs if per_indicator[d["id"]] is not None)
    site_coverage = base_filled_w / base_total_w if base_total_w else 1.0
    site_floor = params.get("min_site_coverage", 0.0)
    #
    # `coverage` n'est posé QUE sur la branche de retrait, pas sur la note normale : l'ajouter
    # partout changerait l'artefact publié des 1568 fiches pour un agrément de symétrie, et une
    # modification qui touche tout le corpus doit se payer par un besoin, pas par une élégance.
    if site_coverage < site_floor:
        site = {"grade": INSUFFICIENT_DATA, "coverage": round(site_coverage, 3)}
    else:
        site = _reserve_top_grade(_grade(site_score, methodology), verified, methodology)
    # Per-badge documentation (block-scoped confidence): the site badge is documented
    # by its BASE indicators only, the project badge by its project/process indicators.
    site["documentation"] = _documentation(_confidence(entries, base_defs, pillar_weights, methodology))

    # Coverage = share of pp weight for which we hold a substantive datum (a value or a
    # verified 0). `missing` and `not_collected` both lack one → both lower coverage.
    pp_total_w = sum(pillar_weights[d["pillar"]] * d["weight_in_pillar"] for d in pp_defs)
    pp_filled_w = sum(
        pillar_weights[d["pillar"]] * d["weight_in_pillar"]
        for d in pp_defs if per_indicator[d["id"]] is not None
    )
    coverage = pp_filled_w / pp_total_w
    # "Did we even LOOK at the substantive project core?" A project/process grade may not
    # rest on governance alone: if no project-block indicator has been looked at (all
    # `not_collected`), the operator has not been examined — insufficient_data, never a
    # transparency-floor E drawn from indicators nobody read (RED FLAG fix, 2026-07-09).
    looked_project_w = sum(d["weight_in_pillar"] for d in project_defs
                           if entries[d["id"]]["status"] != "not_collected")
    project_total_w = sum(d["weight_in_pillar"] for d in project_defs)
    project_looked = looked_project_w / project_total_w if project_total_w else 1.0
    # Seuil PROPRE à l'axe projet. Il portait le nom `min_coverage`, partagé avec la porte
    # d'affichage des sous-notes par pilier (plus bas) : un seul nombre pour deux métiers sans
    # rapport. Dédoublé le 2026-10-20, même valeur, comportement inchangé.
    seuil_axe = params.get("axe_projet_couverture_min", params["min_coverage"])
    if coverage < seuil_axe or project_looked < seuil_axe:
        project_process = {"grade": INSUFFICIENT_DATA, "coverage": round(coverage, 3)}
    else:
        pp_score = _aggregate(scored, pp_defs, pillar_weights)
        project_process = _reserve_top_grade(_grade(pp_score, methodology), verified, methodology) \
            | {"coverage": round(coverage, 3)}
        project_process["documentation"] = _documentation(_confidence(entries, pp_defs, pillar_weights, methodology))

    # Display sub-score per pillar (public scorecard): same per-block semantics as the
    # aggregate — `scored` already carries pp `missing` as 0 and pp `not_collected` as None.
    with_pp_zeroed = scored
    # PAS DE PORTE DE COUVERTURE ICI (Franck, 2026-10-20). Jusqu'à cette date une sous-note
    # dont la couverture tombait sous `min_coverage` était remplacée par un tiret. L'argument
    # était de ne pas infliger « une lettre punitive tirée d'inconnues » — mais cette lettre
    # ÉTAIT DÉJÀ COMPTÉE dans la note de site publiée, au même poids. La cacher ne protégeait
    # donc personne : elle privait le lecteur du seul pilier qui explique pourquoi la note
    # globale n'est pas meilleure. Témoin : us-nebraska-colocation-center, sous-note énergie E
    # — la pire des cinq, masquée sous une note de site C.
    #
    # Ce qu'on ne sait pas se dit en toutes lettres à côté de la note (les indicateurs
    # manquants sont nommés sur la fiche), au lieu d'être signifié par un tiret muet — qui
    # ressemblait exactement au tiret de « pilier jamais renseigné ».
    pillar_details = {}
    for pillar in pillar_weights:
        defs = [d for d in definitions if d["pillar"] == pillar]
        total_w = sum(d["weight_in_pillar"] for d in defs)
        filled_w = sum(d["weight_in_pillar"] for d in defs if per_indicator[d["id"]] is not None)
        pillar_coverage = filled_w / total_w
        combined = _aggregate(with_pp_zeroed, defs, {pillar: 1.0})
        if sur_place and combined is not None and any(d["id"] == GRID_CARBON_ID for d in defs):
            sans = _aggregate(scored_sans_reseau, defs, {pillar: 1.0})
            if sans is not None:
                combined = min(combined, sans)
        if combined is None:
            # RIEN À AGRÉGER — le seul cas où le tiret dit la vérité. Et la garde se pose ici,
            # sur l'agrégat, pas sur la couverture : les deux ensembles ne coïncident pas. Un
            # indicateur de polarité « ne peut que pénaliser » dans son état neutre est INERTE
            # (il ne déplace pas la note) tout en comptant dans la couverture. fr-cloudata a un
            # pilier dans ce cas : couverture 15 %, et pourtant aucune valeur à moyenner.
            # Garder `filled_w == 0` faisait planter le moteur sur cette fiche-là.
            pillar_details[pillar] = {"grade": INSUFFICIENT_DATA, "coverage": round(pillar_coverage, 3)}
            continue
        # A-25 reaches the sub-scores too: no A anywhere on a DC without operational proof.
        pillar_details[pillar] = _reserve_top_grade(_grade(combined, methodology), verified, methodology) \
            | {"coverage": round(pillar_coverage, 3)}
        # Per-pillar documentation dots (●●●○): a graded pillar always carries its own
        # documentation availability, scoped to that pillar's indicators.
        pillar_details[pillar]["documentation"] = _documentation(
            _confidence(entries, defs, pillar_weights, methodology)
        )

    assise = {pilier: sum(1 for d in definitions
                          if d["pillar"] == pilier and scored[d["id"]] is not None)
              for pilier in pillar_weights}
    return {
        "grades": {"site": site, "project_process": project_process},
        "confidence": _confidence(entries, definitions, pillar_weights, methodology),
        "pillars": pillar_details,
        # L'assise d'un pilier = le nombre d'indicateurs qui entrent RÉELLEMENT dans sa
        # moyenne (`scored`), pas ceux qui comptent dans la couverture : un indicateur inerte
        # est présent sans porter la note, et le titre doit parler de ce qui la porte.
        "citable_quote": _citable_quote(
            site, project_process, pillar_details, methodology, assise=assise,
        ),
        # Interne (jamais publié : `_summary` choisit ses champs) — sert à refaire la phrase
        # sur la note PROBABLE quand une bande existe (artifacts.citation_sur_la_bande).
        "_citable_assise": assise,
        # Tous les indicateurs mvp, y compris un `not_applicable` (sous-score None) : l'artefact
        # publie chaque ligne, et un sans objet doit se LIRE sur la fiche, pas disparaître.
        "indicators": {
            d["id"]: None if per_indicator.get(d["id"]) is None else round(per_indicator[d["id"]], 1)
            for d in _mvp(methodology)
        },
    }


def history_entry_fields(result: dict, methodology: dict) -> dict:
    """The comparable core of a score_history entry (no date, no event, no rationale)."""
    pp = result["grades"]["project_process"]["grade"]
    return {
        "methodology_version": methodology["version"],
        "grades": {"site": result["grades"]["site"]["grade"], "project_process": pp},
        "confidence": result["confidence"]["level"],
    }


