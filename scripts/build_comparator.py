# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Le COMPARATEUR : pour un site, les sites de son pays qui lui ressemblent le plus.

    make comparator                  # lit la projection en cache, écrit les artefacts
    make comparator-projection       # redessine les pays dont le compte a bougé (à froid)

PAR PAYS, et ce n'est pas un découpage de confort. Mesuré le 2026-10-01 : sur le corpus
entier, la rareté d'une fiche prédit celle de ses voisins à r=+0,795 — on croit comparer des
sites, on compare des niveaux de documentation. À l'intérieur d'un pays la corrélation
s'effondre (FR +0,16, DE +0,00, NL −0,29) : le confondant était le PAYS, qui pilote à la fois
la ressemblance réelle et notre couverture. Et le nombre de variables partagées passe de 5 à
11. Un pays est donc l'univers où la comparaison est à la fois loyale et riche.

SEUIL_PAYS : en dessous, pas de comparateur du tout. Une poignée de sites ne fait pas un
univers de comparaison, et un voisin « le plus proche » parmi huit n'est pas un comparable.

QUATRE DÉCISIONS, chacune payée par une mesure.

1. ON IMPUTE pour calculer. La doctrine « ne jamais transformer une absence en valeur »
   porte sur ce qu'on AFFICHE, pas sur ce qu'on calcule — les confondre m'a fait inventer
   une règle maison dont 47,8 % des liens étaient à sens unique, et qui rendait les fiches
   pauvres 3× moins souvent éligibles comme voisin. Or les projets contestés ou abandonnés
   sont souvent les moins documentés : la règle les effaçait là où ils comptent le plus.

2. FILTRE MUTUEL k=8. Un site n'est retenu que si l'ancre figure elle aussi parmi ses huit
   plus proches. Mesuré : rejette 20 % des voisins, 97 % des ancres gardent au moins un
   comparable, 83 % en gardent trois. À k=20 le filtre ne rejette plus que 5 % (décoratif),
   à k=5 il en rejette 36 % (il affame). La réciprocité garantit aussi la cohérence entre
   pages : si A cite B, B cite A.

3. ON NE PROMET PAS CINQ. On affiche ceux qui survivent — un, trois ou cinq. Compléter une
   liste pour tenir un chiffre rond, c'est inventer un comparable.

4. LE NOMBRE DE VARIABLES OBSERVÉES PARTAGÉES, jamais un pourcentage d'imputation. Cette
   métrique-là était à l'envers : elle donnait 0 % de confiance à deux fiches identiques sur
   onze variables, c'est-à-dire aux comparaisons les plus sûres qu'on ait.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from engine.core import ARTIFACTS_DIR  # noqa: E402
from engine.langues import langues_declarees  # noqa: E402
from engine import puissance as _puissance  # noqa: E402

CAL = Path(os.environ.get("NEWSROOM_CAL",
                          Path(__file__).resolve().parent.parent.parent / "smdc-newsroom" / "calibration"))
PROJ_DIR = CAL.parent / "comparator"          # la projection vit dans le newsroom, pas dans le build
OUT_DIR = ARTIFACTS_DIR / "comparator"

K_MUTUEL = 8
AFFICHES_MAX = 5

# SÉLECTIVITÉ : les voisins affichés doivent rester une MINORITÉ du pays — c'est ça, le critère,
# pas un nombre de fiches rond. Mesuré le 2026-10-02 : en France les 5 voisins font 1,2 % du
# pays ; en Autriche (9 sites) ils en feraient 56 %, et le filtre mutuel n'y rejette RIEN (0 %
# contre 20 % en France) — il deviendrait décoratif. Au-delà de 15 %, on n'élit plus, on énumère.
#
# Mais un seuil binaire excluait la Grande-Bretagne, gros marché européen, pour un motif qui
# n'est pas statistique : nous n'y documentons que 14 sites. Un pays absent du comparateur est
# un TROU DE COLLECTE, pas un pays sans data centers — le cacher, c'est faire passer notre
# lacune pour une propriété du territoire. Alors on ADAPTE le nombre affiché à la taille du
# pays : la sélectivité reste constante, et les petits corpus donnent des listes courtes qui
# disent leur propre maigreur.
SELECTIVITE_MAX = 0.15
AFFICHES_MIN = 2                    # en dessous de deux voisins, ce n'est plus une comparaison
SEUIL_PAYS = int(np.ceil(AFFICHES_MIN / SELECTIVITE_MAX))   # 14 sites aujourd'hui

# Pays EN VEILLE — notes retirées du public (doctrine Franck, gate A-26). Exclusion de POLICE,
# pas de statistique : elle ne se déduit d'aucune mesure et ne doit pas dépendre d'un seuil.
# Garder aligné avec smdc-api/src/veille.js.
PAYS_EN_VEILLE = {"IL"}

# 🔴 LA CELLULE : puissance × typologie. C'est la réponse à la critique qui a sorti ce
# comparateur de la production (Yves Grandmontagne, DCmag, 2026-10-05) — « si tu dis à un pro
# que Marseille dense est comparable à Marly, tu n'es pas crédible ». Il comparait des
# TERRITOIRES faute de pouvoir comparer des OBJETS : la puissance n'existait que sur une
# partie du corpus, et le moteur se rabattait sur les variables de territoire par DÉFAUT DE
# DONNÉES, pas par choix.
#
# Deux sites ne sont comparables que s'ils partagent leur GROUPE DE PUISSANCE et leur GROUPE
# D'USAGE. La ressemblance territoriale ne classe plus qu'À L'INTÉRIEUR de la cellule : elle
# départage des objets déjà comparables, au lieu de rapprocher un bourg d'une métropole.
#
# L'étage retenu est le GROSSIER (petit / moyen / grand). Mesuré : à l'étage fin les 221
# puissances françaises s'éparpillent sur six cases dont deux n'en contiennent que 3 et 4 —
# une cellule de trois sites ne fait pas un univers de comparaison. L'étage grossier sépare
# mieux aujourd'hui (les hyperscalers n'existent que dans « grand », les télécoms captifs n'y
# entrent jamais) et laisse des cellules peuplées. On affinera quand la puissance sera là.
COMPARABLE_SUR = ("zone de puissance", "groupe d'usage")
TYPOLOGIE = CAL.parent.parent / "smdc-library" / "referentials" / "operators.json"


def _usage_groups() -> list[tuple[str, str]]:
    """(motif de libellé, groupe d'usage) — le référentiel, jamais un mot-clé.

    Le référentiel documente ses propres pièges : « DataBank » est un colocateur et non une
    banque, « LCL » en Belgique est un colocateur belge et non la banque française. Tout
    rapprochement passe par lui.
    """
    if not TYPOLOGIE.is_file():
        return []
    doc = json.loads(TYPOLOGIE.read_text())
    return [(e["label_pattern"], e["usage_group"]) for e in doc["entries"] if e.get("usage_group")]


def cellule(fiche: dict, motifs: list[tuple[str, str]]) -> tuple[str, str] | None:
    """(zone de puissance, groupe d'usage) — ou None si l'un des deux manque.

    Une fiche sans cellule n'est pas comparée : elle n'est PAS rapprochée d'office de ce qui
    lui ressemble en territoire. C'est le cœur du correctif — mieux vaut ne rien proposer que
    proposer un voisin fondé sur la seule géographie.
    """
    import fnmatch

    g = _puissance.groupe({"power_mw": fiche.get("power_mw"),
                           "power_mw_range": fiche.get("power_mw_range"),
                           "power_mw_status": fiche.get("power_mw_status")})
    if g is None:
        return None
    label = (fiche.get("operator") or "").strip()
    if not label:
        return None
    for motif, usage in motifs:
        if fnmatch.fnmatch(label, motif) or fnmatch.fnmatch(label.lower(), motif.lower()):
            return (g["zone"], usage)
    return None
# Au-delà de ce tiers de l'étendue, une « famille » n'entoure plus rien : on ne la dessine pas.
DISPERSION_MAX = 0.33

# Paramètres de la projection, versionnés avec les artefacts. n_neighbors bas privilégie la
# structure locale (familles détachées), min_dist bas resserre chaque famille.
#
# ET LA PROJECTION N'EST PAS REJOUABLE À L'IDENTIQUE, random_state=0 ou pas. Mesuré le
# 2026-10-02, deux runs consécutifs sur le même corpus : 3 pays sur 13 ressortent avec une
# autre disposition (déplacement médian jusqu'à 0,9 sur une étendue normalisée à 1 — soit
# une carte retournée). Ce qui EST stable, et c'est là que vit l'information : les familles
# DBSCAN (identiques 13 fois sur 13) et les listes de voisins, qui ne passent pas par UMAP.
# Le dessin illustre une structure mesurée ailleurs ; il n'est pas lui-même la mesure. D'où
# le cache, qui est l'autorité : on ne le rejoue que pour un pays dont le compte a bougé.
UMAP_PARAMS = {"n_components": 2, "n_neighbors": 8, "min_dist": 0.03,
               "spread": 1.4, "random_state": 0}
DBSCAN_PARAMS = {"eps": 0.42, "min_samples": 5}

# 🔴 LES LIBELLÉS DE STATUT, CLÉS = L'ENUM DU SCHÉMA, UNE COLONNE PAR LANGUE.
#
# Ce qui était là avant : deux tables binaires `STATUT_FR`/`STATUT_EN` de DOUZE entrées, et
# elles étaient fausses dans les deux sens. Le schéma (`data/schema/datacenter.schema.json`)
# n'autorise que CINQ codes — announced, permitting, under_construction, operational,
# unknown — et le corpus ne porte que ceux-là. Or ces tables :
#   · ÉCRIVAIENT `construction` là où le schéma dit `under_construction`, et ignoraient
#     `unknown` → deux codes réels sans libellé, sur 28 fiches ;
#   · déclaraient HUIT codes qui n'existent dans aucun schéma (permitted, planned,
#     suspended, abandoned, litigation, consultation, study, decommissioned).
#
# ⚠️ CE N'ÉTAIT PAS UN DÉFAUT SERVI, vérifié avant de le dire : les 28 fiches concernées
# n'entrent pas dans le comparateur, qui sert 3 218 lignes avec trois libellés justes. C'est
# un piège qui attend, et son détonateur était `.get(statut, statut)` — un repli MUET, qui
# aurait affiché le code anglais brut le jour où l'une de ces fiches entre. Et la barrière de
# langue ne l'aurait pas vu non plus : un code brut est identique en FR et en EN, donc
# « neutre par nature » pour elle. [[absence-ressemble-a-zero]]
#
# `test_les_libelles_de_statut_collent_a_l_enum_du_schema` lie cette table à l'enum DANS LES
# DEUX SENS : un code sans libellé, et un libellé sans code.
#
# ⚠️ OUVERT, PAS TRANCHÉ PAR MOI : le classement sert d'AUTRES mots pour les mêmes statuts
# (« En service » / « En instruction » là où le comparateur dit « Site implanté » / « En
# autorisation »). Unifier changerait du texte PUBLIÉ sur l'une des deux pages : c'est un
# choix éditorial, remonté à Franck. Ce qui est unifié ici est le VOCABULAIRE DE CODES, qui
# est la part qui n'appartient à personne — c'est le schéma qui la dit.
# Les deux libellés ajoutés (under_construction, unknown) reprennent les mots du classement,
# seule formulation maison existante pour ces deux codes.
STATUTS: dict[str, dict[str, str]] = {
    "announced": {"fr": "Annoncé", "en": "Announced", "nl": "Aangekondigd", "de": "Angekündigt", "es": "Anunciado"},
    "permitting": {"fr": "En autorisation", "en": "In permitting", "nl": "In behandeling", "de": "Im Genehmigungsverfahren", "es": "En tramitación"},
    "under_construction": {"fr": "En construction", "en": "Under construction",
                           "nl": "In aanbouw", "de": "Im Bau", "es": "En construcción"},
    "operational": {"fr": "Site implanté", "en": "In operation", "nl": "In bedrijf", "de": "In Betrieb", "es": "En funcionamiento"},
    # Forme COURTE elle aussi : la phrase « la note est conservée comme archive » est
    # l'aide du classement et le bandeau de la fiche, pas une étiquette de colonne.
    "decommissioned": {"fr": "Hors service", "en": "Decommissioned",
                       "nl": "Buiten dienst", "de": "Außer Betrieb", "es": "Fuera de servicio"},
    "withdrawn": {"fr": "Refusé ou retiré", "en": "Refused or withdrawn",
                  "nl": "Geweigerd of ingetrokken", "de": "Abgelehnt oder zurückgezogen", "es": "Denegado o retirado"},
    # Forme COURTE : ce libellé tient dans une colonne de tableau et dans un menu
    # déroulant. Le texte long (« aucune source publique ne mentionne… ») est l'aide du
    # classement, pas une étiquette.
    "unknown": {"fr": "Statut non établi", "en": "Status not established",
                "nl": "Niet vastgesteld", "de": "Status nicht festgestellt", "es": "Estado no determinado"},
}


def _libelles(statut: str | None) -> dict[str, str]:
    """`{"statut_fr": …, "statut_en": …, "statut_nl": …}` — une colonne par langue DÉCLARÉE.

    🔴 PAS DE REPLI SUR LE CODE BRUT. Un statut hors table est une faute de donnée, que
    `validate-corpus` refuse en amont (l'enum du schéma) et que le test de cette table
    refuse ici. Le faire crier coûte un build ; le taire coûte un code anglais affiché dans
    une colonne, sans que rien ne le signale.
    """
    libelles = STATUTS.get(statut or "")
    if libelles is None:
        raise SystemExit(
            f"comparator: statut de projet inconnu « {statut} » — il n'est ni dans l'enum du "
            f"schéma ni dans STATUTS. Ajoutez-le aux deux, ou corrigez la fiche."
        )
    # Une langue DÉCLARÉE sans libellé (l'allemand en préparation, 2026-12-01) n'a pas de
    # colonne : c'est une dette déclarée dans `test_langues_producteurs`, pas un code brut
    # ni une copie de l'anglais. `libelles[lg]` levait un KeyError qui arrêtait le build.
    return {f"statut_{lg}": libelles[lg] for lg in langues_declarees() if lg in libelles}


def _fiches() -> list[dict]:
    return [json.loads(p.read_text()) for p in sorted((ARTIFACTS_DIR / "dc").glob("*.json"))]


def _positions() -> dict[str, list[float]]:
    """Les positions PUBLIQUES, arrondies au centième de degré par l'anti-pillage.

    On ne lit jamais celles du newsroom pour la carte : elles sont au mètre, et la protection
    qui les arrondit avant publication n'aurait plus de sens si le comparateur les republiait.
    Un kilomètre suffit largement à situer un point sur une carte de pays.
    """
    geo = json.loads((ARTIFACTS_DIR / "map.geojson").read_text())
    return {f["properties"]["id"]: f["geometry"]["coordinates"] for f in geo["features"]}


def _matrice(fiches: list[dict]) -> tuple[list[str], np.ndarray, np.ndarray]:
    """Les variables du score, normalisées, et le masque de ce qui est RÉELLEMENT observé.

    `announced` et `estimated` comptent comme observés : ils portent une valeur sourcée. Seul
    l'absent est absent — et il le restera dans l'affichage, quoi qu'on impute pour calculer.
    """
    obs = ("measured", "announced", "estimated")
    vals = [{x["id"]: x["score"] for x in f["indicators"]
             if x.get("status") in obs and isinstance(x.get("score"), (int, float))} for f in fiches]
    cols = sorted({k for v in vals for k in v})
    X = np.array([[v.get(k, np.nan) for k in cols] for v in vals], dtype=float)
    return cols, X, ~np.isnan(X)


def _distances(X: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    from sklearn.impute import KNNImputer
    mn, mx = np.nanmin(X, 0), np.nanmax(X, 0)
    Z = (X - mn) / np.where(mx > mn, mx - mn, 1)
    Zi = KNNImputer(n_neighbors=7, weights="distance").fit_transform(Z)
    D = np.sqrt(((Zi[:, None] - Zi[None, :]) ** 2).sum(-1))
    np.fill_diagonal(D, np.inf)
    return Z, D


def projection(pays: str, D: np.ndarray, froid: bool = False,
               force: bool = False) -> tuple[np.ndarray, np.ndarray]:
    """La projection 2D et les familles, en CACHE dans le newsroom.

    UMAP tire numba et llvmlite : en faire une dépendance de `make deploy` reviendrait à
    rendre une mise en ligne otage d'une pile de calcul scientifique. La projection ne bouge
    pas d'un jour à l'autre — on la recalcule à froid, on la relit au build.

    `froid` AUTORISE le recalcul (chemin `make comparator-projection`), il ne l'impose pas :
    seuls les pays dont les DONNÉES ont bougé repassent par UMAP. Sans ça, rejouer la
    projection pour UN pays redessinait les douze autres — et comme le dessin n'est pas
    rejouable à l'identique, ça remplaçait douze cartes relues et validées sans qu'aucune
    donnée ait changé. `force` est là pour le jour où on décide vraiment de tout refaire.

    LE CACHE SE PÉRIME SUR LES DISTANCES, PAS SUR LE COMPTE. Il a d'abord été indexé sur le
    seul nombre de sites, et ça a tenu jusqu'au jour où une VALEUR a changé sans que le compte
    bouge : l'intensité carbone britannique, harmonisée sur les 148 fiches (2026-10-02). Les
    listes de voisins, recalculées, perdaient bien l'artefact de millésime — 99 % de voisinage
    entre fiches d'un même millésime, retombé à 3 % — pendant que la CARTE, relue en cache,
    continuait d'afficher les familles d'avant. Deux vérités à l'écran sur la même page.
    """
    cache = PROJ_DIR / f"{pays}.json"
    # Empreinte des distances, arrondies pour ne pas se périmer sur du bruit de virgule.
    sig = hashlib.sha256(np.round(np.where(np.isfinite(D), D, -1.0), 6).tobytes()).hexdigest()[:16]
    if cache.is_file() and not force:
        d = json.loads(cache.read_text())
        if d.get("n") == len(D) and d.get("sig") == sig:
            return np.array(d["xy"], dtype=float), np.array(d["familles"], dtype=int)
        quoi = (f"cache périmé ({d.get('n')} ≠ {len(D)})" if d.get("n") != len(D)
                else "cache périmé (mêmes sites, distances différentes)")
    else:
        quoi = "aucun cache" if not cache.is_file() else "recalcul demandé"
    if not froid:
        # Le chemin CHAUD ne calcule jamais : il échouerait de toute façon sur l'import, mais
        # sur un ModuleNotFoundError illisible. Mieux vaut nommer le pays et la commande.
        raise SystemExit(f"comparator: {pays} — {quoi}. Le build ne recalcule pas la "
                         f"projection : lancer `make comparator-projection` d'abord.")
    print(f"  {pays} : {quoi}, projection recalculée")
    import umap
    from sklearn.cluster import DBSCAN
    Dp = np.where(np.isfinite(D), D, 0.0)
    xy = umap.UMAP(metric="precomputed", **UMAP_PARAMS).fit_transform(Dp)
    xy = (xy - xy.min(0)) / np.where(xy.max(0) > xy.min(0), xy.max(0) - xy.min(0), 1)
    # Arrondi AVANT d'écrire ET de renvoyer : sinon le calcul à chaud et la relecture à froid
    # ne donnent pas les mêmes artefacts, et le cache cesse d'être une reproduction fidèle.
    # Mesuré : 12 fichiers sur 12 différaient, sur les décimales.
    xy = np.round(xy, 5)
    lab = DBSCAN(metric="precomputed", **DBSCAN_PARAMS).fit_predict(Dp)
    PROJ_DIR.mkdir(parents=True, exist_ok=True)
    cache.write_text(json.dumps({"n": len(D), "sig": sig,
                                 "umap": UMAP_PARAMS, "dbscan": DBSCAN_PARAMS,
                                 "xy": [[float(a), float(b)] for a, b in xy],
                                 "familles": [int(x) for x in lab]}, ensure_ascii=False))
    return xy, lab


def construire(pays: str, fiches: list[dict], libelles: dict, froid: bool, force: bool,
               positions: dict[str, list[float]], motifs: list[tuple[str, str]]) -> dict:
    # Combien de voisins ce pays peut-il porter sans que la liste cesse d'être une sélection ?
    affiches = max(AFFICHES_MIN, min(AFFICHES_MAX, int(len(fiches) * SELECTIVITE_MAX)))
    cellules = [cellule(f, motifs) for f in fiches]
    cols, X, P = _matrice(fiches)
    Z, D = _distances(X)
    xy, lab = projection(pays, D, froid, force)
    n = len(fiches)
    ordre = np.argsort(D, 1)
    # SEUIL DE RÉCIPROCITÉ PAR LA VALEUR, et surtout pas par le rang dans un tri.
    #
    # Quand des sites sont à distance EXACTEMENT nulle — fréquent là où nous ne documentons
    # que quatre variables territoriales : seize data centers londoniens partagent les mêmes
    # valeurs — `argsort` doit départager des ex æquo, et il le fait par ordre d'indice, donc
    # par ordre alphabétique. Avec seize candidats pour huit places, les derniers de l'alphabet
    # ne figuraient dans le top-8 de personne : réciprocité jamais satisfaite, AUCUN comparable.
    # Quatre fiches Digital Realty (LHR17, 19, 20, 21) étaient dans ce cas, pour la seule
    # raison que leur nom commence par une lettre tardive.
    #
    # On compare donc chaque distance au k-ième plus petit ÉCART, bornes comprises : tous les
    # ex æquo sont dedans ou tous dehors, et la relation redevient symétrique par construction.
    # 🔴 LA RÉCIPROCITÉ SE CALCULE DANS LA CELLULE, pas dans le pays. La cellule est
    # désormais l'univers de comparaison : chercher les k plus proches à l'échelle du pays
    # reviendrait à mesurer la réciprocité contre des sites avec lesquels on refuse de
    # comparer. Mesuré en le câblant mal d'abord : 58 fiches françaises servies sur 408,
    # parce que les huit plus proches d'un site étaient presque toujours hors de sa cellule.
    kth = np.full(n, np.inf)
    for c in {x for x in cellules if x is not None}:
        membres = [i for i, x in enumerate(cellules) if x == c]
        if len(membres) < 2:
            continue                      # une cellule d'un seul site n'a personne à comparer
        sousD = D[np.ix_(membres, membres)]
        k = min(K_MUTUEL, len(membres) - 1)
        kth[membres] = np.partition(sousD, k - 1, axis=1)[:, k - 1]
    # Une ressemblance sur une variable CONSTANTE n'apprend rien : l'intensité carbone du
    # réseau est la même pour tout un pays (écart-type mesuré 0,000 en France), donc
    # « ce qui les rapproche : l'intensité carbone » est vrai de n'importe quel couple.
    disp = {cols[c]: float(np.nanstd(Z[:, c])) for c in range(len(cols))}

    familles: dict[int, dict] = {}
    for f in sorted(set(lab.tolist()) - {-1}):
        idx = np.where(lab == f)[0]
        sub = np.where(np.isfinite(D[np.ix_(idx, idx)]), D[np.ix_(idx, idx)], 0.0)
        med = idx[int(np.argmin(sub.sum(1)))]          # médoïde : un site RÉEL représentatif
        etendue = max(np.ptp(xy[:, 0]), np.ptp(xy[:, 1])) or 1.0
        w, h = np.ptp(xy[idx, 0]), np.ptp(xy[idx, 1])
        familles[int(f)] = {
            "n": len(idx), "medoide": fiches[med]["id"],
            "medoide_commune": fiches[med].get("municipality"),
            # Une famille étalée ne se dessine pas : un cadre qui couvre un tiers du
            # graphique affirme « ces points sont ensemble » là où ils ne le sont pas.
            "compacte": bool(max(w, h) <= etendue * DISPERSION_MAX),
        }

    sites = []
    for i, f in enumerate(fiches):
        voisins = []
        # Sans cellule, pas de comparables : on ne rapproche PAS par le territoire faute de
        # mieux. C'est le défaut qui a sorti ce comparateur de la production.
        for j in (ordre[i] if cellules[i] is not None else []):
            if len(voisins) >= affiches:
                break
            if cellules[j] != cellules[i]:        # autre groupe de puissance ou d'usage
                continue
            if D[j, i] > kth[j] + 1e-12:          # pas réciproque : pas un comparable
                continue
            partagees = np.where(P[i] & P[j])[0]
            ecarts = sorted(((abs(Z[i, c] - Z[j, c]), cols[c]) for c in partagees), key=lambda t: t[0])
            info = [(d, k) for d, k in ecarts if disp[k] >= 0.10]
            indiscernables = bool(ecarts and ecarts[-1][0] < 1e-9)
            voisins.append({
                "id": fiches[j]["id"],
                "variables_partagees": int(len(partagees)),
                "rapprochent": [libelles.get(k, k) for _, k in info[:3]],
                # Rien ne « sépare » deux fiches dont toutes les valeurs observées coïncident.
                "separent": ([libelles.get(k, k) for d, k in info[-2:] if d > 1e-9][::-1]
                             if len(info) > 3 and not indiscernables else []),
                "indiscernables": indiscernables,
            })
        # 🔴 LA FICHE A RAISON — LE COMPARATEUR LA SUIT (Franck, 2026-10-23).
        #
        # Ce fichier se construisait AVANT `scrub-grades` et lisait donc les artefacts non
        # blanchis : pendant des mois il a publié les lettres de pilier que la fiche du même
        # site retenait. Relevé sur us-stamp-data-center — comparateur « energy E · water E ·
        # land B · local_impact C », fiche « en attente » sur les cinq. 387 fiches dans ce cas.
        # C'est exactement la classe de défaut pour laquelle le blanchiment existe, sur une
        # surface qui n'était pas dans son périmètre.
        #
        # Double correctif : le Makefile construit désormais le comparateur APRÈS le scrub
        # (donc une fiche en veille arrive ici déjà vidée, sans règle supplémentaire ici), et
        # ce bloc lit la BANDE quand la lettre définitive est retenue. Le comparateur dit donc
        # mot pour mot ce que dit la fiche : note probable du site, sous-notes probables des
        # piliers qui en portent une, RIEN pour ceux qui se taisent (le pilier à une seule
        # mesure n'a pas de sous-bande — il ne doit pas réapparaître ici par la bande arrière).
        g = (f.get("grades") or {}).get("site", {})
        bande = f.get("provisional_band") or {}
        sous_bandes = f.get("pillar_bands") or {}
        retenue = isinstance(bande.get("central"), str)
        # Fourchette de localité (Franck 2026-12-31) : la lettre BASSE porte la fiche dans le
        # comparateur, marquée comme fourchette — jamais comme une note arrêtée.
        localite = g.get("locality_band") or None
        if retenue:
            note = bande["central"]
            piliers = {pid: b["central"] for pid, b in sous_bandes.items()
                       if isinstance(b.get("central"), str)}
        else:
            note = g.get("grade")
            piliers = {pid: d.get("grade") for pid, d in (f.get("pillars") or {}).items()
                       if d.get("grade") in ("A", "B", "C", "D", "E")}
        sites.append({
            "id": f["id"], "nom": f.get("name"), "commune": f.get("municipality"),
            "operateur": f.get("operator"), "statut": f.get("project_status"),
            **_libelles(f.get("project_status")),
            # Même lettre, pas la même affirmation : « D » définitif et « D probable » ne se
            # lisent pas pareil. Le drapeau voyage avec la lettre pour que le tableau puisse
            # le marquer, au lieu de laisser croire à une note arrêtée.
            "note": note, "note_probable": (retenue or bool(localite)) or None,
            "note_fenetre": bande.get("band") if retenue else (localite or {}).get("band"),
            "note_localite": True if localite and not retenue else None,
            "puissance_mw": f.get("power_mw"),
            "confiance": round((f.get("confidence") or {}).get("score", 0) * 100),
            "xy": positions.get(f["id"]),
            "xy2": [round(float(xy[i, 0]), 4), round(float(xy[i, 1]), 4)],
            "famille": int(lab[i]), "comparables": voisins,
            # La cellule est AFFICHÉE : le lecteur doit savoir sur quoi la comparaison repose,
            # et voir qu'elle ne repose pas sur la seule géographie.
            "zone_puissance": cellules[i][0] if cellules[i] else None,
            "groupe_usage": cellules[i][1] if cellules[i] else None,
            # LES SOUS-NOTES, EN LETTRES SEULEMENT. Une note globale identique peut recouvrir
            # deux profils opposés — bon sur l'eau et mauvais sur l'énergie, ou l'inverse — et
            # c'est exactement ce qu'un comparateur doit montrer. Des lettres, jamais un poids
            # ni une couverture : la grammaire de l'étiquette d'électroménager, pas la
            # calibration. Les mêmes lettres sont déjà publiées sur chaque fiche.
            #
            # La PORTÉE voyage avec : une lettre peut décrire le pays et non le site (voir
            # engine.artifacts.pillar_scope_fields). Sans elle, une colonne uniforme d'un bout
            # à l'autre du tableau se lirait comme une coïncidence remarquable au lieu d'un
            # indicateur qui ne sépare rien dans ce pays.
            "piliers": piliers,
            "piliers_portee": f.get("pillar_scope") or {},
        })
    # LARGEUR DE DOCUMENTATION du pays : la médiane des variables communes à un rapprochement.
    # C'est ce nombre qui dit au lecteur la finesse de la sélection qu'il obtient — 11 en
    # France, 4 au Royaume-Uni. On publie ce chiffre et RIEN DE PLUS : le détail de quels
    # indicateurs manquent où serait une carte de nos lacunes, utile surtout à qui voudrait
    # nous copier ou nous attaquer. Dire la finesse sans détailler la faiblesse.
    vp = [v["variables_partagees"] for s_ in sites for v in s_["comparables"]]
    avec_cellule = sum(1 for c in cellules if c is not None)
    # 🔴 DEUX CAUSES, UNE SEULE PHRASE (2026-11-08). Une cellule exige DEUX choses : une zone
    # de puissance ET un usage reconnu à l'exploitant. Le motif « aucune puissance connue »
    # était choisi sur `avec_cellule == 0`, donc il parlait aussi pour un pays dont la
    # puissance EST publiée et dont les exploitants ne tombent dans aucun motif d'usage.
    # Vrai par accident sur les douze pays d'alors (aucun ne servait de puissance), faux dès
    # Singapour : trois fiches y publient 78, 58 et 20 MW. On compte donc la cause, au lieu
    # de la déduire d'un total qui ne la distingue pas.
    avec_puissance = sum(
        1 for f in fiches
        if _puissance.groupe({"power_mw": f.get("power_mw"),
                              "power_mw_range": f.get("power_mw_range"),
                              "power_mw_status": f.get("power_mw_status")}) is not None
    )
    return {"pays": pays, "k_mutuel": K_MUTUEL, "affiches": affiches,
            "comparable_sur": list(COMPARABLE_SUR), "avec_cellule": avec_cellule,
            "avec_puissance": avec_puissance,
            "selectivite": round(affiches / len(fiches), 3),
            "variables_medianes": int(np.median(vp)) if vp else 0,
            "umap": UMAP_PARAMS, "dbscan": DBSCAN_PARAMS,
            "familles": familles, "sites": sites}


def motif_sans_comparaison(doc: dict) -> str:
    """Pourquoi ce pays ne sert aucun rapprochement — la cause CONSTATÉE, pas déduite.

    Trois états, et ils ne se confondent pas : aucune puissance publiée ; de la puissance
    mais aucun exploitant dont l'usage est reconnu (donc aucune cellule) ; des cellules mais
    aucune paire réciproque. Le deuxième état n'avait pas de phrase, et empruntait celle du
    premier.
    """
    if doc["avec_puissance"] == 0:
        return "aucune puissance connue"
    if doc["avec_cellule"] == 0:
        return (f"puissance connue sur {doc['avec_puissance']} site(s), "
                "aucun usage d'exploitant identifié")
    return "pas assez de sites comparables entre eux"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--projection", action="store_true",
                    help="autoriser le recalcul UMAP des pays dont le cache a bougé "
                         "(nécessite umap-learn : `make comparator-projection`)")
    ap.add_argument("--force", action="store_true",
                    help="tout redessiner, y compris les pays inchangés — la projection "
                         "n'étant pas rejouable à l'identique, c'est une décision, pas une "
                         "précaution")
    args = ap.parse_args()

    meth = json.loads((ARTIFACTS_DIR / "methodology.json").read_text())
    libelles = {i["id"]: (i["label"]["fr"] if isinstance(i.get("label"), dict) else i["id"])
                for i in meth["indicators"]}
    fiches = _fiches()
    positions = _positions()
    motifs = _usage_groups()
    if not motifs:
        print("comparator: référentiel de typologie introuvable — aucune cellule, donc "
              "aucun comparable. On ne se rabat PAS sur la ressemblance territoriale.",
              file=sys.stderr)
    par_pays: dict[str, list[dict]] = {}
    for f in fiches:
        par_pays.setdefault(f.get("country") or "??", []).append(f)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 🔴 ON VIDE AVANT D'ÉCRIRE, et ce n'est pas de l'hygiène : ce répertoire n'est écrit que
    # pour les pays QUI ONT des comparables. Les autres sont « retirés de la liste et nommés
    # sur la page » — mais leur fichier de la fois d'avant restait sur le disque. Trouvé le
    # 2026-11-05 : ONZE fichiers pays du 15 octobre, trois semaines d'âge, portant l'ancien
    # vocabulaire de statuts et aucune colonne néerlandaise, dans le répertoire que le build
    # du site LIT. Ils n'étaient pas servis (le `prune` les retire de `dist`), donc ce n'était
    # pas une fuite — c'était une archive vivante dans l'arbre, et une archive dans l'arbre
    # est réécrite par les passes suivantes au lieu d'être un commit
    # [[archive-en-arbre-derive]].
    #
    # Le gazetteer le faisait déjà (`for vieux in SORTIE.glob("*.json"): vieux.unlink()`), le
    # comparateur non — et c'est la différence entre « je produis N fichiers » et « ce
    # répertoire EST ma sortie ». Rien n'est perdu : tout est reconstruit à chaque passe.
    for vieux in OUT_DIR.glob("*.json"):
        vieux.unlink()
    index, total = [], 0
    minces, sans = [], []
    for pays, lot in sorted(par_pays.items()):
        if pays in PAYS_EN_VEILLE:
            continue
        if len(lot) < SEUIL_PAYS:
            # On le DIT au lieu de l'escamoter : la page nommera le pays et son compte, pour
            # qu'un lecteur distingue « nous n'avons pas encore collecté ici » de « il n'y a
            # rien ici ». C'est aussi ce qui tire la collecte.
            minces.append({"pays": pays, "sites": len(lot)})
            continue
        doc = construire(pays, lot, libelles, args.projection or args.force, args.force,
                         positions, motifs)
        servis = sum(1 for s in doc["sites"] if s["comparables"])
        # 🔴 UN PAYS QUI NE SERT AUCUN COMPARABLE NE FIGURE PAS DANS LA LISTE. Depuis que la
        # comparaison exige une cellule puissance × typologie, onze pays sur treize n'ont
        # aucune puissance et ne peuvent rien apparier : les proposer au choix enverrait le
        # lecteur sur une page vide, et le compte « 313 sites documentés » lui promettrait
        # une comparaison qui n'existe pas. On les NOMME à part, avec la raison.
        if servis == 0:
            sans.append({"pays": pays, "sites": len(lot),
                         "avec_cellule": doc["avec_cellule"],
                         "avec_puissance": doc["avec_puissance"],
                         "raison": motif_sans_comparaison(doc)})
            continue
        (OUT_DIR / f"{pays}.json").write_text(json.dumps(doc, ensure_ascii=False))
        moy = np.mean([len(s["comparables"]) for s in doc["sites"]])
        index.append({"pays": pays, "sites": len(lot), "servis": servis,
                      "avec_cellule": doc["avec_cellule"],
                      "affiches": doc["affiches"], "selectivite": doc["selectivite"],
                      "variables_medianes": doc["variables_medianes"],
                      "familles": len(doc["familles"])})
        total += len(lot)
        print(f"  {pays} : {len(lot):4} sites · {servis} servis ({servis * 100 // len(lot)} %) · "
              f"jusqu'à {doc['affiches']} voisins ({doc['selectivite']:.1%} du pays) · "
              f"{moy:.1f} en moyenne · {doc['variables_medianes']} variables communes · "
              f"{len(doc['familles'])} familles")
    (OUT_DIR / "index.json").write_text(json.dumps(
        {"seuil_pays": SEUIL_PAYS, "selectivite_max": SELECTIVITE_MAX,
         "comparable_sur": list(COMPARABLE_SUR),
         "pays": index, "corpus_trop_mince": sorted(minces, key=lambda d: -d["sites"]),
         "sans_comparaison": sorted(sans, key=lambda d: -d["sites"])},
        ensure_ascii=False))
    print(f"comparator: {len(index)} pays, {total} sites · seuil {SEUIL_PAYS} sites "
          f"({AFFICHES_MIN} voisins minimum <= {SELECTIVITE_MAX:.0%} du pays)")
    if minces:
        print("  corpus trop mince, SIGNALÉ sur le site (trou de collecte, pas absence de sites) : "
              + ", ".join(f"{m['pays']} ({m['sites']})" for m in minces))
    if sans:
        print("  aucun comparable, RETIRÉS de la liste et nommés sur la page : "
              + ", ".join(f"{m['pays']} ({m['sites']} sites, {m['raison']})" for m in sans))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
