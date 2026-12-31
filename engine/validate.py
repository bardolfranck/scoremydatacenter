# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Build gates (ARCHITECTURE section 6.3) — every failure names its gate and its fix.

Gate 1  JSON Schema validation of all data files.
Gate 2  Announced vs measured never merged: an indicator that the methodology
        declares 'declarative' can only be measured with verification evidence.
Gate 3  Methodology coherence: threshold traceability (schema), weights sum to 1,
        unique ids, direction contract, declared-but-unenforced ethical
        constraints cannot claim 'calibrated'.
Gate 4  (removed 2026-07-15) The prior-notice mechanism was retired on legal
        review: grades publish directly; the permanent response space remains.
Gate 5  Methodology anteriority: exactly one active version; a real (non-zz)
        DC cannot be scored against a draft methodology; score_history entries
        must reference the current version.
Gate 6  Retrospective fixtures + transparency floor: enforced by the test
        suite (make test), which CI runs before make build.
Gate 7  No grade rendered outside <ScoreBadge>: template lint, arrives with
        the site components (plan phase 2).
Gate 9  L2 power provenance (memo 2026-07-19): a 'measured' L2 may only rest on a
        regulatory-tier power figure (EED register); a positively-identified
        aggregator/press/operator MW is a third-party claim -> 'announced'.
Gate 8  Extraction coherence: a project indicator may only be 'missing' (an
        opacity claim) with a read-trace source once T2 attests a public dossier;
        'not_collected' (nobody looked) is a draft-only state and blocks publication.
Journal gate: every score_history entry after the first carries a rationale.
"""

import math
import re
import os
import sys
import unicodedata
from datetime import date
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

from .core import (
    DATA_DIR, FICTIONAL_PREFIX, GateError, load_json, load_methodology,
    datacenter_paths, watchlist_paths,
)
from .scoring import score_datacenter

# Gate 9 — canonical tier definition lives in pipelines/labels/power_tier.py; the two patterns
# are mirrored here because the engine imports nothing from pipelines. Unify the day the schema
# gains a structured power_source field (A-16).
_L2_POWER_PROSE = re.compile(r"puissance\s+[\d.]+\s*MW\s*\(([^)]+)\)", re.I)
_L2_REGULATORY = re.compile(r"EED|RVO|registre r[ée]glementaire|regulatory register", re.I)

# A watchlist entry is FACTS ONLY (A-19/A-21): a grade must be structurally
# impossible. additionalProperties:false already blocks these keys; this explicit
# scan turns any leak into a named gate failure instead of a generic schema error.
GRADE_LIKE_KEYS = {"grade", "grades", "score", "confidence", "letter", "note", "documentation"}


def _grade_leak(node) -> str | None:
    """Return the first grade-like key found anywhere in a watchlist entry, or None."""
    if isinstance(node, dict):
        for k, v in node.items():
            if k in GRADE_LIKE_KEYS:
                return k
            leak = _grade_leak(v)
            if leak:
                return leak
    elif isinstance(node, list):
        for v in node:
            leak = _grade_leak(v)
            if leak:
                return leak
    return None


def _schema_errors(instance, schema, label: str) -> list[str]:
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    return [
        f"GATE 1: {label}: {'/'.join(map(str, e.absolute_path)) or '<root>'}: {e.message}"
        for e in sorted(validator.iter_errors(instance), key=str)
    ]


# LE SEUL GATE QUE SEUL `make rescore` PEUT LEVER. `engine.score.record()` refuse de tourner
# tant qu'un gate échoue — règle juste en général, mais qui rendait ce remède-ci INATTEIGNABLE :
# le gate réclamait un re-score, et le re-score refusait à cause du gate. Toute montée de version
# de méthodo tombait donc dans cette boucle (constaté au passage en v0.3.0, 2026-10-06). La
# phrase est nommée ici pour que `record()` la reconnaisse sans recopier un bout de message —
# un gate et son remède ne doivent pas pouvoir dériver l'un de l'autre.
STALE_METHODOLOGY_REMEDY = "record a methodology_change re-score (make rescore)"

GEO_WAIVERS = {
    # Dérogations EXPLICITES, datées et motivées. Une dérogation n'est pas une exception
    # silencieuse : elle est listée ici, le gate l'imprime à chaque passage, et elle doit
    # disparaître. Toute fiche ajoutée ici sans motif ni date est un aveu d'échec.
    # fr-cloudhq / fr-digital-realty / fr-gazel-energie : CORRIGÉES 2026-09-29 (vrai site localisé,
    # détecteur 2-oracles + test bâtiment passés) — sorties des dérogations.
    "fr-microsoft": "2026-09-29 — Petit-Landau : greenfield agricole ~36 ha le long du Rhin, site réel non localisé (permis suspendus MRAe) ; coordonnée au niveau commune, indicateurs de point en not_collected ; déblocage = plan cadastral du dossier d'enquête",
    "fr-nexeren-05-reventin-vaugris": "2026-12-01 — faux positif : point = numéro BAN 38336_0038_00242 (242 route du Barrage), adresse publiée par l'exploitant (nexeren.com/nos-datacenters/rvs/), recalé depuis un lead DCmag (newsroom 0076e4c7) ; centre officiel de la commune à 2 061 m (geo.api) ; le centre GeoNames à 143 m est le hameau de Vaugris où se trouve le site ; off_building = point d'adresse sur la parcelle, bâtiments industriels BD TOPO à 25-32 m, aucun identifié comme le DC. Levée = empreinte bâtiment data center (OSM/BD TOPO) ou adresse contraire de l'exploitant",
    "ch-green-datacenter-zurich-metro": "2026-09-29 — périmètre EU, correction à cadrer",
    "ch-stack-infrastucture-zur01": "2026-09-29 — périmètre EU, correction à cadrer",
    "ch-stack-infrastucture-zurl1": "2026-09-29 — périmètre EU, correction à cadrer",
    "es-aws-aragon-villanueva-de-gallego": "2026-09-29 — périmètre EU, correction à cadrer",
    "es-aws-aragon-el-burgo-de-ebro": "2026-09-29 — périmètre EU, correction à cadrer",
    "es-meta-talavera-de-la-reina": "2026-09-29 — périmètre EU, correction à cadrer",
    # FAUX POSITIF MESURÉ, pas une correction à cadrer : le point N'EST PAS un centre de commune.
    # PeeringDB déclare pour cette installation lat 37.80561 / lon -0.83857 — exactement la
    # coordonnée de la fiche — à « Avda Balsicas, 6, 30730 San Javier ». Géocodage de cette rue
    # (Nominatim, 2026-10-16) : 30 m du point. Le centre GeoNames de la commune tombe à 128 m
    # parce que l'installation est EN CENTRE-VILLE, pas parce que la coordonnée a été fabriquée.
    # Le verdict `off_building` s'explique par une petite installation dans un bâti mixte non
    # tracé en bâtiment sur OSM. Arbitre retenu : l'adresse déclarée par l'opérateur.
    # Levée de la dérogation = empreinte bâtiment OSM, ou une adresse opérateur contredisant
    # celle-ci. (Inscrite par codeur-site, qui est le gate de publication, pas la lane EU : à
    # ré-examiner par EU quand la session revient.)
    "es-amune-networks-cpd": "2026-10-16 — faux positif : point = adresse opérateur déclarée "
                             "(PeeringDB, Avda Balsicas 6) à 30 m du géocodage de la rue ; la "
                             "proximité du centre GeoNames (128 m) vient du site en centre-ville",
    # EU 2026-10-16 (ré-examen après mesure codeur-site par la méthode Amune) : DEUX vrais DC (opérateur
    # connu), mais — contrairement à Amune — la coordonnée N'EST PAS confirmée par l'adresse déclarée.
    # Ce ne sont donc PAS des faux positifs prouvés : des géocodes NIVEAU VILLE, non vérifiés au bâtiment,
    # assumés TEMPORAIREMENT. Ce qui les rend inoffensifs : les indicateurs de POINT sont déjà en
    # not_collected (aucune valeur fabriquée) — la dérogation N'AFFIRME PAS « c'est correct », elle dit
    # « coord grossière connue comme telle ». Levée = adresse opérateur / cadastre / empreinte bâtiment OSM.
    # ORIGINE ÉTABLIE le 2026-10-17 (lane EU) : ce n'est ni un annuaire ni une saisie, c'est la
    # DÉCLARATION RÉGLEMENTAIRE qui ne descend pas plus bas. La directive EED (RVO) déclare à la
    # maille GEMEENTE — la fiche porte `lau_code GM0753` et AUCUNE adresse —, donc le pipeline a
    # géocodé la commune. Il n'existe rien de plus fin À RECALER DEPUIS CETTE SOURCE : le défaut
    # n'est pas dans le point, il est dans la granularité du registre. Le déblocage passe donc
    # obligatoirement par une source HORS EED (adresse opérateur, cadastre).
    "nl-rabobank-datacenter-best": "2026-10-17 — Rabobank Datacenter Best, vrai DC ; coordonnée = géocode "
                                   "du code commune (EED/RVO, lau_code GM0753, déclaration sans adresse), "
                                   "à 109 m du centre de Best, hors bâtiment ; aucune entrée PeeringDB, donc "
                                   "pas d'arbitre adresse ; indicateurs de point en not_collected (rien de "
                                   "fabriqué) ; déblocage = adresse bâtiment d'une source hors EED",
    # ⚠️ MESURE CORRIGÉE le 2026-10-17 — et elle AFFAIBLIT la thèse du géocode de ville.
    # Les « 122 m de la rue Kościelna » venaient du point REPRÉSENTATIF de la rue, c'est-à-dire
    # de son milieu : un mauvais témoin, puisqu'une rue n'est pas un point. Mesuré sur le bâti
    # OSM, le point de la fiche est à 58 m de « Kościelna 8 », DERNIER numéro cartographié de
    # la rue — et le n° 10 n'existe pas dans OSM. Autrement dit le point tombe là où la rue se
    # poursuit, pas sur le centre-ville (120 m). Lecture honnête : vraisemblablement l'adresse
    # déclarée, impossible à confirmer au bâtiment faute du n° 10.
    # La dérogation reste donc PRUDENTE et les indicateurs de point restent neutralisés : on ne
    # repositionne pas vers une cible qu'on ne peut pas désigner. Aucun recalage à faire ici.
    # 🔴 DÉROGATION AVEC REMÈDE EN PLACE, pas une exception de confort (2026-11-02).
    # Cette fiche est publique depuis le 2026-10-30 avec un C bâti sur cinq indicateurs de
    # point ; le re-run du détecteur l'a classée « géo fabriquée probable » (GeoNames à 104 m
    # du centre de Ballycoolen, hors bâtiment) et la coordonnée n'a PAS changé — c'est la
    # mesure qui ne l'avait jamais vue, le sidecar du jour du deploy datant de dix jours.
    # Ce qui rend la dérogation tenable, et c'est la condition : la LETTRE est désormais
    # retenue mécaniquement (`grade_withheld` posé au build sur toute coordonnée tenue par
    # `coord_trust.coord_hold`, propagé par `scrub-grades` à la fiche, au classement et à la
    # carte), la carte de contexte l'était déjà, et les cinq indicateurs de point sont
    # suspendus dans la source. La fiche ne publie donc plus aucune valeur issue de ce point.
    # Sans cette dérogation le gate gèle TOUT le site pour une fiche — ce qui est la bonne
    # réaction quand rien ne retient la lettre, et une mauvaise maintenant qu'elle l'est.
    # LEVÉE = reposition par la lane EU (chantier sous-traité le 2026-11-02 : le dossier de
    # permis GeoHive devrait porter une adresse ou une parcelle).
    # ie-k2-strategic-infrastructure-ireland-limited : DÉROGATION SUPPRIMÉE le 2026-11-02,
    # sa condition de levée étant remplie. La lane EU a recalé le point sur le dossier de
    # permis FW19A/0089 ; la re-mesure donne `near_building` à 24,1 m d'un bâtiment OSM
    # (way/1340216913) QUI EST TAGGÉ data centre — donc le vrai site K2. Le détecteur la
    # classe « faux positif sur un vrai bâtiment », plus « fabriquée », et `coord_hold` ne
    # la tient plus du tout : sa lettre revient d'elle-même au prochain build.
    # Une dérogation qu'on garde après la levée de sa condition est une exception silencieuse.
    "pl-orange-polska-bia-ystok": "2026-10-17 — Orange Polska Białystok, vrai DC (opérateur connu) ; "
                                  "coordonnée = déclaration PeeringDB « Kościelna 10 », à 58 m du n° 8 "
                                  "(dernier numéro cartographié de cette rue) et à 120 m du centre GeoNames ; "
                                  "le n° 10 est absent d'OSM, donc NON vérifiable au bâtiment ; indicateurs "
                                  "de point en not_collected ; déblocage = n° 10 cartographié ou cadastre",
    # FAUX POSITIF MESURÉ (lane EU, vérifié par codeur-site le 2026-11-20) : greenfield, donc
    # aucun bâtiment à toucher, et le townland du site (Bogland) a son centre GeoNames à 42 m.
    # Le point n'est pas un géocode : c'est le point ArcGIS du dossier Wicklow 2488, et il tombe
    # DANS les polygones « Planning Application Sites » (couche 1) des dossiers 201088, 2362 et
    # 2488 (24,2 ha). Levée = point recalé sur le premier bâtiment construit.
    "ie-data-centre-kish-business-park-arklow": "2026-11-20 — greenfield Kish Business Park, Arklow "
                                                "(Crag Wicklow, dossiers Wicklow 201088/2488) : point "
                                                "ArcGIS du dossier DANS le périmètre de 24 ha (couche 1), "
                                                "à 42 m du centroïde GeoNames du townland Bogland, qui est "
                                                "le townland du site ; pas de bâtiment à ce jour. Levée = "
                                                "point sur le premier bâtiment construit",
    # US TRACKER, 2026-12-10 : 18 fiches de signal (vague3-us, familles fights/watchlist) dont la
    # coordonnée est le point GNIS/GeoNames de la LOCALITÉ (aucune adresse de site, ≤ 4 décimales).
    # Rendues visibles par GeoNames US (newsroom #15) ; le 12-04 était un faux négatif de l'oracle.
    # Décision Franck 2026-12-10 (relayée par R&D) : on GARDE les fiches et on déclare la précision
    # (`identity.coordinates_precision`). Ce n'est PAS « coordonnée juste » : c'est « coordonnée
    # grossière connue comme telle ». Carte de contexte : en attente de Franck.
    "us-ardmore": "2026-12-10 — point de localité confirmé (Ardmore, 5.2 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-coachella-valley-technology-campus": "2026-12-10 — point de localité confirmé (Coachella, 0.9 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-frankfort": "2026-12-10 — point de localité confirmé (Frankfort, 4.7 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-harper-road-technology-park": "2026-12-10 — point de localité confirmé (Peculiar, 74.6 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition, pétition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-lordstown-ai-data-center": "2026-12-10 — point de localité confirmé (Lordstown, 90.9 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-marietta-campus-data-center": "2026-12-10 — point de localité confirmé (Cobb County, 64.1 m GeoNames), localisation à l'échelle du comté ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-mooringsport-caddo-parish": "2026-12-10 — point de localité confirmé (Mooringsport, 138.4 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-muskie-data-campus": "2026-12-10 — point de localité confirmé (Boyd County, 63.4 m GeoNames), localisation à l'échelle du comté ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-nesquehoning-borough": "2026-12-10 — point de localité confirmé (Nesquehoning, 101.2 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-new-orleans-eans-2": "2026-12-10 — point de localité confirmé (New Orleans, 81.5 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (moratoire), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-on3": "2026-12-10 — point de localité confirmé (Brookdale, 22.8 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-osawatomie": "2026-12-10 — point de localité confirmé (Osawatomie, 60.1 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-pekin": "2026-12-10 — point de localité confirmé (Pekin, 5.6 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition, pétition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-project-liberty": "2026-12-10 — point de localité confirmé (Marion, 131.2 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-project-lightning": "2026-12-10 — point de localité confirmé (district de paroisse (Rapides), 119.9 m GeoNames), localisation à l'échelle du district ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-project-loon": "2026-12-10 — point de localité confirmé (Hermantown, 41.9 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-project-ruby": "2026-12-10 — point de localité confirmé (Phenix City, 2.4 m GeoNames), localisation à l'échelle de la commune ; signal tracker, aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    "us-warrenton": "2026-12-10 — point de localité confirmé (Warrenton, 26.9 m GeoNames), localisation à l'échelle de la commune ; signal watchlist (opposition), aucune adresse de site ; fiche gardée, décision Franck 2026-12-10 (relayée par R&D). Levée = parcelle sourcée (acte, permis, presse nommant le terrain), par le gate POSITION",
    # US ADRESSE, 2026-12-10 : FAUX POSITIFS MESURÉS. Point = géocodage d'ADRESSE (ECHO/Census ou
    # coordonnée PeeringDB déclarée), adresse vérifiée par Nominatim ; la proximité GeoNames vient
    # d'un lieu-dit codé PPL. off_building = point à quelques dizaines de m de l'empreinte OSM.
    "us-ibm-annapolis-data-center": "2026-12-10 — faux positif : adresse ECHO 2500 Riva Road, Annapolis (AIR MD0000002400300230) ; reverse z18 = n° 2500 Riva Road ; bâtiment OSM le plus proche way/436586565 à 27 m ; proximité GeoNames = lieu-dit Parole (18 m). NB statut : ECHO « Permanently Closed », à verser au chantier statut. Levée = point sur l'empreinte bâtiment du site",
    "us-lufkin-paper-mill": "2026-12-10 — faux positif : adresse ECHO 3201 Atkinson Dr, Lufkin (AIR TX0000004800500003) ; géocodage de l'adresse à 3 m du point ; bâtiment OSM le plus proche way/1145359274 à 40 m ; proximité GeoNames = lieu-dit Herty (10 m). Fonction (papeterie sous NAICS 518210) à vérifier à part. Levée = point sur l'empreinte bâtiment du site",
    "us-citynet-charleston": "2026-12-10 — faux positif : point = coordonnée déclarée par l'opérateur (PeeringDB fac 7740, 233 Virginia Street East) ; géocodage de l'adresse à 26 m ; bâtiment OSM le plus proche way/1517729421 à 26 m ; proximité GeoNames = East Side (127 m). Levée = point sur l'empreinte bâtiment du site",
    # US ADRESSE NON RÉSOLUE AU BÂTIMENT, 2026-12-10 (verdict R&D) : provenance = géocodage d'adresse,
    # PAS un nom de commune ; l'adresse ne se résout qu'à une interpolation (~150-230 m). On ne recale
    # rien sur une interpolation. Note servie ; photo brute (coordinates_precision « address », Franck 2026-12-10).
    "us-nissan-n-america-nissan-data-center": "2026-12-10 — géocodage d'adresse, précision ~150-230 m, bâtiment non individualisé : adresse ECHO 106 Inverness Cir E (AIR CO0000000800501720), numéro absent d'OSM ; point sur le bâtiment du 88 Inverness Cir E (voisin probable) ; proximité GeoNames = Inverness CDP (22 m). Levée = empreinte bâtiment ou autre source du site",
    "us-jp-morgan-chase-bear-christiana-road": "2026-12-10 — géocodage d'adresse, précision ~150-230 m, bâtiment non individualisé : adresse ECHO 501 Bear Christiana Road (AIR DE0000001000300687), numéro seulement sur une interpolation à 153 m ; point sur la chaussée ; proximité GeoNames = Christiana Landing/Bear (144 m). Levée = empreinte bâtiment ou autre source du site",
    "fr-evp-novation-villargondran": "2026-12-16 — point de RUE géocodé (Géoplateforme/BAN, « Rue de l'Artisan », Villargondran) : la BAN n'a aucun numéro sur la voie et la friche de 10 000 m² n'est pas localisée à la parcelle (projet annoncé, France 3 / Clubic 18/11/2026). Levée = parcelle cadastrale du projet (permis, délibération ou dossier)",
    "us-sfn-ia-emery": "2026-12-10 — géocodage d'adresse, précision ~150-230 m, bâtiment non individualisé : point = coordonnée PeeringDB déclarée (fac 6480, 16455 Lark Ave), tombe sur une piste cyclable ; numéro seulement sur une interpolation à 229 m ; proximité GeoNames = Emery (143 m). Levée = empreinte bâtiment ou autre source du site",
    # GOLFE AE + SA, 2026-12-28 (décision Franck : fiches gardées, lettres servies, indicateurs du point
    # tels quels — même règle que les US du 2026-12-10). PeeringDB ne déclare que la ville ou le quartier,
    # ou une adresse de campus ; texte repris de `coordinates_precision_raison` (provenance de chaque fiche).
    "ae-khazna-data-center-al-ain": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Al Ain » ; point = GeoNames Al Ain City (geonameid 292913, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "ae-khazna-data-center-dubai-design-district": "2026-12-28 — localisation à l'échelle du quartier (pas de coordonnées PeeringDB) : PeeringDB déclare l'adresse « Dubai Design District » ; point = Dubai Design District, OpenStreetMap way 404589107 (place=suburb), ODbL (https://www.openstreetmap.org/way/404589107) — décision Franck 2026-12-28. Levée = bâtiment sourcé, par le gate POSITION",
    "ae-khazna-data-center-khalifa-city-auh3": "2026-12-28 — localisation à l'échelle du quartier (pas de coordonnées PeeringDB) : PeeringDB déclare l'adresse « Khalifa City » ; point = Khalifa City, GeoNames 12748080 (ADM3), CC-BY 4.0 (https://www.geonames.org/12748080) — décision Franck 2026-12-28. Levée = bâtiment sourcé, par le gate POSITION",
    "sa-center3-dmm1-dammam": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Dammam » ; point = GeoNames Dammam (geonameid 110336, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-dmm2-dammam": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Dammam » ; point = GeoNames Dammam (geonameid 110336, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-elq1-buraydah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Buraydah » ; point = GeoNames Buraydah (geonameid 107304, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-jed1-jeddah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Jeddah » ; point = GeoNames Jeddah (geonameid 105343, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-jed2-jeddah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Jeddah » ; point = GeoNames Jeddah (geonameid 105343, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-jed3-jeddah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Jeddah » ; point = GeoNames Jeddah (geonameid 105343, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-kbr1-al-khobar": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Al-Khobar » ; point = GeoNames Khobar (geonameid 109323, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-med1-madinah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Madinah » ; point = GeoNames Madinah (geonameid 109223, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-mkk1-makkah": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Mecca » ; point = GeoNames Makkah (geonameid 104515, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh1-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh2-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh3-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh4-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh5-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-center3-ruh6-riyadh": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Riyadh » ; point = GeoNames Riyadh (geonameid 108410, PPLC, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-digital-technology-co-ltd": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Jeddah » ; point = GeoNames Jeddah (geonameid 105343, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-nournet-dammam-data-centre-dam-dc-3": "2026-12-28 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Dammam » ; point = GeoNames Dammam (geonameid 110336, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-quantum-switch-dmm-a": "2026-12-28 — localisation à l'échelle de la ville (coordonnée PeeringDB hors du pays, écartée) : PeeringDB ne déclare que la ville « Dammam » ; point = GeoNames Dammam (geonameid 110336, PPLA, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    # Qatar, Bahreïn (2026-12-29, miroir newsroom #67).
    "bh-global-zone-askar": "2026-12-29 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : PeeringDB ne déclare que la ville « Askar » ; point = GeoNames ‘Askar (geonameid 290304, PPL, CC-BY 4.0) — décision Franck 2026-12-28. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "qa-meeza-data-center-mv2": "2026-12-29 — localisation à l'échelle de la localité : fiche technique opérateur : Umm Garn ; point PeeringDB (QSTP, partagé avec MV3) contredit, écarté ; point = Umm Qarn (أم قرن, transcrit « Umm Garn » par l'opérateur), GeoNames 289532, PPL, CC-BY 4.0 — verdict codeur 2026-12-29. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "qa-meeza-data-center-mv3": "2026-12-29 — localisation à l'échelle du quartier : point PeeringDB = Qatar Science & Technology Park (parc, pas un bâtiment) ; MV2, qui partageait ce point, est située ailleurs par la fiche technique opérateur — verdict codeur 2026-12-29. Levée = bâtiment sourcé, par le gate POSITION",
    # Golfe 4 hors PeeringDB : AE, OM, SA (2026-12-30, miroir newsroom #74).
    "ae-khazna-auh4-mafraq": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Al Mafraq, GeoNames 389286 (PPL), CC-BY 4.0 — communiqué Khazna du 2025-04-21 : « AUH4 in Mafraq » ; MEED 2025-04-22 : Mafraq, distinct de Masdar ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "ae-khazna-qaj1-ajman": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Ajman, GeoNames 292932 (PPLA), CC-BY 4.0 — communiqué Khazna du 2026-12-08 : « its 100MW AI-optimized data center in Ajman » ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "ae-smarthub-dubai-jebel-ali": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Jebel Ali, GeoNames 11524601 (PPL), CC-BY 4.0 — Submarine Networks, 2021-05-29 : « SmartHub Dubai Data Center is located in Jebel Ali, Dubai » (presse spécialisée ; rue non documentée) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "ae-smarthub-kalba": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Kalbā, GeoNames 291763 (PPL), CC-BY 4.0 — communiqué e& du 2022-05-26 : centre de Kalba (كلباء), émirat de Sharjah ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "om-ooredoo-oman-baushar-data-centre": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Bawshar, GeoNames 288764 (PPL), CC-BY 4.0 — communiqué Ooredoo du 2021-03-16 : « located in Baushar » (wilaya de Bawshar, Mascate) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "om-ooredoo-oman-salalah-data-centre": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Şalālah, GeoNames 286621 (PPLA), CC-BY 4.0 — communiqué Ooredoo du 2025-08-17 : « Salalah Data centre and Submarine Cable Landing Station » ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "om-ooredoo-oman-sohar-data-centre": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Sohar, GeoNames 286282 (PPLA), CC-BY 4.0 — communiqué Ooredoo du 2024-11-03 : « data centre in Sohar » ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "om-salalah-al-khadra-digital": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Şalālah, GeoNames 286621 (PPLA), CC-BY 4.0 — YamnaCo, 2026-11-09 : « AI-ready data centre project in Salalah, Oman » (aucune parcelle publiée) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-hexagon-data-center-riyadh": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Riyadh, GeoNames 108410 (PPLC), CC-BY 4.0 — SPA, 2026-01-01 : « in Riyadh » (aucune adresse ni parcelle publiée) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-kaust-scientific-computing-center-building-1": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Thuwal, GeoNames 409682 (PPL), CC-BY 4.0 — KAUST (s.d.) : « This data center located in the KAUST campus » (campus de Thuwal) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "sa-saudi-aramco-dammam-7-computing-center": "2026-12-30 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Dhahran, GeoNames 107797 (PPL), CC-BY 4.0 — TOP500, fiche du site (s.d.) : « City: Dharan » (Dhahran, siège d'Aramco) ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-30. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    # Irak 1 (2026-12-31, miroir newsroom #76).
    "iq-al-maraj-al-alamiya-co": "2026-12-31 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB, fac 2764 : « Hay - Al-Wahda Street, Baghdad ») ; point = Baghdad, GeoNames 98182 ; règle Golfe (Franck 2026-12-28) étendue à l'Irak (GO Franck 2026-12-31), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "iq-t964-data-center-baghdad": "2026-12-31 — localisation à l'échelle de la ville : T964/Schneider 2026-07-09 et T964 2026-09-29 ne nomment que Bagdad, sans adresse de bâtiment ; point = Baghdad, GeoNames 98182 ; règle Golfe (Franck 2026-12-28) étendue à l'Irak (GO Franck 2026-12-31), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "iq-baghdad-digital-hub": "2026-12-31 — localisation à l'échelle de la ville : IAICT, ITEX et Iraq Business News (inauguration 2026-11-05) ne nomment que Bagdad ; point = Baghdad, GeoNames 98182 ; règle Golfe (Franck 2026-12-28) étendue à l'Irak (GO Franck 2026-12-31), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "iq-national-statistical-data-center-baghdad": "2026-12-31 — localisation à l'échelle de la ville : le ministère du Plan (2025-11-23) place le centre « au siège de l'autorité » ; l'adresse du portail (Karkh, Karradat Maryam) est administrative et ne prouve pas l'emplacement de la salle ; point = Baghdad, GeoNames 98182 ; règle Golfe (Franck 2026-12-28) étendue à l'Irak (GO Franck 2026-12-31), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    "iq-linkdata-data-center-erbil": "2026-12-31 — localisation à l'échelle de la ville : Linkdata (2023-10-30) ne nomme qu'Erbil ; point = Erbil, GeoNames ; règle Golfe (Franck 2026-12-28) étendue à l'Irak (GO Franck 2026-12-31), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    # Golfe 4 bis : OM (2026-12-31, miroir newsroom #75).
    "om-ooredoo-oman-barka-data-centre": "2026-12-31 — localisation à l'échelle de la localité : aucune adresse ni parcelle publiée ; point = Barkā’, GeoNames 288789 (PPLX), CC-BY 4.0 — Ooredoo, 2022-08-02 : le communiqué ne nomme que Barka (« Data Centres in Barka, Salalah and Sohar ») ; règle Golfe (Franck 2026-12-28), verdict codeur 2026-12-31. Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    # Koweït (2026-12-29, miroir newsroom #71).
    "kw-zain-cdc-kuwait": "2026-12-29 — localisation à l'échelle de la ville (pas de coordonnées PeeringDB) : adresse PeeringDB = route (طريق الغزالي), pas un bâtiment ; ville déclarée Shuwaikh — verdict codeur 2026-12-29 ; point = GeoNames Ash Shuwaykh (geonameid 285713, PPLX, CC-BY 4.0) — règle des villes du Golfe (décision Franck 2026-12-28). Levée = adresse ou bâtiment sourcé, par le gate POSITION",
    # Oman (2026-12-29, miroir newsroom #68).
    "om-equinix-mc1-muscat": "2026-12-30 — localisation à l'échelle du district : point de la carte de l'opérateur (page MC1 d'equinix.com, data-ibx=\"MC1\", 23.726735163631346, 57.793827007328304), aucun bâtiment désigné ; aucun bâtiment OSM à 300 m — verdict codeur 2026-12-29. Levée = bâtiment établi sous le point (imagerie ou pièce), par le gate POSITION",
    "ae-equinix-dx3-dubai": "2026-12-28 — Equinix DX3 : adresse « IMPZ » sans bâtiment, coordonnée à 4 décimales, à 44 m de DX1 (Building F90) — bâtiment propre non établi ; pages Equinix en 403",
    "ae-khazna-data-center-ibn-battuta-dxb-3": "2026-12-28 — Khazna Ibn Battuta : DXB3 et DXB8 = deux fac PeeringDB distinctes sur la même coordonnée de campus (géocodage de l'adresse du campus, bâtiment non individualisé) ; verdict codeur-site 2026-12-28 confirmed_campus_distinct_facilities (position_adjudication). Levée = empreinte bâtiment sourcée de chaque hall",
    "ae-khazna-data-center-ibn-battuta-dxb8": "2026-12-28 — Khazna Ibn Battuta : DXB3 et DXB8 = deux fac PeeringDB distinctes sur la même coordonnée de campus (géocodage de l'adresse du campus, bâtiment non individualisé) ; verdict codeur-site 2026-12-28 confirmed_campus_distinct_facilities (position_adjudication). Levée = empreinte bâtiment sourcée de chaque hall",
}

# DÉROGATIONS « LOCALITÉ » — le sous-ensemble de GEO_WAIVERS où la coordonnée EST, et reste, le point
# de la localité (commune, comté, district), DÉCLARÉ comme tel sur la fiche par
# `identity.coordinates_precision` (décision Franck 2026-12-10 : « on garde les fiches […] on dit juste
# que la localisation à l'échelle de la commune »). Cette liste et le champ des fiches DOIVENT coïncider :
# c'est `precision_gate` qui le vérifie, dans les deux sens. Raison (Franck, même jour) : le mode de
# rendu de la photo satellite (brute, sans annotation) est DÉRIVÉ de ce champ ; le jour où une fiche est
# recalée, elle doit perdre le champ ET sortir d'ici — un recalage à moitié fait serait une photo brute
# oubliée, ou une photo annotée autour d'un centre-ville.
GEO_WAIVERS_LOCALITE = frozenset({
    "us-ardmore",
    "us-coachella-valley-technology-campus",
    "us-frankfort",
    "us-harper-road-technology-park",
    "us-lordstown-ai-data-center",
    "us-marietta-campus-data-center",
    "us-mooringsport-caddo-parish",
    "us-muskie-data-campus",
    "us-nesquehoning-borough",
    "us-new-orleans-eans-2",
    "us-on3",
    "us-osawatomie",
    "us-pekin",
    "us-project-liberty",
    "us-project-lightning",
    "us-project-loon",
    "us-project-ruby",
    "us-warrenton",
    "ae-khazna-data-center-al-ain",
    "ae-khazna-data-center-dubai-design-district",
    "ae-khazna-data-center-khalifa-city-auh3",
    "sa-center3-dmm1-dammam",
    "sa-center3-dmm2-dammam",
    "sa-center3-elq1-buraydah",
    "sa-center3-jed1-jeddah",
    "sa-center3-jed2-jeddah",
    "sa-center3-jed3-jeddah",
    "sa-center3-kbr1-al-khobar",
    "sa-center3-med1-madinah",
    "sa-center3-mkk1-makkah",
    "sa-center3-ruh1-riyadh",
    "sa-center3-ruh2-riyadh",
    "sa-center3-ruh3-riyadh",
    "sa-center3-ruh4-riyadh",
    "sa-center3-ruh5-riyadh",
    "sa-center3-ruh6-riyadh",
    "sa-digital-technology-co-ltd",
    "sa-nournet-dammam-data-centre-dam-dc-3",
    "sa-quantum-switch-dmm-a",
    "bh-global-zone-askar",
    "qa-meeza-data-center-mv2",
    "qa-meeza-data-center-mv3",
    "om-equinix-mc1-muscat",
    "kw-zain-cdc-kuwait",
    "ae-khazna-auh4-mafraq",
    "ae-khazna-qaj1-ajman",
    "ae-smarthub-dubai-jebel-ali",
    "ae-smarthub-kalba",
    "om-ooredoo-oman-baushar-data-centre",
    "om-ooredoo-oman-salalah-data-centre",
    "om-ooredoo-oman-sohar-data-centre",
    "om-salalah-al-khadra-digital",
    "sa-hexagon-data-center-riyadh",
    "sa-kaust-scientific-computing-center-building-1",
    "sa-saudi-aramco-dammam-7-computing-center",
    "om-ooredoo-oman-barka-data-centre",
    "iq-al-maraj-al-alamiya-co",
    "iq-t964-data-center-baghdad",
    "iq-baghdad-digital-hub",
    "iq-national-statistical-data-center-baghdad",
    "iq-linkdata-data-center-erbil",
})

# DÉROGATIONS « ADRESSE » — coordonnée = géocodage d'ADRESSE qui ne se résout qu'à une interpolation
# (~150-230 m), bâtiment non individualisé ; déclarée `coordinates_precision: "address"`. Franck
# 2026-12-10 : photo satellite brute pour ces 3 aussi, indicateurs servis tels quels. Même contrat
# que LOCALITE : la liste et le champ coïncident, `precision_gate` le vérifie.
GEO_WAIVERS_ADRESSE = frozenset({
    "us-jp-morgan-chase-bear-christiana-road",
    "us-nissan-n-america-nissan-data-center",
    "us-sfn-ia-emery",
    "fr-evp-novation-villargondran",
    "ae-equinix-dx3-dubai",
    "ae-khazna-data-center-ibn-battuta-dxb-3",
    "ae-khazna-data-center-ibn-battuta-dxb8",
})
# Valeurs de précision admises pour chaque liste (« address » = 4ᵉ et dernière valeur, accord codeur-site).
_PRECISION_LOCALITE = frozenset({"commune", "county", "district"})
_PRECISION_ADRESSE = frozenset({"address"})


SEUIL_POSITION_M = 1.0   # sous le mètre, deux fiches désignent le même point, pas deux points


def _metres(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Distance plane locale — à l'échelle du mètre, la projection ne coûte rien."""
    dy = (lat1 - lat2) * 111_320.0
    dx = (lon1 - lon2) * 111_320.0 * math.cos(math.radians((lat1 + lat2) / 2))
    return math.hypot(dx, dy)


# LA PROSE EST UNE VALEUR SERVIE, DONC ELLE SE GATE. Né d'un défaut que j'ai laissé passer :
# la démotion L3 du 2026-10-04 a corrigé 333 NOTES et laissé la PROSE affirmer l'absence qu'on
# venait de retirer — 97 fiches servies (ES 41, IT 53, FI 3) ont annoncé pendant deux jours
# « aucun site à risque industriel dans un rayon de 5 km » alors que leur indicateur disait
# « non mesuré ». Un contrôle au moment de la RÉDACTION n'aurait rien vu : ces textes étaient
# justes le jour où ils ont été écrits, et sont devenus faux quand la VALEUR a changé sous eux.
# Le contrôle doit donc porter sur ce qui est SERVI, à chaque build.
#
# Portée volontairement étroite : on ne vérifie pas que la prose dit tout, on vérifie qu'elle
# n'AFFIRME pas une absence que la valeur contredit. Une prose muette est incomplète, pas fausse.
# La table se lit comme la méthodo : par indicateur, les valeurs qui autorisent l'affirmation.
# Les langues que porte la synthèse, lues au SCHÉMA — pas recopiées. Le schéma est ce qui
# décide ce qu'une fiche peut contenir ; une seconde liste ici finirait par ne plus dire la
# même chose, et c'est le gate qui se tairait [[liste-a-deux-endroits-ment]].
def _langues_de_la_synthese() -> tuple[str, ...]:
    schema = load_json(DATA_DIR / "schema" / "datacenter.schema.json")
    bloc = schema["properties"]["synthesis"]["properties"]["site"]["properties"]
    return tuple(k for k in bloc if k != "lead")


LANGUES_SYNTHESE = _langues_de_la_synthese()

ABSENCE_AFFIRMEE = {
    "L3": (
        re.compile(r"(aucun (?:site|établissement)[^.;]{0,60}(?:risque|seveso)"
                   r"|no (?:site|establishment)[^.;]{0,60}(?:risk|seveso)"
                   r"|aucun seveso)", re.I),
        {"none_within_5km"},
    ),
}


def prose_gate(paths: list[Path]) -> list[str]:
    """GATE PROSE — une synthèse ne peut pas affirmer une absence que la valeur servie contredit.

    Déterministe, zéro réseau : ne lit que le corpus. Rend un problème par fiche fautive, en
    nommant l'indicateur et sa valeur, pour que la fiche aille à la régénération de prose et pas
    à une retouche manuelle (la prose se DÉRIVE de l'artefact noté, elle ne s'édite pas à la main).
    """
    problems = []
    for p in paths:
        try:
            d = load_json(p)
        except Exception:  # noqa: BLE001 — l'illisibilité est signalée ailleurs
            continue
        syn = d.get("synthesis")
        if not syn:
            continue
        # 🔴 LE GATE DOIT LIRE TOUTES LES LANGUES DE LA SYNTHÈSE, pas les deux premières.
        # Il cherche une AFFIRMATION D'ABSENCE (« aucun site Seveso à proximité ») que la
        # donnée ne soutient pas. Figé à ("fr", "en"), il laisserait passer la même
        # affirmation fausse en néerlandais : la phrase traduite dit la même chose, et le
        # gate ne la lirait pas. On lit les langues DÉCLARÉES, pas une paire en dur.
        texte = " ".join(
            v.get(lang, "") or ""
            for v in syn.values()
            if isinstance(v, dict)
            for lang in LANGUES_SYNTHESE
        )
        entrees = {i["id"]: i for i in d.get("indicators", [])}
        for iid, (motif, valeurs_ok) in ABSENCE_AFFIRMEE.items():
            e = entrees.get(iid)
            if e is None or not (m := motif.search(texte)):
                continue
            servie = e.get("value") if e.get("status") not in ("missing", "not_collected") else e["status"]
            if servie in valeurs_ok:
                continue
            problems.append(
                f"GATE PROSE: {p.name}: la synthèse affirme « {m.group(0).strip()} » alors que "
                f"{iid} vaut « {servie} » — régénérer la synthèse (la prose se dérive de l'artefact noté)"
            )
    return problems


# ── GATE OPÉRATEUR ──────────────────────────────────────────────────────────────────────────
# Une absence d'exploitant s'écrit `null`. Écrite en prose, elle se fait passer pour un nom.
#
# NÉ D'UNE FUITE SERVIE (2026-10-17). La lane US écrivait « opérateur non identifié », la lane
# EU « unknown », une troisième « UNKNOWN — to fill ». Côté site, quatre endroits répondaient à
# « l'opérateur est-il identifié ? » avec quatre listes de graphies différentes : aucune ne les
# connaissait toutes. Servi en production sur 329 sites de la carte et 162 fiches — dont le
# balisage schema.org, qui AFFIRMAIT à une machine que l'exploitant du site est une société
# nommée « opérateur non identifié ». 871 fiches ont été migrées vers `null`.
#
# POURQUOI UN GATE ET PAS UNE CONSIGNE. Le filtre d'affichage ne peut pas connaître la
# prochaine graphie, et il échoue en silence : il n'affiche pas une erreur, il affiche un nom.
# Le gate déplace l'échec là où quelqu'un le voit — le build casse, nommément.
#
# SON MANDAT EST LE CORPUS SERVI, et rien d'autre. Le coffre d'étude `validation/` garde ses
# placeholders : c'est une cohorte pré-enregistrée scellée, qui n'est jamais publiée et qu'on
# ne réécrit pas après coup. Elle sort du mandat par CONSTRUCTION (le gate ne lit que les
# chemins servis), pas par une exception ajoutée à la main — une exception se perd.
#
# ⚠️ DEUX FORMES DE COMPARAISON, ET C'EST DÉLIBÉRÉ. Les jetons courts sont comparés en ÉGALITÉ
# sur forme normalisée ; les seules recherches par inclusion sont des locutions assez longues
# pour ne rien attraper d'autre. Une inclusion naïve mentirait : en cherchant « n/a » dans la
# chaîne, « Amazon/AWS » devient une absence — le faux positif a été rencontré en écrivant ce
# gate, sur cinq fiches réelles.
_ABSENCE_EXACTE = {
    "", "unknown", "none", "null", "nil", "n/a", "na", "nc", "inconnu", "indetermine",
    "non identifie", "non renseigne", "a renseigner", "to fill", "tbd",
}
_ABSENCE_LOCUTION = (
    "non identifie", "not identified", "to fill", "a renseigner",
    "etat inconnu", "operateur inconnu", "unknown operator",
)


def _forme_normalisee(valeur: str) -> str:
    """Casse, accents et espaces multiples ne doivent pas rouvrir la porte : « Opérateur Non
    Identifié » doit mourir comme « operateur non identifie », sans qu'on écrive les deux."""
    sans_accent = unicodedata.normalize("NFD", valeur.strip().lower())
    sans_accent = "".join(c for c in sans_accent if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", sans_accent)


def precision_gate(paths: list[Path]) -> list[str]:
    """GATE PRÉCISION — `identity.coordinates_precision` ⇔ dérogation DÉCLARÉE, dans les deux sens.

    Deux listes, chacune avec ses valeurs : GEO_WAIVERS_LOCALITE (commune|county|district) et
    GEO_WAIVERS_ADRESSE (address). Le mode de rendu de la photo satellite (brute, sans annotation)
    est DÉRIVÉ du champ (Franck 2026-12-10) ; ce gate garantit que champ et dérogation bougent ensemble.

    Rouge si : une précision est déclarée hors des deux listes (fiche recalée qui a gardé sa mention :
    photo brute pour rien) ; une fiche d'une liste n'a pas de précision (recalée sans retirer sa
    dérogation, ou point grossier qui ne l'avoue pas : photo annotée autour d'un faux point) ; la
    valeur ne correspond pas à la liste ; une liste déborde de GEO_WAIVERS."""
    attendu = {**{f: _PRECISION_LOCALITE for f in GEO_WAIVERS_LOCALITE},
               **{f: _PRECISION_ADRESSE for f in GEO_WAIVERS_ADRESSE}}
    problems = []
    for p in paths:
        try:
            d = load_json(p)
        except Exception:  # noqa: BLE001 — l'illisibilité est signalée ailleurs
            continue
        fid = d.get("id") or p.stem
        prec = (d.get("identity") or {}).get("coordinates_precision")
        if fid in attendu:
            if prec is None:
                problems.append(f"GATE PRÉCISION: {fid!r} a une dérogation déclarée (GEO_WAIVERS_LOCALITE/"
                                f"ADRESSE) mais pas de identity.coordinates_precision — recalée ? retirer la "
                                f"dérogation ; sinon déclarer la précision")
            elif prec not in attendu[fid]:
                problems.append(f"GATE PRÉCISION: {fid!r} déclare coordinates_precision={prec!r}, attendu "
                                f"{sorted(attendu[fid])} pour sa liste de dérogation")
        elif prec is not None:
            problems.append(f"GATE PRÉCISION: {fid!r} déclare coordinates_precision={prec!r} sans dérogation "
                            f"déclarée (GEO_WAIVERS_LOCALITE/ADRESSE) — l'inscrire, ou retirer le champ si la "
                            f"fiche a été recalée sur son bâtiment")
    for fid in sorted((GEO_WAIVERS_LOCALITE | GEO_WAIVERS_ADRESSE) - set(GEO_WAIVERS)):
        problems.append(f"GATE PRÉCISION: {fid!r} est dans une liste de précision mais pas dans GEO_WAIVERS")
    for fid in sorted(GEO_WAIVERS_LOCALITE & GEO_WAIVERS_ADRESSE):
        problems.append(f"GATE PRÉCISION: {fid!r} est à la fois dans LOCALITE et ADRESSE")
    return problems


def operator_gate(paths: list[Path]) -> list[str]:
    """GATE OPÉRATEUR — un opérateur servi NOMME un exploitant, ou vaut `null`."""
    problems = []
    for p in paths:
        try:
            d = load_json(p)
        except Exception:  # noqa: BLE001 — l'illisibilité est signalée ailleurs
            continue
        valeur = d.get("identity", {}).get("operator")
        if valeur is None:
            continue  # l'absence déclarée : exactement ce que le gate demande
        forme = _forme_normalisee(str(valeur))
        if forme in _ABSENCE_EXACTE or any(loc in forme for loc in _ABSENCE_LOCUTION):
            problems.append(
                f"GATE OPÉRATEUR: {p.name}: operator vaut « {valeur} » — une absence d'exploitant "
                f"s'écrit `null`, pas en prose. Écrite ainsi elle s'affiche comme un nom de "
                f"société, groupe des fiches sous « même opérateur » et part dans le balisage "
                f"structuré de la page."
            )
    return problems


# Hôtes qui ne sont JAMAIS l'autorité : nos propres domaines (une copie archivée servie par nous
# est exactement ce que la règle « on ouvre la vérité, on vend le temps » garde privé) et les
# hôtes de copie. Comparaison par suffixe de nom d'hôte : « pub-x.r2.dev » tombe sous « r2.dev ».
_HOTES_NON_OFFICIELS = (
    "scoremydatacenter.org", "r2.dev", "r2.cloudflarestorage.com", "workers.dev", "pages.dev",
    "archive.org", "archive.ph", "archive.today", "archive.is", "archive.li",
    "drive.google.com", "docs.google.com", "dropbox.com", "dropboxusercontent.com",
    "github.com", "githubusercontent.com", "scribd.com", "documentcloud.org",
)


# Agrégateurs : ils servent au REPÉRAGE (trouver un n° de dossier), jamais de source servie
# (spec du dictionnaire §2, Franck 2026-11-21). Vaut pour les deux catégories de documents.
_HOTES_AGREGATEURS = (
    "baxtel.com", "datacentermap.com", "datacenters.com", "cloudscene.com", "peeringdb.com",
    "google.com", "goo.gl", "bing.com",
)


def _hote_dans(hote: str, hotes) -> bool:
    return any(hote == h or hote.endswith("." + h) for h in hotes)


# Autorités publiques (Franck 2026-12-18 : « les doc officiels .gouv .gov public entrent sans
# friction »). Un suffixe dont l'enregistrement est RÉSERVÉ à l'administration ouvre d'office les
# documents officiels de son pays, sans entrée du dictionnaire hôte par hôte. Par pays : un .gov
# américain ne s'ouvre pas sur une fiche française. `*` = supranational. Un pays dont les
# administrations n'ont pas de suffixe réservé (DE, NL, ES…) passe toujours par le dictionnaire.
# Les acteurs du projet et les tiers gardent leur GO : seuls les champs officiels en profitent,
# et le `match` (rattachement au site) reste exigé.
_SUFFIXES_AUTORITES = {
    "US": ("gov",),
    "FR": ("gouv.fr",),
    "GB": ("gov.uk",),
    "IE": ("gov.ie",),
    "AU": ("gov.au",),
    "NZ": ("govt.nz",),
    "CA": ("gc.ca", "canada.ca", "gouv.qc.ca", "gov.bc.ca"),
    "SG": ("gov.sg",),
    "CH": ("admin.ch",),
    "*": ("europa.eu",),
}


# Aux États-Unis, les administrations locales ont aussi l'espace de localité .us, plus ancien
# que .gov (Franck 2026-12-18 : « possible aussi aux USA ») : state.az.us, co.cochise.az.us,
# ci.tucson.az.us, et le fédéral fed.us. Les préfixes de ce motif désignent l'administration.
_US_LOCALITE = re.compile(r"(?:^|\.)(?:(?:state|co|ci|city|town|cty|county)\.(?:[a-z0-9-]+\.)?[a-z]{2}|fed)\.us$")


def _hote_autorite_publique(hote: str, pays: str) -> bool:
    if pays == "US" and _US_LOCALITE.search(hote):
        return True
    return _hote_dans(hote, _SUFFIXES_AUTORITES.get(pays, ()) + _SUFFIXES_AUTORITES["*"])


def _url_ouverte(url: str, ouverts) -> bool:
    """Un hôte déclaré SEUL ouvre tout l'hôte ; déclaré AVEC un chemin (« data.over-blog-kiwi.com/
    1/39/22/77/ »), il n'ouvre que ce préfixe. Un CDN partagé par mille blogs (Overblog, FNE 77,
    revue croisée 2026-11-30) ne s'ouvre jamais en entier pour un seul auteur."""
    from urllib.parse import urlparse
    u = urlparse(url)
    hote = (u.hostname or "").lower()
    entier = {h for h in ouverts if "/" not in h}
    if _hote_dans(hote, entier):
        return True
    chemin = hote + (u.path or "/")
    return any(chemin.startswith(h.lower()) for h in ouverts if "/" in h)


def official_documents_gate(paths: list[Path], today: date | None = None) -> list[str]:
    """GATE DOCUMENTS OFFICIELS — un lien servi pointe vers l'AUTORITÉ, et il est daté.

    Le schéma tient la forme (type, date ISO, `supports`). Ce gate tient ce qu'un schéma ne
    voit pas : l'hôte (une copie sur notre R2 ou une archive web n'est pas le document de
    l'autorité, et la servir livrerait l'annexe qu'on garde privée), une date qui existe au
    calendrier et n'est pas dans le futur, et un document consulté APRÈS sa date."""
    from urllib.parse import urlparse

    today = today or date.today()
    problems = []
    for p in paths:
        try:
            ident = load_json(p).get("identity") or {}
        except Exception:  # noqa: BLE001 — l'illisibilité est signalée ailleurs
            continue
        vus = set()
        # Les « Documents des acteurs du projet » (2026-11-21) suivent la même règle : le lien
        # vers l'auteur et sa date, jamais une copie ni un agrégateur. Leur date peut être
        # `null` (une page projet n'en porte pas toujours) : déclarée, jamais devinée.
        # « Même adresse, autre activité » (Franck 2026-11-24) : des actes officiels, mêmes
        # règles d'hôte et de calendrier — seule leur portée diffère (jamais une preuve du DC).
        # « Contributions et recours de tiers » (Franck 2026-11-30) : mêmes règles d'hôte et de
        # calendrier. Non publié par son auteur, le document n'a pas de lien : il est alors
        # ATTESTÉ par un acte officiel de la même fiche (`attested_by`), jamais par une copie.
        officiels_fiche = {str(d.get("url")) for d in ident.get("official_documents") or []
                           if isinstance(d, dict)}
        for champ in ("official_documents", "same_address_documents", "project_party_documents",
                      "third_party_documents"):
          for i, doc in enumerate(ident.get(champ) or []):
            if not isinstance(doc, dict):
                continue  # le schéma le signale
            ou = f"GATE DOCUMENTS OFFICIELS: {p.name}: {champ}[{i}]"
            if champ == "third_party_documents" and doc.get("url") is None:
                if str(doc.get("attested_by") or "") not in officiels_fiche:
                    problems.append(
                        f"{ou}: non publié par son auteur, mais `attested_by` ne désigne aucun document "
                        f"officiel de cette fiche ({doc.get('attested_by')!r}) — l'existence d'un recours "
                        f"ou d'une contribution se prouve par l'acte qui l'enregistre")
                url = str(doc.get("attested_by") or "")
            else:
                url = str(doc.get("url") or "")
            hote = (urlparse(url).hostname or "").lower()
            if not hote:
                problems.append(f"{ou}: url sans hôte ({url!r})")
            elif _hote_dans(hote, _HOTES_NON_OFFICIELS):
                problems.append(
                    f"{ou}: {hote} n'est pas l'auteur — le lien servi pointe vers le site qui a "
                    f"publié le document, jamais vers une copie (la copie reste en annexe privée)"
                )
            elif _hote_dans(hote, _HOTES_AGREGATEURS):
                problems.append(f"{ou}: {hote} est un agrégateur — repérage seulement, jamais servi")
            if doc.get("url") is not None or champ != "third_party_documents":
                if url in vus:
                    problems.append(f"{ou}: même url deux fois sur la fiche ({url})")
                vus.add(url)
            # Lien mort sans remplaçant (2026-11-21) : l'acte reste servi SANS lien, avec
            # « lien indisponible depuis ». La date est celle où on l'a trouvé mort : jamais
            # avant la dernière ouverture réussie, jamais dans le futur.
            if doc.get("link_unavailable_since") is not None:
                try:
                    mort = date.fromisoformat(str(doc["link_unavailable_since"]))
                    if mort > today or mort < date.fromisoformat(str(doc.get("accessed"))):
                        problems.append(f"{ou}: link_unavailable_since {mort} hors de [accessed, aujourd'hui]")
                except ValueError:
                    problems.append(f"{ou}: link_unavailable_since n'existe pas au calendrier")
            if champ == "project_party_documents" and doc.get("date") is None:
                continue
            try:
                d = date.fromisoformat(str(doc.get("date")))
                vu = date.fromisoformat(str(doc.get("accessed")))
            except ValueError:
                problems.append(f"{ou}: date ou accessed n'existe pas au calendrier "
                                f"({doc.get('date')!r}, {doc.get('accessed')!r})")
                continue
            if d > today or vu > today:
                problems.append(f"{ou}: date dans le futur ({d}, consulté {vu})")
            if vu < d:
                problems.append(f"{ou}: consulté le {vu}, avant la date du document ({d})")
    return problems


# Documents servis AVANT le dictionnaire (vague du 2026-11-20) : inventoriés dans
# `analysis/sources/dictionnaire/_heritage.json` (newsroom). Une dette datée qui doit
# décroître (chaque entrée validée par Franck les couvre), jamais une permission : la liste
# ne peut pas grandir, et elle ne peut rien couvrir d'autre que ce qu'elle nomme.
HERITAGE_DICTIONNAIRE_MAX = 203
# Rattachement d'un acte au site (Franck 2026-11-24) : une PREUVE de lieu (`match.proof` :
# même adresse, ou périmètre officiel cité), jamais une distance. Les actes officiels servis
# avant cette date n'en portent pas : ils sont nommés dans
# `analysis/sources/dictionnaire/_heritage_rattachement.json` (newsroom), liste qui ne peut
# pas grandir. Tout acte versé depuis porte son `match`.
HERITAGE_RATTACHEMENT_MAX = 672
_STATUTS_OUVERTS = {"validee", "active"}


def _validation_croisee(v) -> bool:
    """Décision Franck 2026-11-23 : il délègue le jugement des sources à codeur-site, qui
    valide après la revue croisée d'un SECOND agent (pas celui qui propose). Une validation
    sans revue, ou avec une revue `reserve`/`refus`, n'ouvre rien."""
    if not isinstance(v, dict) or v.get("par") != "codeur-site" or not v.get("date"):
        return False
    r = v.get("revue_croisee") or {}
    return bool(r.get("agent")) and bool(r.get("date")) and r.get("verdict") == "ok"


def charger_dictionnaire(dico_dir: Path, catalogue: Path) -> dict:
    """Le dictionnaire des sources de documents, réduit à ce que le gate décide.

    Rend {"officiel": {pays: {hôtes}}, "acteurs": {pays: {rôle: {hôtes}}}, "heritage": {(fiche, url)},
    "problemes": [...]}. Seules les entrées `validee`/`active` (GO Franck, ou validation
    codeur-site après revue croisée) ouvrent un hôte. Le pays `*` (supra.json : Commission,
    BEI, BERD, Banque mondiale, ONU…) ouvre ses hôtes à toutes les fiches :
    une `candidate` ou un `temoin_ok` ne sert rien. Les hôtes d'une source = l'hôte de son
    `access.url` au catalogue + ses `hotes_documents` — une source n'est décrite qu'une fois."""
    from urllib.parse import urlparse

    out = {"officiel": {}, "acteurs": {}, "tiers": {}, "heritage": set(), "heritage_rattachement": set(),
           "problemes": []}
    try:
        cat = {s["source_id"]: s for s in load_json(catalogue)["sources"]}
    except Exception as exc:  # noqa: BLE001
        out["problemes"].append(f"GATE DICTIONNAIRE: catalogue illisible {catalogue} ({exc})")
        return out
    for f in sorted(dico_dir.glob("*.json")):
        if f.name.startswith("_"):
            continue
        try:
            entrees = load_json(f)["entrees"]
        except Exception as exc:  # noqa: BLE001
            out["problemes"].append(f"GATE DICTIONNAIRE: {f.name} illisible ({exc})")
            continue
        for e in entrees:
            eid = e.get("entry_id", "?")
            for s in e.get("sources") or []:
                if s.get("source_id") not in cat:
                    out["problemes"].append(
                        f"GATE DICTIONNAIRE: {f.name}: {eid}: source_id {s.get('source_id')!r} absent "
                        f"du catalogue — une source se décrit une fois, au catalogue")
            if e.get("statut") not in _STATUTS_OUVERTS:
                continue
            if not (e.get("temoin") or {}).get("fiche_id"):
                out["problemes"].append(
                    f"GATE DICTIONNAIRE: {f.name}: {eid} est {e.get('statut')} sans témoin")
                continue
            if not (e.get("go_franck") or _validation_croisee(e.get("validation"))):
                out["problemes"].append(
                    f"GATE DICTIONNAIRE: {f.name}: {eid} est {e.get('statut')} sans validation — "
                    f"go_franck, ou validation codeur-site après une revue croisée `ok` d'un 2e agent")
                continue
            pays = str(e.get("pays", "")).upper()
            # Un document d'acteur ouvre son RÔLE et les HÔTES de ses sources — jamais le rôle
            # seul : validée sans hôte, l'entrée « operator » ouvrait n'importe quel domaine de
            # tout le pays (relecteur indépendant, dossier Fouju, 2026-11-30).
            if e.get("categorie") in ("acteurs_du_projet", "tiers"):
                cle = "acteurs" if e.get("categorie") == "acteurs_du_projet" else "tiers"
                hotes = out[cle].setdefault(pays, {}).setdefault(e.get("role"), set())
            else:
                hotes = out["officiel"].setdefault(pays, set())
            for s in e.get("sources") or []:
                src = cat.get(s.get("source_id")) or {}
                h = (urlparse(str((src.get("access") or {}).get("url") or "")).hostname or "").lower()
                hotes |= {h} if h else set()
                hotes |= {str(x).lower() for x in s.get("hotes_documents") or []}
    her = dico_dir / "_heritage.json"
    if her.is_file():
        try:
            out["heritage"] = {(r["fiche_id"], r["url"]) for r in load_json(her)["documents"]}
        except Exception as exc:  # noqa: BLE001
            out["problemes"].append(f"GATE DICTIONNAIRE: _heritage.json illisible ({exc})")
    her = dico_dir / "_heritage_rattachement.json"
    if her.is_file():
        try:
            out["heritage_rattachement"] = {(r["fiche_id"], r["url"]) for r in load_json(her)["documents"]}
        except Exception as exc:  # noqa: BLE001
            out["problemes"].append(f"GATE DICTIONNAIRE: _heritage_rattachement.json illisible ({exc})")
    else:
        out["problemes"].append(
            "GATE DICTIONNAIRE: _heritage_rattachement.json absent — sans lui, aucun acte servi "
            "avant le 2026-11-24 n'est couvert")
    if len(out["heritage_rattachement"]) > HERITAGE_RATTACHEMENT_MAX:
        out["problemes"].append(
            f"GATE DICTIONNAIRE: l'héritage de rattachement compte {len(out['heritage_rattachement'])} "
            f"actes pour un plafond de {HERITAGE_RATTACHEMENT_MAX} — il ne peut que décroître ; un acte "
            f"nouveau porte son `match`")
    if len(out["heritage"]) > HERITAGE_DICTIONNAIRE_MAX:
        out["problemes"].append(
            f"GATE DICTIONNAIRE: l'héritage compte {len(out['heritage'])} documents pour un plafond "
            f"de {HERITAGE_DICTIONNAIRE_MAX} — il ne peut que décroître ; un document nouveau passe "
            f"par une entrée validée du dictionnaire")
    return out


def documents_dictionary_gate(paths: list[Path], dico_dir: Path, catalogue: Path) -> list[str]:
    """GATE DICTIONNAIRE — un document servi vient d'une source CONNUE d'avance.

    Décision Franck 2026-11-21 : pas de moisson freestyle. Les documents d'un site se cherchent
    là où le dictionnaire du pays dit de chercher (analysis/sources/dictionnaire/<cc>.json,
    newsroom, spec SPEC-DICTIONNAIRE-DOCUMENTS.md). Un lien officiel dont l'hôte n'appartient à
    aucune entrée validée du pays de la fiche est refusé, sauf hôte d'autorité publique (suffixe
    réservé à l'administration du pays, Franck 2026-12-18) ; un document d'acteur l'est si le
    rôle de son auteur n'a pas d'entrée validée dans ce pays. Seule exception : l'héritage,
    nommé document par document. Déterministe, aucun réseau (le contrôle des liens est à part :
    scripts/controle_liens.py)."""
    from urllib.parse import urlparse

    if not dico_dir.is_dir():
        return [f"GATE DICTIONNAIRE: {dico_dir} introuvable — aucun document ne se verse sans dictionnaire"]
    dico = charger_dictionnaire(dico_dir, catalogue)
    problems = list(dico["problemes"])
    # `dc_named` (Franck 2026-11-24) : l'acte nomme l'exploitant et un data center dans la commune
    # de la fiche. Il ne rattache que si l'exploitant n'a qu'UNE fiche dans cette commune ; la clé
    # est volontairement grossière (premier mot de l'exploitant) : « Equinix » et « Equinix
    # France » comptent pour un, et un doute renvoie à l'adjudication plutôt qu'au versement.
    # Sans exploitant constaté, la clé prend le PORTEUR (`identity.developer`) — celui que la
    # fiche affiche déjà (« Porteur du projet ») et qui signe la demande de permis (ENKA
    # Beringen, BA-SH05-0000001762, 2026-11-24). Jamais les deux à la fois.
    def _cle_site(ident: dict) -> tuple[str, str]:
        dev = ident.get("developer")
        qui = ident.get("operator") or (dev.get("name") if isinstance(dev, dict) else None)
        op = (str(qui or "").casefold().split() or [""])[0].strip(",.;")
        return op, str(ident.get("municipality") or "").casefold().strip()
    idents = {}
    for p in paths:
        try:
            idents[p] = load_json(p).get("identity") or {}
        except Exception:  # noqa: BLE001
            continue
    par_site: dict[tuple[str, str], int] = {}
    for ident in idents.values():
        k = _cle_site(ident)
        par_site[k] = par_site.get(k, 0) + 1
    # `project_named` (Franck 2026-11-24) : le nom distinctif du projet (« D4 »), en mot entier,
    # doit désigner UNE seule fiche du corpus — celle-ci. Le tiret bas sépare les mots (102 noms
    # PeeringDB du type « EQUINIX_-_ZH5 », 2026-11-24). Un nom générique en désigne plusieurs
    # et tombe tout seul, sans liste noire à tenir.
    import re as _re
    noms = {p: str(ident.get("name") or "") for p, ident in idents.items()}

    def _fiches_nommees(projet: str) -> list:
        motif = _re.compile(rf"(?<![^\W_]){_re.escape(projet.strip())}(?![^\W_])", _re.I)
        return [p for p, nom in noms.items() if motif.search(nom)]
    for p, ident in idents.items():
        pays = str(ident.get("country") or "").upper()
        officiels = [("official_documents", i, d) for i, d in enumerate(ident.get("official_documents") or [])]
        officiels += [("same_address_documents", i, d)
                      for i, d in enumerate(ident.get("same_address_documents") or [])]
        for champ, i, doc in officiels:
            url = str(doc.get("url") or "")
            if not doc.get("match") and (p.stem, url) not in dico["heritage_rattachement"]:
                problems.append(
                    f"GATE DICTIONNAIRE: {p.name}: {champ}[{i}]: aucun `match` — un acte versé depuis "
                    f"le 2026-11-24 prouve son rattachement au site (même exploitant + même adresse, "
                    f"ou adresse/parcelle dans un périmètre officiel cité)")
            if (doc.get("match") or {}).get("proof") == "dc_named":
                k = _cle_site(ident)
                if not k[0] or not k[1] or par_site.get(k, 0) != 1:
                    problems.append(
                        f"GATE DICTIONNAIRE: {p.name}: {champ}[{i}]: preuve dc_named, mais l'exploitant "
                        f"{k[0]!r} a {par_site.get(k, 0)} fiche(s) à {k[1]!r} — à adjuger, jamais rattaché "
                        f"par défaut")
            if (doc.get("match") or {}).get("proof") == "project_named":
                projet = str((doc.get("match") or {}).get("project_name") or "")
                nommees = _fiches_nommees(projet) if projet.strip() else []
                if nommees != [p]:
                    problems.append(
                        f"GATE DICTIONNAIRE: {p.name}: {champ}[{i}]: preuve project_named, mais le nom "
                        f"{projet!r} désigne {len(nommees)} fiche(s) ({', '.join(sorted(q.stem for q in nommees)[:5])}) "
                        f"— il doit désigner cette fiche seule")
            hote = (urlparse(url).hostname or "").lower()
            ouverts = set(dico["officiel"].get(pays, ())) | set(dico["officiel"].get("*", ()))
            if (_hote_dans(hote, ouverts) or _hote_autorite_publique(hote, pays)
                    or (p.stem, url) in dico["heritage"]):
                continue
            problems.append(
                f"GATE DICTIONNAIRE: {p.name}: {champ}[{i}]: {hote or url!r} n'est la source "
                f"d'aucune entrée validée du dictionnaire {pays or '?'} ni supra — ajouter l'entrée "
                f"(témoin + revue croisée + validation) avant de verser")
        for i, doc in enumerate(ident.get("project_party_documents") or []):
            role = doc.get("role")
            par_role = [dico["acteurs"].get(k, {}) for k in (pays, "*")]
            if not any(role in r for r in par_role):
                problems.append(
                    f"GATE DICTIONNAIRE: {p.name}: project_party_documents[{i}]: aucune entrée validée "
                    f"« acteurs_du_projet » pour le rôle {role!r} en {pays or '?'}")
                continue
            hote = (urlparse(str(doc.get("url") or "")).hostname or "").lower()
            ouverts = set().union(*(r.get(role, set()) for r in par_role))
            if _url_ouverte(str(doc.get("url") or ""), ouverts) or (p.stem, str(doc.get("url") or "")) in dico["heritage"]:
                continue
            problems.append(
                f"GATE DICTIONNAIRE: {p.name}: project_party_documents[{i}]: {hote or doc.get('url')!r} "
                f"n'est la source d'aucune entrée validée « acteurs_du_projet » ({role}) en {pays or '?'} — "
                f"le rôle ne suffit pas, l'hôte de l'acteur doit être au catalogue")
        # Contributions et recours de tiers (Franck 2026-11-30) : même règle que les acteurs —
        # le rôle ET l'hôte de l'auteur ont une entrée validée (catégorie `tiers`). Sans lien,
        # c'est l'acte officiel qui l'atteste qui passe le gate (official_documents_gate).
        for i, doc in enumerate(ident.get("third_party_documents") or []):
            if doc.get("url") is None:
                continue
            role = doc.get("role")
            par_role = [dico["tiers"].get(k, {}) for k in (pays, "*")]
            hote = (urlparse(str(doc.get("url") or "")).hostname or "").lower()
            ouverts = set().union(*(r.get(role, set()) for r in par_role))
            if _url_ouverte(str(doc.get("url") or ""), ouverts) or (p.stem, str(doc.get("url") or "")) in dico["heritage"]:
                continue
            problems.append(
                f"GATE DICTIONNAIRE: {p.name}: third_party_documents[{i}]: {hote or doc.get('url')!r} "
                f"n'est la source d'aucune entrée validée « tiers » ({role}) en {pays or '?'} — un tiers "
                f"s'ouvre comme un acteur : témoin, revue croisée, validation")
    return problems


def position_gate(paths: list[Path]) -> list[str]:
    """GATE POSITION — deux fiches au même point doivent avoir été TRANCHÉES.

    Pourquoi un gate et pas une consigne de collecte : la coordonnée seule ne distingue pas
    un doublon d'un campus ni d'un immeuble partagé. Seule une source le fait — adresse
    postale, registre, relevé. Le gate n'exige donc pas l'absence de paires, il exige
    l'ADJUDICATION : `position_adjudication` dans la provenance de l'une des deux fiches.

    Il existe parce que le contrôle a d'abord été appliqué à un seul lot. J'ai retenu 13
    fiches britanniques sur ce critère, puis mesuré le corpus entier : 78 paires à un mètre
    ou moins étaient DÉJÀ servies, sur neuf autres pays, dont des doublons manifestes. Le
    standard était bon, son périmètre était faux.

    Les paires d'alors sont inventoriées dans `position_waivers` — une dette datée qui doit
    décroître, pas une permission. Toute paire nouvelle est refusée.

    Le gate est DÉTERMINISTE : il ne lit que le corpus et les sidecars de provenance, aucun
    réseau. Mesure dehors, décision dedans, comme le gate géo.
    """
    from .position_waivers import POSITION_WAIVERS

    pts: list[tuple[str, float, float]] = []
    tranchees: set[str] = set()
    for p in paths:
        try:
            d = load_json(p)
        except Exception:  # noqa: BLE001 — l'illisibilité est déjà signalée ailleurs
            continue
        c = ((d.get("identity") or {}).get("coordinates")) or {}
        if not isinstance(c.get("lat"), (int, float)) or not isinstance(c.get("lon"), (int, float)):
            continue
        pts.append((p.stem, float(c["lat"]), float(c["lon"])))
        prov = p.with_name(p.stem + ".provenance.json")
        if prov.is_file():
            try:
                if "position_adjudication" in load_json(prov):
                    tranchees.add(p.stem)
            except Exception:  # noqa: BLE001
                pass

    # Balayage par latitude croissante : deux points à moins d'un mètre le sont d'abord en
    # latitude, donc la fenêtre se referme tout de suite. Le corpus entier en une passe.
    pts.sort(key=lambda t: t[1])
    out: list[str] = []
    vues: set[tuple[str, str]] = set()
    for i, a in enumerate(pts):
        for b in pts[i + 1:]:
            if (b[1] - a[1]) * 111_320.0 > SEUIL_POSITION_M:
                break
            if _metres(a[1], a[2], b[1], b[2]) > SEUIL_POSITION_M:
                continue
            paire = tuple(sorted((a[0], b[0])))          # type: ignore[assignment]
            if paire in vues:
                continue
            vues.add(paire)
            if paire[0] in tranchees or paire[1] in tranchees:
                continue                                  # tranchée : elle passe au mérite
            if paire in POSITION_WAIVERS:
                continue                                  # dette inventoriée, datée, à résorber
            out.append(
                f"GATE POSITION: {paire[0]!r} et {paire[1]!r} occupent le même point "
                f"(≤ {SEUIL_POSITION_M:.0f} m) sans adjudication — trancher (doublon, campus "
                f"ou immeuble partagé) et écrire `position_adjudication` en provenance"
            )
    reste = len(POSITION_WAIVERS)
    if reste:
        print(f"GATE POSITION: {reste} paire(s) co-localisées héritées restent à trancher "
              f"(engine/position_waivers.py) — cette dette doit décroître", file=sys.stderr)
    return out


def geo_gate(data_dir: Path) -> list[str]:
    """GATE GÉO — une coordonnée fabriquée ne doit pas pouvoir entrer dans le corpus.

    Pourquoi ce gate est ICI et pas dans une consigne envoyée à un agent (Franck, 2026-09-29,
    « les gates sont dans le WORKFLOW, pas distribués au bon vouloir de x ou y ») : une règle
    qui vit dans un message se perd au prochain agent, au prochain contexte, au prochain mois.
    Celle-ci a coûté cher — 6 fiches publiques et notées sur des coordonnées de géocodeur,
    dont le plus gros projet de France.

    La MESURE est hors-ligne (elle interroge deux géocodeurs, donc du réseau, ce que le build
    déterministe ne fait pas) : c'est `pipelines.geo_audit.centroid_check`, qui écrit le
    sidecar. Le GATE, lui, est déterministe : il lit le sidecar et refuse. Mesure dehors,
    décision dedans.

    Deux refus : une fiche classée « géo fabriquée probable » sans dérogation explicite, et
    une fiche du corpus ABSENTE du sidecar — sinon il suffirait de ne pas lancer la mesure
    pour passer le gate.
    """
    # Le sidecar vit dans le newsroom PRIVÉ, que data_dir pointe dessus ou non.
    newsroom = Path(os.environ.get("NEWSROOM_CAL",
                                   Path(__file__).resolve().parents[2] / "smdc-newsroom" / "calibration"))
    # 🔴 LE CORPUS COMPTÉ DOIT ÊTRE CELUI QUE LE SIDECAR DÉCRIT — même défaut que le gate
    # statut, découvert ici le 2026-11-02 en resserrant la couverture : sidecar du newsroom,
    # corpus de `data_dir`, donc depuis le dépôt public ce gate comparait 3 293 fiches
    # mesurées à 2 fixtures. Un gate qui compare deux populations différentes ne mesure rien.
    racine_geo = next((r for r in (data_dir, newsroom)
                       if (r / "geo-audit" / "centroid-check.json").is_file()), None)
    sidecar = None if racine_geo is None else racine_geo / "geo-audit" / "centroid-check.json"
    if sidecar is None:
        # SANS newsroom monté, il n'y a pas de corpus réel à protéger : `data_dir` est alors
        # le jeu de fixtures du dépôt (2 fiches zz-), et exiger un sidecar y fait échouer la
        # CI et tout clone frais, sur une mesure qui demande du réseau et un corpus privé.
        # Le gate garde en revanche toutes ses dents dès que le newsroom EXISTE : un sidecar
        # manquant est alors un vrai manquement, et c'est le cas qu'on veut attraper — sinon
        # il suffirait de ne pas lancer la mesure pour passer.
        # Défaut introduit en câblant ce gate (2026-09-29) : vert en local, rouge en CI, et
        # il a bloqué la PR d'un coéquipier sur un sujet sans rapport.
        if not newsroom.is_dir():
            return []
        return ["GATE GÉO: sidecar centroid-check.json absent — lancer "
                "`python -m pipelines.geo_audit.centroid_check` avant d'onboarder"]
    report = load_json(sidecar)
    flagged = {e["id"] for e in report.get("fabriquees_probables", [])}
    out: list[str] = []
    for fid in sorted(flagged - set(GEO_WAIVERS)):
        out.append(f"GATE GÉO: {fid!r} a une coordonnée de géocodeur (centre de commune) — "
                   f"localiser le site réel, ou inscrire une dérogation motivée et datée")
    # NON ÉVALUÉES — près d'un centroïde, mais sans verdict bâtiment, donc INDÉCIDABLES.
    # Elles étaient comptées « faux positif », c'est-à-dire saines : une fiche jamais mesurée
    # ressemblait à une fiche mesurée et propre, et le détecteur paraissait d'autant plus net
    # qu'on lui ajoutait des fiches qu'il ne savait pas juger. Le troisième état est venu
    # d'agent-data-pipeline-FR ; ici on en tire la conséquence, qui est de REFUSER. Une fiche
    # qu'on ne sait pas juger ne part pas en ligne — c'est tout l'objet de ce gate.
    for fid in sorted({e["id"] for e in report.get("non_evalues", [])} - set(GEO_WAIVERS)):
        out.append(f"GATE GÉO: {fid!r} est près d'un centroïde de commune et n'a PAS de verdict "
                   f"bâtiment — indécidable, donc refusée : lancer l'audit bâtiment "
                   f"(`python -m pipelines.geo_audit.audit`) sur cette fiche")
    # Couverture : le sidecar ne liste que les cas remarquables, pas les fiches saines. On
    # vérifie donc que la MESURE a bien porté sur tout le corpus — sinon il suffirait de ne
    # pas relancer le détecteur après un onboarding pour passer le gate sans être vu.
    #
    # 🔴 CE CONTRÔLE ÉTAIT UN `>=` SUR UN COMPTE, ET IL A LAISSÉ PASSER CE QU'IL DEVAIT
    # ARRÊTER. Le 2026-10-30, 8 fiches irlandaises neuves sont parties en production avec un
    # sidecar daté du 2026-10-20 : il annonçait **3 283 fiches testées** pour un corpus de
    # **3 275**, donc `3283 >= 3275` passait — alors qu'aucune des 8 n'avait été mesurée. Les
    # 3 283 étaient d'autres fiches, dont certaines disparues depuis. Le re-run du 2026-11-02
    # a classé l'une d'elles « géo fabriquée probable » : elle était publique depuis deux
    # jours, notée C, sur cinq indicateurs calculés depuis ce point.
    #
    # UN COMPTE NE PROUVERA JAMAIS UNE COUVERTURE D'ENSEMBLE. Deux remèdes, du plus fort au
    # plus faible, et le gate prend le plus fort que le sidecar permet :
    #   1. `meta.ids_testees` — la LISTE des fiches mesurées. Comparaison d'ensembles, exacte.
    #      C'est le contrat demandé à la lane qui produit le détecteur.
    #   2. à défaut, ÉGALITÉ STRICTE du compte : un sidecar qui a mesuré PLUS que le corpus
    #      n'est pas rassurant, il est périmé par construction (des fiches ont disparu), et
    #      c'est précisément ce profil qui a laissé passer les 8.
    meta = report.get("meta") or {}
    covered = (meta.get("counts") or {}).get("testées")
    ids_testees = meta.get("ids_testees")
    # La racine qui porte les FICHES n'est pas toujours celle qui porte le sidecar : dans le
    # dépôt public, `data_dir` a les fixtures et le sidecar vit dans le newsroom. On compte
    # donc les fiches là où il y en a.
    racine_corpus = racine_geo if datacenter_paths(racine_geo) else data_dir
    corpus_ids = {p.stem for p in datacenter_paths(racine_corpus)}
    corpus = len(corpus_ids)
    if ids_testees is not None:
        jamais = sorted(corpus_ids - set(ids_testees))
        if jamais:
            out.append(
                f"GATE GÉO: {len(jamais)} fiche(s) du corpus n'ont JAMAIS été mesurées "
                f"({jamais[:5]}) — relancer `python -m pipelines.geo_audit.centroid_check` "
                f"avant de publier. Une fiche qu'on ne sait pas juger ne part pas en ligne."
            )
    elif covered is None:
        out.append("GATE GÉO: le sidecar ne dit pas combien de fiches ont été testées")
    elif covered != corpus:
        sens = "moins" if covered < corpus else "PLUS"
        out.append(
            f"GATE GÉO: détecteur de centroïde périmé — {covered} fiches testées pour "
            f"{corpus} au corpus (il en a mesuré {sens}). Relancer avant de publier, et "
            f"faire émettre `meta.ids_testees` au détecteur : un compte ne prouve pas une "
            f"couverture d'ensemble, et c'est ce `>=` qui a laissé partir 8 fiches jamais "
            f"mesurées le 2026-10-30."
        )
    # CE QUE CE GATE NE DIT PAS, dit à chaque passage. Vert ici ne signifie pas « coordonnées
    # certifiées » : il signifie « mesurées, et ne tombant pas dans le motif connu ». Deux
    # angles morts sont établis, et le silence sur eux serait le vrai danger — c'est en
    # croyant un gate plus large qu'il n'est qu'on publie une coordonnée fabriquée.
    #
    #   · il ne teste que le centroïde de COMMUNE : une coordonnée reprise d'une aire plus
    #     fine (district postal, quartier) passe dessous — la classe qui a fait retenir
    #     gb-virtus-london5-stockley-park ;
    #   · il compare à UN répertoire géographique : un point fabriqué depuis un AUTRE
    #     répertoire peut en être à plus de 150 m et n'être jamais signalé. Quatre fiches
    #     suisses décrites comme des centroïdes de commune par agent-data-pipeline-EU
    #     n'apparaissent dans aucune des deux listes du sidecar.
    #
    # Et la provenance ne comble pas le trou : au 2026-09-28, 1285 coordonnées sur 1430 sont
    # `source: unrecorded`. On ne peut donc pas remonter à la source d'un point ; le test
    # géométrique est tout ce qu'on a.
    if not out:
        angle = ((report.get("meta") or {}).get("angle_mort")
                 or "ne teste que le centroïde de commune, sur un seul répertoire")
        print(f"GATE GÉO: {covered} fiches mesurées, rien à signaler — ce test {angle}",
              file=sys.stderr)
    return out


# 🔴 LE CLIQUET DE STATUT — le compte EXACT des fiches servies qui affirment « en service »
# sans qu'aucune source ne le dise. Arbitrage Franck du 2026-10-29 : « operational repasse en
# non-mesuré, plus un cliquet au compte exact des fiches déjà servies dans ce cas ».
#
# Pourquoi un COMPTE et pas une liste de dérogations comme `GEO_WAIVERS` : parce qu'il y en a
# 1 197. Une liste de 1 197 entrées ne se relit pas, donc ne garde rien ; un nombre qui ne peut
# que baisser, si. C'est la forme déjà éprouvée sur la dette i18n.
#
# CE QU'IL EMPÊCHE, et qui est arrivé trois fois : qu'une fiche NOUVELLE naisse en affirmant
# « en service » sans source. Le défaut a été trouvé à la main chaque fois — le lot DCmag
# (6 faux), les 361 invérifiables, puis les 8 fiches irlandaises de licence EPA du 2026-10-29,
# où le statut était forcé dans l'entrée du run. Une licence d'émissions prouve une
# installation autorisée, pas un site qui tourne.
#
# CE QU'IL NE DIT PAS : que les 1 197 soient fausses. Elles sont NON ÉTABLIES, ce qui n'est pas
# la même chose — et on ne remplace pas une affirmation non sourcée par une autre (la leçon des
# 35 : un flip de masse vers `announced` fabriquerait de faux « annoncés » sur de vrais sites en
# service). Elles baissent par la preuve, fiche à fiche, jamais par lot.
#
# DEUX FAÇONS D'ÊTRE SOURCÉ, et une seule suffit :
#   · le sidecar hebdomadaire de preuve de statut dit `verified` — des réseaux sont
#     interconnectés DANS ce bâtiment (PeeringDB) ; c'est une preuve intrinsèque d'exploitation ;
#   · la fiche porte un `project_status_provenance` qui justifie `operational` avec sa source.
STATUT_NON_SOURCE = 1147  # 2026-12-28 : vérification hebdo status-proof du 2026-12-28 (newsroom 8bed3c7a, +1 vérifiée) ; avant 1148, 2026-12-21 : gb-bolton-customer-hosting-centre perd sa preuve (PeeringDB fac/4463 supprimée, 404 ; vérification hebdo newsroom 000c5206) — statut GARDÉ, aucune preuve de non-exploitation, décision Franck ; avant 1147, 2026-12-16 : vérification hebdo status-proof du 2026-12-14 (newsroom 5a705759) ; avant 1150, 2026-12-14 : fr-ovhcloud-sbg-1 decommissioned (2021, lot FR, GO Franck) ; avant 1151, 2026-12-12 : us-colossus-data-center sourcée (prospectus SEC de l'exploitant, ménage Colossus, GO Franck) ; avant : 1152 (2026-11-23, fusions FR + fr-opcore)


def statut_gate(data_dir: Path) -> list[str]:
    """Refuse qu'une fiche de plus affirme « en service » sans source.

    Mesure dehors, décision dedans — comme le gate géo : la preuve PeeringDB demande du
    réseau, elle est produite par `pipelines.status_proof` dans un sidecar, et ce gate ne fait
    que lire et refuser.
    """
    newsroom = Path(os.environ.get("NEWSROOM_CAL",
                                   Path(__file__).resolve().parents[2] / "smdc-newsroom" / "calibration"))
    # 🔴 LE CORPUS COMPTÉ DOIT ÊTRE CELUI QUE LE SIDECAR DÉCRIT. Première version : sidecar
    # du newsroom, corpus de `data_dir` — donc, validé depuis le dépôt public (2 fiches de
    # fixture, aucune en service), un compte de 0 contre un cliquet de 1197, et le gate
    # réclamait de baisser le cliquet. Un gate qui compare deux populations différentes ne
    # mesure rien ; il faisait rougir `test_repository_data_passes_all_gates`, c'est-à-dire la
    # CI et tout clone frais.
    racine = next((r for r in (data_dir, newsroom)
                   if (r / "status-proof" / "status_check.json").is_file()), None)
    sidecar = None if racine is None else racine / "status-proof" / "status_check.json"
    if sidecar is None:
        # Même nuance que le gate géo : sans newsroom monté, `data_dir` est le jeu de fixtures
        # du dépôt et il n'y a pas de corpus réel à protéger. Exiger le sidecar ferait rougir
        # la CI et tout clone frais sur une mesure qui demande du réseau et un corpus privé.
        if not newsroom.is_dir():
            return []
        return ["GATE STATUT: sidecar status_check.json absent — lancer "
                "`python -m pipelines.status_proof.run` avant d'onboarder"]
    rapport = load_json(sidecar)
    # Le verdict du sidecar, pas un booléen : `verified` (des réseaux sont interconnectés dans
    # ce bâtiment) et `live_signal` (un signal d'exploitation observé) sont des preuves ;
    # `unverified` dit qu'on a CHERCHÉ et rien trouvé — ce n'est pas la même chose qu'une
    # fiche jamais mesurée, qui n'apparaît pas du tout.
    verifiees = {fid for fid, f in (rapport.get("fiches") or {}).items()
                 if f.get("verdict") in ("verified", "live_signal")}

    sans_source: list[str] = []
    for path in datacenter_paths(racine):
        dc = load_json(path)
        if (dc.get("identity") or {}).get("project_status") != "operational":
            continue
        if path.stem in verifiees:
            continue
        cote = path.with_name(path.stem + ".provenance.json")
        prov = (load_json(cote) if cote.is_file() else {}).get("project_status_provenance") or {}
        if prov.get("to") == "operational" and prov.get("source"):
            continue
        sans_source.append(path.stem)

    out: list[str] = []
    n = len(sans_source)
    if n > STATUT_NON_SOURCE:
        nouvelles = n - STATUT_NON_SOURCE
        out.append(
            f"GATE STATUT: {nouvelles} fiche(s) de plus affirment « en service » sans source "
            f"({n} contre un cliquet à {STATUT_NON_SOURCE}). Une licence, un annuaire ou un "
            f"défaut d'ingestion ne prouvent pas l'exploitation : poser "
            f"`project_status: \"unknown\"`, ou écrire un `project_status_provenance` qui cite "
            f"sa source. Dernières arrivées : {sorted(sans_source)[-5:]}"
        )
    elif n < STATUT_NON_SOURCE:
        # Le cliquet mord DANS LES DEUX SENS : un compte qui baisse sans que le nombre suive
        # laisse de la place pour une régression future sans rien casser. Même discipline que
        # la dette i18n — le chiffre doit rester EXACT pour rester un instrument.
        out.append(
            f"GATE STATUT: plus que {n} fiches sans source pour un cliquet à "
            f"{STATUT_NON_SOURCE} — baisser `STATUT_NON_SOURCE` à {n} dans engine/validate.py "
            f"pour que le cliquet garde sa place"
        )

    # Couverture : la mesure ne porte que sur les fiches « en service » — c'est son objet.
    # On la compare donc à CELLES-LÀ, et non au corpus entier : comparer au corpus ferait
    # crier le gate en permanence, et un gate qui crie toujours ne dit plus rien.
    # Une fiche en service jamais mesurée est déjà comptée comme non sourcée plus haut : le
    # refus est le bon. Mais on le NOMME, sinon un onboarding sans relance de la mesure
    # ressemble à une mesure propre.
    mesurees = set(rapport.get("fiches") or {})
    en_service = {p.stem for p in datacenter_paths(racine)
                  if (load_json(p).get("identity") or {}).get("project_status") == "operational"}
    jamais = sorted(en_service - mesurees)
    if jamais:
        out.append(f"GATE STATUT: preuve de statut périmée — {len(jamais)} fiche(s) « en "
                   f"service » n'ont jamais été mesurées ({jamais[:5]}) ; relancer "
                   f"`pipelines.status_proof.run`")
    if not out:
        print(f"GATE STATUT: {n} fiches servies affirment « en service » sans source "
              f"(cliquet {STATUT_NON_SOURCE}, il ne peut que baisser) — ce gate empêche la "
              f"{n + 1}ᵉ, il ne certifie pas les {n}", file=sys.stderr)
    return out


# 🔴 LE FILIGRANE DE BROUILLON NE DOIT PAS POUVOIR REVENIR DANS LE CORPUS SERVI.
# Pendant des mois, 3 113 fiches sur 3 275 ont porté dans leur résumé « BROUILLON … — à
# vérifier avant tout usage » / « DRAFT … — verify before use », et 1 702 disaient même
# « interne, hors corpus servi » alors qu'elles étaient servies et notées. Franck a fait
# nettoyer le 2026-10-30 puis le 2026-11-02 : le corpus est à ZÉRO.
#
# Ce gate existe pour que ça reste vrai. Le point d'écriture est un gabarit de pipeline
# (`pipelines/*/country.py`) : une vague suivante peut le réintroduire sans que personne ne
# relise 3 275 résumés. Un nettoyage sans gate est une fenêtre qui se rouvre.
#
# PAS DE CLIQUET ICI, et c'est voulu : le compte est à 0, donc la règle est « aucun », ce qui
# est plus simple à lire qu'un nombre et ne demande pas d'être tenu à jour.
#
# ⚠️ Les deux langues ne nomment pas la sonde pareil — « PROBE » en anglais, « SONDE » en
# français. Un motif qui n'en connaît qu'un laisse la moitié du corpus derrière lui : mesuré
# le 2026-11-02, le relevé s'arrêtait à 566 fiches sur 2 268 SANS RIEN SIGNALER.
FILIGRANES = re.compile(
    r"BROUILLON|\bDRAFT\b|^DEV\s+—|À vérifier|à vérifier|Verify before|verify before"
    r"|\bPROBE\b|\bSONDE\b|interne, hors corpus servi|internal, outside the served corpus",
    re.IGNORECASE | re.MULTILINE)


def retient_la_note(verdict: dict) -> bool:
    """La note est-elle retenue pour cette coordonnée ? — le prédicat, à UN endroit.

    `coord_hold` rend `{hold, portee, reason}` et `portee` sépare deux défauts que le booléen
    seul confond. La docstring du faisceau le dit : « le gate de service ne suspend la NOTE
    que si portee == "hold" — "carte" sert la note ».
      · "hold"  = coordonnée FAUSSE : ni carte ni note fiables.
      · "carte" = juste au km mais pas à l'échelle du bâtiment : pas de carte, NOTE SERVIE.
                  La re-mesure est bonne, seul le point d'annotation à 100 m ne l'est pas.

    🔴 J'ai câblé la rétention sur `verdict["hold"]` le 2026-11-02 et retenu la lettre de CINQ
    fiches dont la coordonnée est juste — dont `de-tkrz-greven-grv1`, que j'ai présentée comme
    la preuve que le gate marchait. La doctrine était écrite, en mots, dans la fonction que
    j'appelais ; j'ai pris le booléen. Le prédicat vit donc ici, avec sa table de vérité
    éprouvée, et le build l'APPELLE au lieu de la réécrire.
    """
    return bool(verdict.get("hold")) and verdict.get("portee") == "hold"


# 🔴 DETTE PAYÉE LE MÊME JOUR, ET C'EST LA RAISON DE LA GARDER VIDE PLUTÔT QUE DE LA SUPPRIMER.
# Ouverte le 2026-11-07 avec CINQ fiches dont le titre affirmait « ** INACTIVE ** » ou
# « - site closed » tandis que leur statut disait « stade non établi ». Elles ont été nettoyées
# dans la journée (newsroom `c9e2e466`) : marqueur de registre rangé dans le sidecar de
# provenance, titre servi débarrassé, statut inchangé. Vérifié sur le corpus servi : zéro nom
# porte encore un marqueur de fermeture.
#
# L'ensemble reste donc déclaré et VIDE. Un cliquet à zéro n'est pas décoratif : il refuse le
# PREMIER cas suivant, et il garde écrit pourquoi — sans quoi la prochaine ingestion qui
# recopie un libellé d'annuaire (« (closed) » de PeeringDB, « ** INACTIVE ** » d'EPA ECHO)
# repasserait sans bruit. Pour en sortir une légitimement, deux voies honnêtes et une seule
# interdite :
#   · sourcer la fermeture → `decommissioned` + `vintage.decommissioned_year` (+ le dossier) ;
#   · nettoyer le nom et garder le statut — le marqueur va dans la provenance, pas dans le titre ;
#   · JAMAIS inventer une année pour faire taire le gate.
DETTE_NOM_CONTREDIT_STATUT: set[str] = set()

_MARQUEURS_DE_FERMETURE = ("inactive", "closed", "decommission", "shut down", "ceased")


def nom_et_statut_gate(data_dir: Path = DATA_DIR) -> list[str]:
    """Le NOM servi ne peut pas affirmer une fermeture que le STATUT refuse d'affirmer.

    🔴 CE QUI A AMENÉ CE GARDE (2026-11-07). Huit fiches servaient « (closed) » ou
    « ** INACTIVE ** » dans leur nom — donc dans la balise de titre que Google montre — avec
    `project_status: "operational"`. Vérification faite : TROIS n'étaient pas fermées du tout
    (artefact de nom PeeringDB, interconnexions vérifiées) et leur nom a été nettoyé ; les
    CINQ autres sont passées à `unknown`, faute de source datant une fermeture.

    Reste alors une page qui se contredit elle-même : le titre AFFIRME « inactive », le champ
    de statut dit « stade non établi ». L'un des deux est faux, et le lecteur n'a aucun moyen
    de savoir lequel. `unknown` est le refus d'affirmer [[exemption-nest-pas-obligation]] : il
    ne peut pas cohabiter avec une affirmation dans le titre.

    ⚠️ CE GARDE NE DEMANDE PAS L'IMPOSSIBLE. Il n'exige pas qu'on source une fermeture — on
    n'invente pas une année pour faire taire un contrôle. Il exige que les DEUX surfaces
    disent la même chose, ce qui se règle aussi en nettoyant le nom. Et il porte une dette
    nommée des cinq cas connus : il refuse la SIXIÈME, il ne bloque pas le corpus d'aujourd'hui
    [[cliquet-nest-pas-verrou]].
    """
    fautives: list[str] = []
    for path in datacenter_paths(data_dir):
        ident = (load_json(path).get("identity") or {})
        nom = (ident.get("name") or "").lower()
        if not any(m in nom for m in _MARQUEURS_DE_FERMETURE):
            continue
        if ident.get("project_status") == "decommissioned":
            continue  # le nom et le statut disent la même chose : rien à redire
        if path.stem in DETTE_NOM_CONTREDIT_STATUT:
            continue
        fautives.append(path.stem)
    if fautives:
        return [
            "GATE NOM/STATUT: "
            f"{len(fautives)} fiche(s) servent un nom qui affirme une fermeture que leur "
            "statut n'affirme pas. Le titre dit « fermé », le champ dit autre chose : l'un "
            "des deux est faux. Deux issues — sourcer la fermeture (`decommissioned` + "
            "`vintage.decommissioned_year`), ou nettoyer le nom et laisser le statut. Jamais "
            "une année inventée : " + ", ".join(sorted(fautives))
        ]
    return []


def hors_service_gate(data_dir: Path = DATA_DIR) -> list[str]:
    """Une note d'ARCHIVE doit porter sa date, sinon elle se lit comme une note d'aujourd'hui.

    🔴 CE QUI A AMENÉ CE GARDE (2026-11-07). Huit fiches servies portaient « (closed) » ou
    « ** INACTIVE ** » dans leur nom, une note, et `project_status: "operational"` : nous
    affirmions que huit sites fermés étaient en exploitation. Décision de Franck : on NE
    retire pas — « fermé mais a existé, donc on garde la note » — on DÉCLARE la fermeture.

    Garder la note est tenable à une condition : qu'elle soit datée. Une note sans millésime
    sur un site hors service dit au lecteur « voilà l'état de ce site », au présent, alors
    qu'elle décrit un état révolu. C'est la même faute que de servir une mesure sans sa
    période. Donc : `decommissioned` SANS `vintage.decommissioned_year` est refusé.

    ⚠️ Et le garde se tait sur l'ensemble vide SANS mentir : s'il n'y a aucun site hors
    service, il n'a rien à dire — mais il DIT combien il en a vu, pour qu'un jour où
    l'ingestion en produirait mille on ne lise pas « ✓ » sans savoir sur quoi.
    """
    manquantes: list[str] = []
    vus = 0
    for path in datacenter_paths(data_dir):
        ident = (load_json(path).get("identity") or {})
        if ident.get("project_status") != "decommissioned":
            continue
        vus += 1
        annee = (ident.get("vintage") or {}).get("decommissioned_year")
        if not isinstance(annee, int):
            manquantes.append(path.stem)
    # 2026-11-11 : `withdrawn` (projet refusé ou retiré) obéit à la même règle — une note
    # d'archive sans date se lit comme le présent. La date est un JOUR (AAAA-MM-JJ).
    sans_date: list[str] = []
    for path in datacenter_paths(data_dir):
        ident = (load_json(path).get("identity") or {})
        if ident.get("project_status") != "withdrawn":
            continue
        vintage = ident.get("vintage") or {}
        jour = vintage.get("withdrawn_date")
        avant = vintage.get("status_before_withdrawal")
        if not (isinstance(jour, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", jour)) \
                or avant not in ("announced", "permitting", "under_construction"):
            sans_date.append(path.stem)
    out: list[str] = []
    if sans_date:
        out.append(
            "GATE HORS SERVICE: "
            f"{len(sans_date)} fiche(s) déclarent « withdrawn » sans "
            "`identity.vintage.withdrawn_date` (AAAA-MM-JJ) ou sans "
            "`identity.vintage.status_before_withdrawal` (le stade qui NOTE la fiche, "
            "amendement 22). La note d'un projet refusé ou retiré est une ARCHIVE datée, "
            "calculée comme celle du projet à son dernier stade : "
            + ", ".join(sorted(sans_date)[:8]))
    if manquantes:
        return out + [
            "GATE HORS SERVICE: "
            f"{len(manquantes)} fiche(s) sur {vus} déclarent « decommissioned » sans "
            "`identity.vintage.decommissioned_year`. La note est conservée comme ARCHIVE : "
            "sans année, elle se lit comme une note d'aujourd'hui sur un site qui n'existe "
            "plus. Poser l'année de mise hors service et sa provenance dans `vintage.source` : "
            + ", ".join(sorted(manquantes)[:8])
        ]
    return out


def filigrane_gate(paths: list[Path]) -> list[str]:
    """Aucun résumé SERVI ne doit porter une mention de brouillon.

    Son mandat s'arrête au corpus servi : `validation/` (cohorte scellée) et les `.draft` en
    attente n'y sont pas, donc hors portée par construction et non par exception.
    """
    out: list[str] = []
    for path in paths:
        resume = ((load_json(path).get("identity") or {}).get("summary") or {})
        for langue, texte in sorted(resume.items()):
            if not isinstance(texte, str):
                continue
            m = FILIGRANES.search(texte)
            if m:
                out.append(
                    f"GATE FILIGRANE: {path.stem!r} ({langue}) porte « {m.group(0)} » dans son "
                    f"résumé : « {texte[:70]}… ». Un résumé servi ne dit pas qu'il est un "
                    f"brouillon — le gabarit doit DÉRIVER sa phrase des champs de la fiche "
                    f"(lieu + exploitant), pas recopier un boilerplate de pipeline"
                )
    return out


# ──────────────────────────────────────────────────────────────────────────────────────────
# Une traduction ne déplace pas une grandeur
# ──────────────────────────────────────────────────────────────────────────────────────────
# Les classes de PÉRIODE, par langue. Comparer les mots d'unité serait absurde — « g de CO2
# par kWh » et « g CO2 per kWh » ne s'écrivent pas pareil, et c'est normal. Mais une PÉRIODE
# est un fait : « par an » qui devient « per maand » fait mentir la fiche d'un facteur douze.
# C'est la faute qu'on a déjà publiée, en français, sur 74 synthèses.
# 🔴 CE GARDE NE COMPARE QUE LES NOMBRES, ET C'EST UNE DÉCISION, PAS UN OUBLI.
# J'ai essayé d'y ajouter les PÉRIODES — « par an » devenu « par mois » fait mentir une
# fiche d'un facteur douze, et c'est la faute qu'on a déjà publiée. Trois tentatives, trois
# vagues de faux positifs sur des traductions JUSTES : l'article anglais « an » compté comme
# l'année française ; « kilowatt-hour » qui se coupe là où « kilowattheure » ne se coupe pas ;
# « en moyenne annuelle » contre « as a 12-month average », puis « sur les douze derniers
# mois » où les deux mots ne se touchent même pas. 128 alertes, puis 13, puis 529.
# Une langue naturelle dit la même période de dix façons : un relevé mécanique ne les
# départage pas, et un garde qui crie sur du travail juste se fait désactiver dans la
# semaine — il aura coûté sa confiance sans avoir rien gardé.
# ANGLE MORT DÉCLARÉ, donc : une période changée SANS toucher à un nombre n'est pas vue
# ici. C'est l'échantillon humain de la relecture qui la couvre (une trentaine de fiches,
# stratifiées), et c'est le bon partage : la machine prend ce qui se vérifie à 100 %,
# l'humain prend ce qui demande de lire.


# 🔴 UN CHIFFRE COLLÉ À UNE LETTRE N'EST PAS UN NOMBRE : c'est une unité. « m3 » donnait un
# 3, « CO2 » un 2 — et le français qui écrit « 0,032 million de m3 » là où l'anglais écrit
# « cubic meters » perdait un nombre qui n'en était pas un. Le garde a crié deux fois sur
# deux traductions justes avant que je lise les textes.
_NOMBRE = re.compile(r"(?<![^\W\d_])\d[\d  .,\u202f\u00a0]*\d|(?<![^\W\d_])\d")


def _nombres(texte: str) -> list[float]:
    """Les nombres d'un texte, en VALEUR — pas en écriture.

    « 1 400 », « 1.400 » et « 1,400 » sont le même nombre écrit par trois langues ; « 370,4 »
    et « 370.4 » aussi. Comparer les chaînes ferait crier le garde sur chaque traduction
    juste. On compare donc ce que le lecteur COMPREND, pas ce qu'il lit.
    """
    sortie: list[float] = []
    for brut in _NOMBRE.findall(texte):
        net = brut.replace(" ", "").replace("\u202f", "").replace("\u00a0", "")
        # Le dernier séparateur est décimal s'il laisse 1 ou 2 chiffres derrière lui ;
        # sinon c'est un séparateur de milliers. Règle grossière, mais elle couvre les
        # trois écritures du corpus et se trompe dans le même sens des deux côtés.
        m = re.search(r"[.,](\d{1,2})$", net)
        if m:
            net = net[: m.start()].replace(".", "").replace(",", "") + "." + m.group(1)
        else:
            net = net.replace(".", "").replace(",", "")
        try:
            sortie.append(float(net))
        except ValueError:
            continue
    return sorted(sortie)


# « douze mois » et « annuel » sont la MÊME période, et les deux éditions ont le droit de
# choisir l'une ou l'autre : le français dit « en moyenne annuelle » là où l'anglais dit
# « as a 12-month average ». Sans cette normalisation le garde criait sur des traductions
# justes — et un garde qui crie sur du travail juste finit désactivé.
_DOUZE_MOIS = re.compile(
    r"\b(?:12|douze|twelve|twaalf)[-  \u202f\u00a0]?(?:mois|months?|maanden?)\b",
    re.IGNORECASE,
)


def _periodes(texte: str, langue: str) -> dict[str, int] | None:
    """Le compte de chaque classe de période, lu avec le vocabulaire de SA langue.

    Rend `None` pour une langue dont on n'a pas le vocabulaire : on ne compare pas ce qu'on
    ne sait pas lire. Un garde muet sur une langue inconnue vaut mieux qu'un garde qui crie
    parce qu'il ne la parle pas.
    """
    vocabulaire = _PERIODES.get(langue)
    if vocabulaire is None:
        return None
    compte = {cle: 0 for cle in _CLASSES}
    texte, douze = _DOUZE_MOIS.subn(" ", texte)
    compte["an"] += douze
    for mot in _MOT.findall(texte.lower()):
        for cle, mots in vocabulaire.items():
            if mot in mots:
                compte[cle] += 1
    return compte


def grandeurs_gate(data_dir: Path) -> list[str]:
    """Les grandeurs d'une synthèse doivent être les mêmes dans toutes ses langues.

    🔴 POURQUOI CE GARDE EST SUR LE SERVI ET PAS DANS LA CHAÎNE DE TRADUCTION. Le pipeline a
    déjà sa propre vérification, et elle est bonne. Mais un contrôle qui vit chez celui qui
    produit vérifie que le producteur a fait ce qu'il CROIT avoir fait ; celui-ci vérifie ce
    que le lecteur VERRA, et il tient encore si la chaîne de traduction change ou si
    quelqu'un corrige une fiche à la main six mois plus tard.

    Décision de Franck, 2026-11-03 : les synthèses néerlandaises sont une TRADUCTION du
    français, pas une seconde génération — « un observatoire ne peut pas dire deux choses du
    même site selon la langue ». Ce garde est la forme mécanique de cette décision : si les
    deux éditions ne portent pas les mêmes grandeurs, elles ne disent pas la même chose.

    Et il ne se vérifie pas par échantillon. Un tirage de trente fiches laisserait passer
    98 % d'un « par an » devenu « par mois » — la faute exacte qu'on a déjà publiée sur 74
    synthèses. Toutes les fiches, ou rien.

    ANGLE MORT DÉCLARÉ : on ne compare NI les mots d'unité (« g de CO2 par kWh » / « g CO2
    per kWh » : ils doivent différer), NI l'ordre des nombres (une langue a le droit de
    tourner sa phrase autrement). On compare l'ENSEMBLE des valeurs et le compte des classes
    de période. Une unité remplacée par une autre de même période (kWh → MWh) passerait :
    c'est le trou, il est connu, et il demanderait un dictionnaire d'unités par langue.
    """
    problemes: list[str] = []
    for chemin in datacenter_paths(data_dir):
        fiche = load_json(chemin)
        syntheses = fiche.get("synthesis") or {}
        if not isinstance(syntheses, dict):
            continue
        for nom, bloc in syntheses.items():
            if not isinstance(bloc, dict):
                continue
            textes = {k: v for k, v in bloc.items() if isinstance(v, str) and len(k) == 2}
            if "fr" not in textes or len(textes) < 2:
                continue
            ref_n = _nombres(textes["fr"])
            for langue, texte in textes.items():
                if langue == "fr":
                    continue
                n = _nombres(texte)
                # 🔴 ON EXIGE LA SURVIE DES NOMBRES DU FRANÇAIS, PAS L'ÉGALITÉ DES DEUX
                # ENSEMBLES. Première version : égalité stricte. Elle a crié 128 fois sur le
                # corpus réel — et c'étaient des traductions JUSTES : le français écrit
                # « sur douze mois » en lettres là où l'anglais écrit « a 12-month average ».
                # Un nombre EN PLUS dans l'autre langue est donc légitime ; un nombre du
                # français qui disparaît ou qui change, jamais. Le trou est déclaré : une
                # traduction qui ajoute un chiffre faux passerait.
                manquants = [x for x in ref_n if x not in n]
                if manquants:
                    problemes.append(
                        f"GATE GRANDEUR: {chemin.stem} · synthesis.{nom} · {langue.upper()} "
                        f"a perdu ou modifié {len(manquants)} nombre(s) du français : "
                        f"{manquants[:4]} — une mesure qui bouge en traduction est un errata "
                        f"sur une page qui note un site réel"
                    )
    return problemes


def run_gates(data_dir: Path = DATA_DIR, today: date | None = None) -> list[str]:
    """Return the list of gate violations (empty = all gates pass)."""
    today = today or date.today()
    problems: list[str] = []

    dc_schema = load_json(data_dir / "schema" / "datacenter.schema.json")
    meth_schema = load_json(data_dir / "schema" / "methodology.schema.json")

    try:
        methodology = load_methodology(data_dir)
    except GateError as e:
        return [str(e)]

    problems += _schema_errors(methodology, meth_schema, "methodology")
    if problems:
        return problems  # structural failures make the rest unreliable

    # Gate 3 — cross-field methodology coherence
    indicators = methodology["indicators"]
    ids = [i["id"] for i in indicators]
    if len(ids) != len(set(ids)):
        problems.append("GATE 3: duplicate indicator ids in methodology")
    if abs(sum(p["weight"] for p in methodology["pillars"]) - 1.0) > 1e-9:
        problems.append("GATE 3: pillar weights do not sum to 1")
    for pillar in methodology["pillars"]:
        # Un poids RETIRÉ (indicateur devenu informationnel, v0.5.0) compte dans la somme sans
        # être redistribué : la grille déclare où est passé chaque point de poids.
        s = sum(i["weight_in_pillar"] + i.get("retired_weight_in_pillar", 0)
                for i in indicators if i["pillar"] == pillar["id"])
        if abs(s - 1.0) > 1e-9:
            problems.append(f"GATE 3: indicator weights in pillar {pillar['id']} sum to {s}, not 1")
    pillar_ids = {p["id"] for p in methodology["pillars"]}
    for ind in indicators:
        if ind["pillar"] not in pillar_ids:
            problems.append(f"GATE 3: indicator {ind['id']} references unknown pillar {ind['pillar']}")
        if "vulnerability_cannot_improve_score" in ind.get("constraints", []):
            # Ethical lock, executable (methodology-lead rule 2026-07-05): scores must be
            # non-increasing along the declared vulnerability order — vulnerability may
            # lower a score or dent confidence, never raise it. A corpus property test
            # (test_ethical_constraints.py) additionally checks d(site_score)/d(vulnerability) <= 0.
            order = ind.get("vulnerability_order", [])
            categories = ind.get("normalization", {}).get("categories")
            if categories is None:
                problems.append(
                    f"GATE 3: indicator {ind['id']}: vulnerability_cannot_improve_score requires a "
                    "categorical normalization"
                )
            elif sorted(order) != sorted(categories):
                problems.append(
                    f"GATE 3: indicator {ind['id']}: vulnerability_order {order} must cover exactly "
                    f"the normalization categories {sorted(categories)}"
                )
            else:
                scores = [categories[c] for c in order]
                if any(a < b for a, b in zip(scores, scores[1:])):
                    problems.append(
                        f"GATE 3: indicator {ind['id']}: ethical lock violated — scores along the "
                        f"vulnerability order {order} are {scores}, but a more vulnerable profile can "
                        "never score higher (vulnerability_cannot_improve_score, framing note section 9)"
                    )
    declarative_ids = {i["id"] for i in indicators if i["nature"] == "declarative"}
    # Gate 8 protects the SCORE, so it is scoped to MVP indicators (out-of-MVP tier-3 rows
    # like E5/W5 are unscored and exempt).
    project_ids = {i["id"] for i in indicators if i["block"] == "project" and i["mvp"]}
    # …et un indicateur INFORMATIONNEL relève de la même exemption, pour la même raison : il est
    # mvp (sinon il n'atteindrait pas la fiche) mais NON NOTÉ — son `not_collected` ne retire rien
    # au score et rien à la couverture, donc il ne peut flatter personne. Le compter ici aurait
    # ajouté en catimini une OBLIGATION DE COLLECTE avant publication (lire le document
    # d'urbanisme de chaque fiche), là où la décision prise était d'ajouter deux faits INERTES.
    # Un gate qui change les conditions de publication sans que personne ne l'ait décidé est un
    # gate qui dépasse son mandat (constaté le 2026-10-06 en passant en v0.3.0).
    scored_pp_ids = {i["id"] for i in indicators
                     if i["block"] in ("project", "process") and i["mvp"] and not i.get("informational")}
    not_applicable_ids = {i["id"] for i in indicators if i.get("not_applicable_allowed")}

    def _axe_projet_note(dc: dict, methodology: dict) -> bool:
        """L'axe projet gagne-t-il une lettre ? DÉRIVÉ, jamais lu dans un champ.

        On passe par `score_datacenter`, le même code qui produit l'artefact servi : si la
        règle réimplémentait la couverture, elle dériverait de l'affichage (vérifié — un
        comptage naïf donnait 3 fautes là où le calcul pondéré du moteur en donne 1).
        Une fiche au jeu d'indicateurs incomplet n'est pas scorable ; le contrôle de schéma
        l'a déjà signalée, donc on ne la juge pas deux fois.
        """
        try:
            note = score_datacenter(dc, methodology)["grades"]["project_process"].get("grade")
        except (KeyError, TypeError, ValueError):
            return False
        return note in ("A", "B", "C", "D", "E")

    for path in datacenter_paths(data_dir):
        dc = load_json(path)
        label = path.name
        errs = _schema_errors(dc, dc_schema, label)
        problems += errs
        if errs:
            continue

        if dc["id"] != path.stem:
            problems.append(f"GATE 1: {label}: id {dc['id']!r} does not match the filename")

        # every methodology indicator must appear exactly once (missing is declared, never implicit)
        seen = [e["id"] for e in dc["indicators"]]
        if sorted(seen) != sorted(ids):
            problems.append(
                f"GATE 1: {label}: indicator set differs from methodology "
                f"(missing={sorted(set(ids) - set(seen))}, extra={sorted(set(seen) - set(ids))}) — "
                "declare unavailable indicators explicitly with status: missing"
            )
            continue

        # Gate 2 — declarative never silently measured
        for e in dc["indicators"]:
            if e["id"] in declarative_ids and e["status"] == "measured" and "verification_source" not in e:
                problems.append(
                    f"GATE 2: {label}: {e['id']} is declarative but marked 'measured' without "
                    "verification_source — announced and measured are never merged"
                )

        # Gate 8 — extraction coherence (RED FLAG fix 2026-07-09): "dossier available +
        # substance unexamined" is an impossible state by construction (philosophy A-18).
        entries_by_id = {e["id"]: e for e in dc["indicators"]}
        t2 = entries_by_id.get("T2", {})
        dossier_available = t2.get("status") == "measured" and t2.get("value") in ("full_dossier_online", "partial")
        for e in dc["indicators"]:
            # (a) `missing` is an opacity accusation — it may only be levelled at a project
            #     indicator once a read-trace (source) proves we actually opened the dossier.
            if dossier_available and e["id"] in project_ids and e["status"] == "missing" and "source" not in e:
                problems.append(
                    f"GATE 8: {label}: {e['id']} is 'missing' (verified-absent) while T2 attests a public "
                    "dossier, but carries no source proving it was read — attach the read-trace, or mark it "
                    "'not_collected' until harvested. An E of non-extraction is as false as an A of complacency."
                )
            # (b) 🔴 CETTE RÈGLE A ÉTÉ MORTE PENDANT TOUTE LA VIE DU PROJET (constaté 2026-10-26).
            #     Elle ne se déclenchait que si `publication.status == "published"`. Or ce champ
            #     vaut `draft` sur les 3 267 fiches servies et sur les 3 824 de la source qui le
            #     portent — AUCUNE n'est `published`. Le garde-fou était désarmé par la valeur
            #     par défaut de son propre interrupteur, et rien ne le signalait.
            #
            #     Le défaut de fond : « publié » et « complet » partageaient un seul booléen. Le
            #     site publie 3 267 fiches et n'en considère aucune comme publiée, donc armer la
            #     règle telle quelle aurait refusé 3 266 fiches sur 3 267 (médiane : 9 manques
            #     sur 9) — ce n'est pas une barrière à rallumer, c'est la spécification d'un
            #     corpus qu'on n'a pas.
            #
            #     ON NE STOCKE QUE LES DÉCISIONS, ON DÉRIVE LE RESTE (arbitrage Franck
            #     2026-10-26). « Servie ou non » et « lettre retenue ou non » sont des décisions,
            #     portées ailleurs et correctement (présence du fichier, `data/veille.json`,
            #     `provisional_band`). La COMPLÉTUDE, elle, n'est pas une décision : elle se
            #     calcule. La règle demande donc à `score_datacenter` — la source unique de la
            #     dérivation, celle qui produit l'artefact — si l'axe projet gagne vraiment une
            #     lettre, au lieu de croire un drapeau que personne ne met à jour.
            #
            #     Ce qu'elle interdit désormais : une LETTRE sur l'axe projet alors qu'un de ses
            #     indicateurs notés n'a jamais été collecté. Une fiche sans axe projet reste
            #     parfaitement valide — elle affiche « données insuffisantes », ce qui est vrai.
            # SANS OBJET n'est permis que là où la méthodologie l'ouvre (`not_applicable_allowed`,
            # v0.5.0). Ailleurs, ce serait une sortie gratuite de la note : un indicateur qui gêne
            # deviendrait « sans objet » et cesserait de compter, sans que personne l'ait décidé.
            if e["status"] == "not_applicable" and e["id"] not in not_applicable_ids:
                problems.append(
                    f"GATE 8: {label}: {e['id']} is 'not_applicable' but the methodology does not "
                    "allow it on this indicator (not_applicable_allowed) — only an instrument that "
                    "can lawfully not apply may be marked so."
                )
            if e["id"] in scored_pp_ids and e["status"] == "not_collected" and _axe_projet_note(dc, methodology):
                problems.append(
                    f"GATE 8: {label}: {e['id']} is 'not_collected' while the project axis EARNS a "
                    "letter — a project grade may not rest on an indicator that was never collected. "
                    "Harvest it (announced/measured), or mark it 'missing' (verified absent) with its "
                    "read-trace."
                )

        # Gate 9 — L2 power provenance (memo signed Franck 2026-07-19): a 'measured' L2 may
        # only rest on a regulatory-tier power figure. Canonical tier definition:
        # pipelines/labels/power_tier.py (patterns mirrored here — the engine imports nothing
        # from pipelines; unify the day the schema gains a structured power_source field).
        # Lenient on unattributed prose: 'unknown' is never silently promoted NOR accused.
        l2e = entries_by_id.get("L2", {})
        if l2e.get("status") == "measured":
            _t = (l2e.get("source") or {}).get("title", "")
            _m = _L2_POWER_PROSE.search(_t)
            if _m and not _L2_REGULATORY.search(_m.group(1)):
                problems.append(
                    f"GATE 9: {label}: L2 is 'measured' on a non-regulatory power figure "
                    f"({_m.group(1).strip()[:50]!r}) — an aggregator/press/operator MW is an "
                    "unverified third-party claim: mark L2 'announced' (declarative cap + "
                    "confidence penalty) until a regulatory register (EED) confirms it"
                )

        # Gate 10 — estimated coherence (decision Franck 2026-07-27, option 1c): a model-derived
        # power figure must be tagged end-to-end. If identity.power_mw is our estimate, every
        # value-bearing L2 derived from it is 'estimated' too — never served as a fact; and an
        # L2 marked 'estimated' requires the identity marker so the fiche renders the "~ estimé"
        # chip. One untagged side = the silent-fact leak this gate exists to kill.
        pm_status = (dc.get("identity") or {}).get("power_mw_status")
        l2_status = l2e.get("status")
        if pm_status == "estimated" and l2_status in ("measured", "announced"):
            problems.append(
                f"GATE 10: {label}: identity.power_mw is 'estimated' but L2 is {l2_status!r} — "
                "an indicator fed by our own model output must carry status 'estimated'"
            )
        if l2_status == "estimated" and pm_status != "estimated":
            problems.append(
                f"GATE 10: {label}: L2 is 'estimated' but identity.power_mw_status is "
                f"{pm_status!r} — tag the identity value so the fiche renders the estimate marker"
            )

        # Gate 4 removed (2026-07-15): grades publish directly — no prior-notice hold.
        # The permanent response space (publication.operator_response) is untouched.

        # Gate 5 — anteriority
        if not dc["id"].startswith(FICTIONAL_PREFIX) and methodology["status"] != "published":
            problems.append(
                f"GATE 5: {label}: a real data center cannot be scored against a {methodology['status']} "
                "methodology — freeze and tag v0.1.0 first (plan phase 5)"
            )
        # UN JOURNAL GARDE SES VIEILLES VERSIONS — C'EST SA RAISON D'ÊTRE. Ce gate contrôlait
        # CHAQUE entrée, donc il exigeait que l'historique soit RÉÉCRIT à chaque montée de
        # méthodo : un re-score APPEND, il ne retouche pas le passé, si bien que le remède
        # imprimé ne pouvait jamais satisfaire le gate. Ce qui doit être à jour, c'est la TÊTE
        # du journal — l'état publié aujourd'hui doit avoir été calculé sous la méthodo active ;
        # les entrées antérieures référencent à bon droit la version en vigueur ce jour-là, et
        # noter cette version n'a de sens que si elle peut différer (constaté le 2026-10-06).
        if (tete := (dc["score_history"] or [None])[-1]) and \
                tete["methodology_version"] != methodology["version"]:
            problems.append(
                f"GATE 5: {label}: score_history[{len(dc['score_history']) - 1}] (la plus récente) "
                f"references methodology {tete['methodology_version']} but the active version is "
                f"{methodology['version']} — {STALE_METHODOLOGY_REMEDY}"
            )
        for n, entry in enumerate(dc["score_history"]):
            # journal gate
            if n >= 1 and not entry.get("rationale"):
                problems.append(
                    f"JOURNAL GATE: {label}: score_history[{n}] has no rationale — every revision "
                    "after the initial scoring must say why the grade moved"
                )

    # Watchlist (A-19) — sourced facts, never a grade
    watchlist_schema = load_json(data_dir / "schema" / "watchlist.schema.json")
    seen_watch_ids: set[str] = set()
    for path in watchlist_paths(data_dir):
        entries = load_json(path)
        label = f"watchlist/{path.name}"
        errs = _schema_errors(entries, watchlist_schema, label)
        problems += errs
        if errs:
            continue
        for entry in entries:
            leak = _grade_leak(entry)
            if leak:
                problems.append(
                    f"GATE (A-19): {label}: entry {entry.get('id')!r} carries a grade-like key "
                    f"{leak!r} — the watchlist publishes facts only, never a note"
                )
            if entry["id"] in seen_watch_ids:
                problems.append(f"GATE 1: {label}: duplicate watchlist id {entry['id']!r}")
            seen_watch_ids.add(entry["id"])

    problems += geo_gate(data_dir)
    problems += precision_gate(datacenter_paths(data_dir))
    problems += statut_gate(data_dir)
    problems += hors_service_gate(data_dir)
    problems += nom_et_statut_gate(data_dir)
    problems += filigrane_gate(datacenter_paths(data_dir))
    problems += official_documents_gate(datacenter_paths(data_dir), today)
    problems += grandeurs_gate(data_dir)

    return problems


def main() -> int:
    problems = run_gates()
    n_dc = len(datacenter_paths())
    if problems:
        print(f"validate: {len(problems)} gate violation(s) across {n_dc} datacenter file(s):", file=sys.stderr)
        for p in problems:
            print(f"  - {p}", file=sys.stderr)
        return 1
    print(f"validate: all gates pass ({n_dc} datacenter file(s), methodology {load_methodology()['version']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
