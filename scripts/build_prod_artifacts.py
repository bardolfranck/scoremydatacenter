# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
# https://scoremydatacenter.org · independent data center acceptability-risk score
"""Rebuild the PRODUCTION site artifacts from the private newsroom calibration.

Two-repo hazard: `make score` reads the PUBLIC repo (only the zz- test fixtures) and
overwrites site/public/data with those 2 DCs — wiping the real corpus and the
watchlist from the served map. The production DCs (every `datacenters*` panel) and
the "En veille" watchlist live in the newsroom; this rebuilds the served artifacts
from there. Deterministic; no gate run (the calibration holds work-in-progress
drafts) — use `make score` / `make validate` for the public fixtures.

    make prod-artifacts                 # ../smdc-newsroom/calibration
    NEWSROOM_CAL=/path make prod-artifacts
"""

import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))  # repo root, so `engine` imports when run as a file

from engine.artifacts import build_artifacts
from engine.core import ARTIFACTS_DIR, load_datacenters, load_methodology, load_watchlist
from engine.validate import retient_la_note  # noqa: E402
from engine.langues import langues_declarees  # noqa: E402

CAL = Path(os.environ.get("NEWSROOM_CAL", Path(__file__).resolve().parent.parent.parent / "smdc-newsroom" / "calibration"))

# LA COUCHE DE COLLECTE VIT DANS LE DÉPÔT PRIVÉ (décision Franck, 2026-10-02). Le dépôt public
# porte la MÉTHODE — notation, gates, méthodologie, site ; il ne porte plus la MACHINE qui va
# chercher la donnée. Une fiche cite ses sources, c'est notre socle et ça ne bouge pas ; mais
# un registre de specs par pays, un squelette commun et un runner de masse, c'est un extracteur
# clé en main, et il n'a rien à faire en ligne.
#
# Ce build en garde quatre emprunts étroits, tous des RÈGLES écrites une seule fois en amont
# (clé média, date corroborée, empreinte de dédup) : on les importe, on ne les recopie pas.
# Sans le newsroom monté, ils n'existent pas — et c'est exactement le cas d'un clone public,
# où ce script ne tourne de toute façon pas (`make build` retombe sur `score`).
_NEWSROOM = CAL.parent
if _NEWSROOM.is_dir() and str(_NEWSROOM) not in sys.path:
    sys.path.insert(0, str(_NEWSROOM))

# Media env (HMAC secret + public base URL) lives OUTSIDE both repos —
# ~/.smdc/media.env — loaded here so `make prod-artifacts` just works.
_MEDIA_ENV = Path.home() / ".smdc" / "media.env"
if _MEDIA_ENV.is_file():
    for line in _MEDIA_ENV.read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, _, v = line.partition("=")
            os.environ.setdefault(k.strip(), v.strip())


def patch_satellite_images() -> int:
    """Brief 9-img-sat: every fiche artifact gets its satellite_image
    {url, thumb, credit} — URL derived from the frozen id + HMAC secret
    (A-28 non-enumerable keys). Only when the media env is configured;
    the engine build and the golden never see this."""
    secret = os.environ.get("SMDC_MEDIA_SECRET")
    base = (os.environ.get("SMDC_MEDIA_BASE") or "").rstrip("/")
    if not secret or not base:
        return 0
    from engine.core import write_json
    from pipelines.media.satellite import media_key
    # Fiche RECALÉE → clé dépendante du nouveau point (le cache R2 immutable interdit d'écraser :
    # sans ça on servait la vue de l'ANCIEN point, lot 1 US 2026-11-11). Une seule fonction, celle
    # du générateur ; absente (newsroom non importable) → clé historique.
    try:
        from pipelines.media.revision import media_rev
    except ImportError:
        media_rev = lambda _id: None  # noqa: E731
    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        if d["id"].startswith("zz-"):
            continue
        key = media_key(d["id"], secret, media_rev(d["id"]))
        d["satellite_image"] = {
            "url": f"{base}/{key}",
            "thumb": f"{base}/{key.replace('.webp', '-thumb.webp')}",
            "credit": "Esri, Maxar, Earthstar Geographics",
        }
        write_json(f, d)
        patched += 1
    return patched


LASTMOD_STATE = Path(__file__).resolve().parent.parent / ".lastmod.json"


def patch_updated_at() -> int:
    """Date de mise à jour, sur TOUTES les fiches, sans exception.

    Règle Franck (SEO, 2026-09-29) : le titre porte « — au {date} » partout, « pas
    d'exceptions qui pourrissent le code ». La date rend bénigne une SERP en retard sur un
    changement de note — cas vécu le matin même, Fouju passée de E à D pendant que Google
    servait encore l'ancienne.

    C'est la date du BUILD, et c'est le bon sens : le corpus entier est recalculé à chaque
    build depuis la source, donc chaque fiche est bien vérifiée à cette date. Ce n'est pas
    la date du dernier changement de la fiche, et le titre ne le prétend pas — il dit « au »,
    pas « modifié le ».
    """
    import hashlib
    from datetime import date
    from engine.core import write_json
    today = date.today().isoformat()

    # `content_changed_at` n'est PAS la date du build : c'est la date du dernier build où le
    # CONTENU de la fiche a bougé, repérée par empreinte. Elle alimente le lastmod du
    # sitemap, et c'est pour ça qu'elle doit être honnête — un lastmod qui change à chaque
    # build annoncerait 1 438 pages modifiées tous les jours, ce que Google finit par
    # ignorer. On perdrait exactement ce qu'on cherche : déclencher un recrawl quand une
    # note bouge vraiment.
    state = json.loads(LASTMOD_STATE.read_text()) if LASTMOD_STATE.is_file() else {}
    fresh: dict[str, list[str]] = {}
    n = moved = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        # Empreinte sur un SOUS-ENSEMBLE stable et éditorial : ce qu'un lecteur voit changer.
        # Hacher la fiche entière rendait l'empreinte instable, parce que les champs média
        # (vignette, carte de contexte) s'ajoutent APRÈS ce passage et varient au fil de la
        # production. Un lastmod ne doit pas bouger parce qu'une image a été générée.
        core = {k: d.get(k) for k in ("name", "municipality", "admin_area", "country",
                                      "operator", "project_status", "power_mw", "grades",
                                      "provisional_band", "indicators", "synthesis",
                                      "confidence", "contestation")}
        digest = hashlib.sha256(
            json.dumps(core, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
        prev = state.get(d["id"])
        if not prev or prev[0] != digest:
            changed, moved = today, moved + 1
        else:
            changed = prev[1]
        fresh[d["id"]] = [digest, changed]
        d["updated_at"] = today
        d["content_changed_at"] = changed
        write_json(f, d)
        n += 1
    LASTMOD_STATE.write_text(json.dumps(fresh, ensure_ascii=False))
    print(f"prod-artifacts: content changed on {moved} fiches since last build")
    return n


def patch_context_maps() -> int:
    """La carte de contexte — photo satellite ANNOTÉE — quand elle existe sur R2.

    Décision Franck 2026-09-28 : elle devient la photo par défaut de la fiche et REMPLACE
    la vignette à l'affichage, sans la supprimer du stockage — `satellite_image` reste
    servi et sert de repli.

    À la différence de la vignette, toutes les fiches n'en ont PAS : le rendu est réservé
    aux coordonnées vérifiées (sur un bâtiment ou à ≤25 m) plus les projets. On ne devine
    donc pas l'URL comme pour `sat/` — on lit le manifeste des clés confirmées sur R2,
    sinon la fiche pointerait un 404. Pas de manifeste = pas de carte, jamais d'URL
    inventée.
    """
    secret = os.environ.get("SMDC_MEDIA_SECRET")
    base = (os.environ.get("SMDC_MEDIA_BASE") or "").rstrip("/")
    manifest = Path(__file__).resolve().parent.parent / ".media-sat" / "context-uploaded.txt"
    if not secret or not base or not manifest.is_file():
        return 0
    from engine.core import write_json
    from pipelines.media.satellite import media_key
    try:
        from pipelines.media.context_map_batch import ctx_key
        from pipelines.media.revision import media_rev
    except ImportError:
        media_rev = lambda _id: None  # noqa: E731
    confirmed = set(manifest.read_text().split())
    # PAS DE CARTE PLUTÔT QU'UNE CARTE DU MAUVAIS ENDROIT (doctrine Franck, 2026-10-05).
    # Une fiche dont la coordonnée vient d'être recalée garde une image dessinée depuis
    # l'ANCIEN point : anneaux, cours d'eau, poste et logements y sont mesurés depuis un
    # lieu que la fiche ne revendique plus. Les individus concernés sont nommés, datés et
    # motivés dans le fichier d'exceptions — l'enquête attrape les individus, le détecteur
    # attrape les classes. Les deux portées valent retrait de l'image : `hold` parce que la
    # coordonnée est fausse, `carte` parce qu'elle est juste mais pas à l'échelle du
    # bâtiment. Absent ou illisible = on sert : ne pas servir coûte une page amputée.
    # 🔴 LA MÊME QUESTION, UN SEUL RÉPONDANT (corrigé 2026-10-20). Ici on lisait le fichier
    # d'exceptions À LA MAIN pendant que le rendu média appelait le faisceau
    # `coord_trust.coord_hold` — deux lectures de « cette coordonnée est-elle tenue ? », donc
    # deux réponses. Neuf fiches françaises sont tombées dans l'écart : tenues par le
    # faisceau, donc JAMAIS re-rendues, mais absentes du fichier d'exceptions, donc servies
    # quand même. Elles publiaient une photo aérienne annotée sur un point que nous ne
    # revendiquons plus — exactement ce que le garde du rendu existe pour empêcher.
    #
    # Le faisceau se DÉCLARE lui-même « partagé par le rendu média ET le gate de service » :
    # il n'y avait qu'à l'appeler. Il lit le fichier d'exceptions ET les autres signaux, donc
    # on ne perd rien en passant par lui — on gagne tout ce que le fichier seul ignorait.
    # Corollaire : le jour où une coordonnée est corrigée, la carte revient d'elle-même.
    sans_carte: set[str] = set()
    sans_note: set[str] = set()      # sous-ensemble : portee == "hold" seulement
    lettres_retenues: set[str] = set()
    try:
        from pipelines.geo_audit.coord_trust import coord_hold as _coord_hold
    except Exception:  # noqa: BLE001
        _coord_hold = None
    if _coord_hold is None:
        # Repli sur le fichier seul : même source, lue plus pauvrement. On ne retire pas
        # TOUTES les cartes faute de faisceau — « ne pas servir coûte une page amputée » —
        # mais on le DIT, parce qu'un garde dégradé en silence est un garde absent.
        print("prod-artifacts: ⚠ coord_trust indisponible — retrait des cartes limité au "
              "fichier d'exceptions (faisceau non consulté)", file=sys.stderr)
        excs = CAL / "geo-audit" / "coord-hold-exceptions.json"
        if excs.is_file():
            try:
                sans_carte = {k for k, v in json.loads(excs.read_text()).items()
                              if not k.startswith("_") and isinstance(v, dict)
                              and v.get("portee") in ("hold", "carte")}
            except (ValueError, OSError):
                sans_carte = set()
    else:
        for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
            fid = f.stem
            verdict = _coord_hold(fid)
            if verdict.get("hold"):
                sans_carte.add(fid)
                # 🔴 `portee` SÉPARE DEUX DÉFAUTS, et le booléen seul les confond. Le faisceau
                # le dit dans sa propre docstring : « le gate de service ne suspend la NOTE que
                # si portee == "hold" — "carte" sert la note ».
                #   · "hold"  = coordonnée FAUSSE : ni carte ni note fiables.
                #   · "carte" = coordonnée juste au km mais pas à l'échelle du bâtiment : pas de
                #               carte, mais la NOTE est SERVIE. La re-mesure est bonne, seul le
                #               point d'annotation à 100 m ne l'est pas (TKRZ, adresse dans un
                #               complexe multi-bâtiments).
                # J'ai câblé la rétention sur le booléen le 2026-11-02 et retenu la lettre de
                # CINQ fiches dont la coordonnée est juste — dont `de-tkrz-greven-grv1`, que
                # j'ai présentée comme la preuve que le gate marchait. La doctrine était écrite,
                # en mots, dans la fonction que j'appelais.
                if retient_la_note(verdict):
                    sans_note.add(fid)
    # LA LANGUE DE L'IMAGE EST CELLE DE LA PAGE, jamais celle du pays de la fiche
    # (Franck, 2026-10-05). Les clés portent donc la langue — `ctx/{id}-{lang}-{hmac}.webp`,
    # le hmac calculé sur « id-lang » pour qu'une variante ne se devine pas depuis l'autre.
    #
    # On LIT le manifeste au lieu de recalculer le hmac : il dit ce qui existe réellement sur
    # R2, et une seule dérivation du secret vit dans le pipeline qui téléverse. Recalculer ici
    # ferait deux vérités pour une même clé, et c'est la deuxième qui pointe un 404.
    par_langue: dict[str, dict[str, str]] = {}
    for cle in confirmed:
        m = re.fullmatch(r"ctx/(.+)-(fr|en)-[0-9a-f]{8}\.webp", cle)
        if m:
            par_langue.setdefault(m.group(1), {})[m.group(2)] = cle
    patched = 0
    retirees = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        if d["id"] in sans_carte:
            # 🔴 LA LETTRE EST RETENUE AUSSI, PAS SEULEMENT LA CARTE (Franck, 2026-11-02 :
            # « la lettre retenue, et bâtis le gate par fiche »). Une coordonnée tenue par le
            # faisceau est une coordonnée que nous ne revendiquons plus ; or jusqu'à huit
            # indicateurs de POINT se calculent depuis elle (E6, F1, F2, L1, L3, W1, W2, W3).
            # On retirait la photo — l'affirmation la plus visible — en continuant de publier
            # la lettre, c'est-à-dire l'affirmation la plus citée.
            #
            # Mesuré sur `ie-k2-strategic-infrastructure-ireland-limited`, publique deux
            # jours avec un C bâti sur cinq de ces indicateurs, sur un point que le détecteur
            # classe « centre de commune, hors bâtiment ».
            #
            # MÊME QUESTION, MÊME RÉPONDANT : on n'interroge pas le sidecar de centroïde
            # ici, on appelle `coord_hold`, comme le rendu média et le retrait de carte. Deux
            # lectures de « cette coordonnée est-elle tenue ? » ont déjà coûté neuf fiches
            # françaises le 2026-10-20.
            #
            # ⚠️ Retenir n'est PAS corriger, et ce n'est pas la direction prudente : une coord
            # fausse est un bruit BIDIRECTIONNEL — un recalage peut faire MONTER la note
            # (DATA4). Le remède reste la reposition ; ceci empêche seulement de publier une
            # lettre pendant qu'on ne sait pas d'où elle vient.
            if d["id"] in sans_note:
                d["grade_withheld"] = {
                "reason": "coord_hold",
                "detail": "coordonnée tenue par le faisceau geo_audit.coord_trust "
                          "(fausse, ou juste mais pas à l'échelle du bâtiment) : les "
                          "indicateurs de point ne sont pas revendiqués",
                }
                lettres_retenues.add(d["id"])
            d.pop("context_map", None)
            write_json(f, d)
            # On compte la carte EXISTANTE qu'on refuse de servir, pas le champ qu'on vient
            # de retirer : les fiches sont reconstruites à neuf à chaque build, donc le champ
            # est souvent déjà absent et le compteur restait à zéro. Un retrait silencieux
            # est un retrait qu'on ne saura pas expliquer le jour où quelqu'un le remarque.
            key_ctx = media_key(d["id"], secret).replace("sat/", "ctx/")
            if par_langue.get(d["id"]) or key_ctx in confirmed:
                retirees += 1
            continue
        key = media_key(d["id"], secret).replace("sat/", "ctx/")
        urls = {lg: f"{base}/{k}" for lg, k in sorted(par_langue.get(d["id"], {}).items())}
        rev = media_rev(d["id"])
        if rev is not None:
            # Fiche RECALÉE : SEULES les clés de révision (nouveau point) sont servables. Le manifeste
            # contient encore les clés de l'ANCIEN point pour cet id — les servir montrerait le
            # mauvais endroit. Pas encore téléversées → pas de carte (doctrine 2026-10-05).
            urls = {lg: f"{base}/{k}" for lg in sorted(par_langue.get(d["id"], {}))
                    if (k := ctx_key(d["id"], lg, secret, rev)) in confirmed}
            key = None
        if not urls and (key is None or key not in confirmed):
            continue
        # Transition : tant qu'une fiche n'a pas ses deux variantes, l'ancienne clé unique
        # reste servie. Sans ce repli il faudrait livrer les 1366 d'un coup ou laisser des
        # fiches sans image.
        thumb = key.replace(".webp", "-thumb.webp") if key else None
        d["context_map"] = {
            **({"urls": urls} if urls else {}),
            **({"url": f"{base}/{key}"} if key and key in confirmed else {}),
            **({"thumb": f"{base}/{thumb}"} if thumb and thumb in confirmed else {}),
            "credit": "Esri, Maxar, Earthstar Geographics · OpenStreetMap (ODbL)",
            # 🔴 UNE COLONNE PAR LANGUE DÉCLARÉE. Écrite en `fr`/`en` seulement, cette
            # légende titrait en ANGLAIS au bas de chaque portrait néerlandais, sans erreur
            # et sans blanc : elle est de la DONNÉE, donc invisible aux gardes de parité qui
            # lisent les gabarits. `test_un_producteur_emet_chaque_langue_declaree` tient
            # désormais la règle sur tous les producteurs.
            # `nl` : moteur à glossaire maison — `afstandsbuffer` est le terme SIG, et
            # `wettelijke bestemming` dit l'affectation à valeur légale (pas
            # `omgevingsplan`, qui nomme l'INSTRUMENT néerlandais et sur-corrigerait une
            # légende générique).
            "caveat": {
                "fr": "Distances à vol d'oiseau depuis la coordonnée de référence. "
                      "Les anneaux sont des tampons de distance, non un zonage réglementaire.",
                "en": "Straight-line distances from the reference coordinate. "
                      "The rings are distance buffers, not statutory zoning.",
                "nl": "Afstanden in vogelvlucht vanaf het referentiepunt. "
                      "De ringen zijn afstandsbuffers, geen wettelijke bestemming.",
                "de": "Luftlinienentfernungen ab der Referenzkoordinate. "
                      "Die Ringe sind Entfernungspuffer, keine planungsrechtliche Gebietsausweisung.",
                "es": "Distancias en línea recta desde la coordenada de referencia. "
                      "Los anillos son franjas de distancia, no una zonificación normativa.",
            },
        }
        write_json(f, d)
        patched += 1
    if retirees:
        print(f"prod-artifacts: carte RETIRÉE sur {retirees} fiche(s) — coordonnée "
              "constatée fausse ou non confirmée (faisceau pipelines.geo_audit.coord_trust)")
    if lettres_retenues:
        print(f"prod-artifacts: LETTRE RETENUE sur {len(lettres_retenues)} fiche(s) "
              f"(portée « hold » = coordonnée FAUSSE ; les {len(sans_carte) - len(sans_note)} "
              f"en portée « carte » gardent leur note, seule l'image part) : "
              f"{sorted(lettres_retenues)[:4]}…")
    elif sans_note:
        # Un garde qui ne retient rien alors qu'il y a des coordonnées FAUSSES est un garde
        # qui a cessé de fonctionner. On le DIT plutôt que de passer en silence. (Des
        # coordonnées tenues en portée « carte » sans lettre retenue, en revanche, c'est le
        # comportement attendu.)
        print("prod-artifacts: ⚠ des coordonnées sont FAUSSES mais AUCUNE lettre n'a été "
              "retenue — vérifier le marquage `grade_withheld`", file=sys.stderr)
    return patched


_ASCII = str.maketrans("àáâäãåçèéêëìíîïñòóôöõùúûüýÿ", "aaaaaaceeeeiiiinooooouuuuyy")


def _ascii_lower(s: str) -> str:
    """Accent-folded lowercase, SAME LENGTH as the input (so spans map back to the original)."""
    return s.lower().translate(_ASCII)


def display_name(name: str, municipality: str | None = None) -> str:
    """Rule (Franck 2026-07-24, applied 2026-09-17): a seed name like « ADISTA_-_AIX_EN_PROVENCE »
    is shown « ADISTA - Aix-en-Provence ». Underscores become spaces, spaces collapse, and where the
    name carries the fiche's commune the commune's REAL spelling is restored — French place names are
    hyphenated (Aix-en-Provence, Saint-Germain), and a blind underscore→space loses that. Casing is
    otherwise untouched: never an automatic .title() (it would break OVH, GDC, TDF)."""
    import re
    out = re.sub(r"\s+", " ", (name or "").replace("_", " ")).strip()
    toks = [t for t in re.split(r"[\s-]+", (municipality or "").strip()) if t]
    if not toks:
        return out
    # the commune may appear spaced or hyphenated in the seed name — match either, accent-blind
    pattern = r"\b" + r"[\s-]+".join(re.escape(_ascii_lower(t)) for t in toks) + r"\b"
    m = re.search(pattern, _ascii_lower(out))
    return out[:m.start()] + municipality.strip() + out[m.end():] if m else out


def registry_display_name(denomination: str) -> str:
    """« T D F (TDF) » → « TDF », « BLUE (BLUE) » → « BLUE », « DATAONE FRANCE SAS » → « DATAONE FRANCE »:
    the register's legal denomination, made readable without inventing anything."""
    import re
    parts = [x.strip() for x in re.findall(r"\(([^)]*)\)", denomination)]
    main = re.sub(r"\s*\([^)]*\)", "", denomination).strip()
    if parts and re.fullmatch(r"(?:\S )+\S", main):   # spaced initials → use the sigle
        main = parts[0]
    return re.sub(r"\s+(SAS|SASU|SA|SARL|EURL)$", "", main).strip()


def apply_operator_identity(dcs: dict) -> dict:
    """Operator-fill (Franck go 2026-09-17): a fiche whose operator is unknown takes the company the
    French register resolves with CONFIDENCE (weekly job, pipelines/status_proof/siren.py). Only the
    `confident` tier; developer candidates / lower tiers never fill. Returns {id: source} for the
    fiche artifact's provenance link."""
    sidecar = CAL / "status-proof" / "operator_identity.json"
    if not sidecar.is_file():
        return {}
    sources = {}
    for dc_id, e in json.loads(sidecar.read_text()).get("fiches", {}).items():
        dc = dcs.get(dc_id)
        if not dc or e.get("emit_tier") != "confident" or not (e.get("resolved") or {}).get("denomination"):
            continue
        if str(dc["identity"].get("operator") or "").strip().lower() not in ("", "unknown", "none"):
            continue
        # Un porteur SOURCÉ dans la fiche (acte, permis, annonce) prime sur un nom apparié au
        # registre : sinon l'opérateur vide est rempli par le registre AVANT que le porteur
        # s'applique, et la fiche dit « Opérateur » là où la source dit « porteur »
        # (fr-sesterce : SESTERCE GROUP, 2026-11-12).
        if (dc["identity"].get("developer") or {}).get("name"):
            continue
        siren_id = e["resolved"]["siren"]
        dc["identity"]["operator"] = registry_display_name(e["resolved"]["denomination"])
        sources[dc_id] = {"source": "SIRENE", "siren": siren_id,
                          "url": f"https://annuaire-entreprises.data.gouv.fr/entreprise/{siren_id}",
                          "checked_at": e.get("checked_at")}
    return sources


def patch_operator_source(sources: dict) -> None:
    from engine.core import write_json
    for dc_id, src in sources.items():
        f = ARTIFACTS_DIR / "dc" / f"{dc_id}.json"
        if f.is_file():
            d = json.loads(f.read_text())
            d["operator_source"] = src
            write_json(f, d)


# NAF codes we publish as a real-estate DEVELOPMENT activity (an opposable register fact), with a
# short FR/EN label. Restricted to promotion/construction — never the ambiguous 68.10Z (marchand de
# biens) or a rental code, which are not "a developer" on their own.
# 🔴 UNE COLONNE PAR LANGUE, PAS UN COUPLE. C'était un tuple `(fr, en)` : ajouter une langue
# y changeait l'ARITÉ, donc tous les points d'appel — la façon la plus sûre de ne jamais
# l'ajouter. Les clés sont les codes NAF, qui ne se traduisent pas.
NAF_DEVELOPER_PUBLISH: dict[str, dict[str, str]] = {
    "41.10A": {"fr": "promotion immobilière", "en": "real-estate development",
               "nl": "vastgoedontwikkeling", "de": "Immobilienentwicklung (Bauträger)", "es": "promoción inmobiliaria"},
    "41.10B": {"fr": "promotion immobilière", "en": "real-estate development",
               "nl": "vastgoedontwikkeling", "de": "Immobilienentwicklung (Bauträger)", "es": "promoción inmobiliaria"},
    "41.10C": {"fr": "promotion immobilière", "en": "real-estate development",
               "nl": "vastgoedontwikkeling", "de": "Immobilienentwicklung (Bauträger)", "es": "promoción inmobiliaria"},
    "41.20A": {"fr": "construction de bâtiments", "en": "building construction",
               "nl": "bouw van gebouwen", "de": "Bau von Gebäuden", "es": "construcción de edificios"},
    "41.20B": {"fr": "construction de bâtiments", "en": "building construction",
               "nl": "bouw van gebouwen", "de": "Bau von Gebäuden", "es": "construcción de edificios"},
}

# Le repli quand l'acte administratif ne nomme pas l'activité : il dit ce qu'on SAIT — que
# cette société a déposé le dossier — et rien de plus.
ACTIVITE_PAR_DEFAUT: dict[str, str] = {
    "fr": "pétitionnaire du dossier",
    "en": "applicant on the case file",
    "nl": "aanvrager van het dossier", "de": "Antragsteller laut Unterlagen", "es": "solicitante del expediente",
}


def apply_developer_identity(dcs: dict) -> dict:
    """Developer-when-known (Franck go 2026-09-25). We do NOT publish our own "developer" verdict — we
    publish a SOURCED, opposable FACT: the company's declared register activity (NAF) + its register
    link. Gate is strict, because name-matching produced homonyms (the COLT lesson): a case is
    published ONLY when R&D has SIGNED it (emit_tier "developer_confirmed", never the raw
    "developer_needs_confirm") AND its NAF is a real-estate development code. Fills the operator name
    if unknown. Zero signed cases → nothing published, which is an acceptable outcome."""
    sidecar = CAL / "status-proof" / "operator_identity.json"
    if not sidecar.is_file():
        return {}
    sources = {}
    for dc_id, e in json.loads(sidecar.read_text()).get("fiches", {}).items():
        dc = dcs.get(dc_id)
        r = e.get("resolved") or {}
        naf = r.get("naf")
        if not dc or e.get("emit_tier") != "developer_confirmed" or naf not in NAF_DEVELOPER_PUBLISH:
            continue
        if not r.get("denomination") or not r.get("siren"):
            continue
        siren_id = r["siren"]
        rempli = str(dc["identity"].get("operator") or "").strip().lower() in ("", "unknown", "none")
        if rempli:
            dc["identity"]["operator"] = registry_display_name(r["denomination"])
        activite = NAF_DEVELOPER_PUBLISH[naf]
        # 🔴 (2026-12-01) Une langue DÉCLARÉE n'a pas forcément son libellé : l'allemand est en
        # préparation et ce producteur ne l'émet pas encore. `activite[lg]` levait alors un
        # KeyError qui arrêtait tout le build. La colonne absente est la dette DÉCLARÉE dans
        # `test_langues_producteurs` (elle ne peut que baisser, et doit être nulle à la mise
        # en ligne) ; à l'affichage, `donnee()` fait le repli nommé vers l'anglais.
        sources[dc_id] = {"source": "SIRENE", "siren": siren_id, "naf": naf,
                          **{f"activity_{lg}": activite[lg] for lg in langues_declarees()
                             if lg in activite},
                          "url": f"https://annuaire-entreprises.data.gouv.fr/entreprise/{siren_id}",
                          "checked_at": e.get("checked_at"),
                          # Le nom affiché vient du PORTEUR, pas d'un exploitant constaté : la fiche
                          # dit « Porteur du projet », jamais « Opérateur » (Franck 2026-11-11).
                          **({"fills_operator": True} if rempli else {})}
    # Second chemin, plus fort que le registre des entreprises : le fait déclaré DANS la fiche,
    # quand il vient d'un acte administratif nommant le pétitionnaire de CETTE installation.
    # Le rapprochement par nom au registre des entreprises produit des homonymes (leçon COLT,
    # et Goodman tenu en réserve des semaines pour ça) ; un registre d'évaluation
    # environnementale, lui, ne rapproche pas des noms — il dit qui a déposé le dossier, pour
    # cette commune et cette procédure. Aucune signature R&D requise, parce qu'il n'y a pas
    # d'appariement à valider : la source EST l'appariement.
    for dc_id, dc in dcs.items():
        dev = (dc.get("identity") or {}).get("developer")
        if not dev or not isinstance(dev, dict) or dc_id in sources:
            continue
        if not dev.get("name") or not (dev.get("source") or {}).get("url"):
            continue
        sources[dc_id] = {"source": dev["source"].get("title") or "acte administratif",
                          "kind": "acte", "name": dev["name"],
                          # Même règle qu'au-dessus : une langue sans libellé n'a pas de colonne.
                          **{f"activity_{lg}": v for lg in langues_declarees()
                             if (v := dev.get(f"activity_{lg}") or ACTIVITE_PAR_DEFAUT.get(lg))},
                          "url": dev["source"]["url"],
                          "checked_at": dev["source"].get("accessed")}
        if str(dc["identity"].get("operator") or "").strip().lower() in ("", "unknown", "none"):
            dc["identity"]["operator"] = dev["name"]
            sources[dc_id]["fills_operator"] = True
    return sources


def patch_developer_source(sources: dict) -> None:
    from engine.core import write_json
    for dc_id, src in sources.items():
        f = ARTIFACTS_DIR / "dc" / f"{dc_id}.json"
        if f.is_file():
            d = json.loads(f.read_text())
            d["developer_source"] = src
            write_json(f, d)


def patch_nearest_dwelling() -> int:
    """Distance aux premières habitations (Franck 2026-09-21) : un FAIT sourcé posé à côté de la
    note — il n'entre dans aucun indicateur ni aucune lettre. Seuls les relevés aboutis voyagent ;
    un site sans réponse OSM n'affiche rien plutôt qu'un chiffre inventé."""
    sidecar = CAL / "habitations" / "distance.json"
    if not sidecar.is_file():
        return 0
    from engine.core import write_json
    rows = json.loads(sidecar.read_text()).get("fiches", {})
    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        r = rows.get(d["id"])
        if not r or not r.get("found"):
            d.pop("nearest_dwelling", None)
        else:
            d["nearest_dwelling"] = {"distance_m": r["distance_m"], "kind": r["kind"],
                                     "source": r.get("source", "OpenStreetMap"),
                                     "checked_at": r.get("checked_at")}
            patched += 1
        write_json(f, d)
    return patched


def _date_publiable(source: dict, proc: dict) -> bool:
    """Une date s'affiche quand elle est corroborée. Sinon, un trou — un trou se voit, une date
    fausse se croit.

    Pour un avis venu du REGISTRE régional, la date est un acte administratif indexé : elle fait
    foi. Pour un avis venu de l'INDEX NATIONAL, elle a été lue dans le PDF, et la mesure du
    2026-10-01 était sans appel : 9 des 23 portaient une date que contredisait le nom de fichier
    de la MRAe, dont un « 2026-04-13 » dans le FUTUR et un « 2020-07-06 » sur un document de 2025.

    La corroboration VIT EN AMONT (pipelines/registers/fiche.date_corroboree, testée), et comme
    pour la dédup on l'APPELLE au lieu de la refaire : j'en avais écrit une seconde ici, et deux
    écritures d'une même règle finissent par diverger. Il ne reste à cette porte qu'une décision
    d'AFFICHAGE — la seule qui m'appartienne : une date se publie quand les deux oracles
    s'accordent (`confirmee`) ou quand l'amont a tranché (`corrigee`).

    `a_arbitrer` ne se publie PAS, et ce n'est pas une prudence provisoire : le statut dit
    littéralement que personne n'a encore décidé laquelle des deux dates est la bonne. Publier
    l'une des deux parce que l'écart est petit, ce serait choisir en silence — et un jour où
    l'écart ne serait plus petit, le même code publierait la mauvaise. `non_confirmee` non plus :
    là il n'existe même pas de second oracle (nom de fichier sans date lisible).
    """
    if "national" not in (source.get("origine") or ""):
        return True
    from pipelines.registers.fiche import date_corroboree  # amont : une seule écriture de la règle

    # On ne déballe PAS le tuple : l'amont lui a ajouté une troisième valeur (la date de mise en
    # ligne) et un `a, b = ...` ici aurait levé un ValueError. Il ne l'a pas levé, parce que
    # depuis la porte « commune seule » plus aucun avis national n'arrive jusqu'ici : la casse
    # était LATENTE, prête à sortir le jour où le rattachement du national sera réparé. Lire le
    # statut par son rang, sans présumer du reste, c'est le prix d'emprunter une fonction amont.
    return date_corroboree(proc.get("date_avis"), source.get("doc_url"))[1] in ("confirmee", "corrigee")


def _sans_doublons(rendus: list[tuple[dict, dict]]) -> list[dict]:
    """Garde-fou de publication contre le même PDF indexé deux fois — région ET national.

    Trois fiches (campus LCP, Corbeil-Essonnes) affichaient deux fois l'avis du 30 mars 2022,
    sous deux noms de fichier. La dédup VIT EN AMONT, dans pipelines/registers (run.dedup_contenu,
    testée) ; ici on ne réimplémente pas la règle, on APPELLE la sienne — deux écritures d'un
    même discriminant finiraient par diverger, et c'est au bord de la publication que l'écart
    coûterait le plus cher. Ce garde-fou doit mesurer zéro une fois le registre nettoyé : s'il
    attrape quelque chose, c'est que l'amont n'a pas tourné.

    L'empreinte se calcule sur le document BRUT du registre, pas sur les faits déjà filtrés de
    leurs mentions : c'est l'entrée qu'attend l'amont, et la même pour les deux couches.
    On garde l'exemplaire du registre régional — il porte le sha256, la licence et la procédure,
    là où l'index national n'a qu'un lien.
    """
    from pipelines.registers.run import _content_fp  # amont : une seule écriture de la règle

    garde: dict[str, dict] = {}
    for brut, rendu in rendus:
        fp = _content_fp(brut)
        if fp is None:  # aucun fait : rien à comparer, l'amont ne regroupe pas non plus
            continue
        tenu = garde.get(fp)
        if tenu is None or ("national" in (tenu["source"].get("origine") or "")
                            and "national" not in (rendu["source"].get("origine") or "")):
            garde[fp] = rendu
    retenus = {id(r) for r in garde.values()}
    gardes = [rendu for brut, rendu in rendus
              if _content_fp(brut) is None or id(rendu) in retenus]
    if len(gardes) < len(rendus):
        # Un garde-fou qui attrape quelque chose n'est pas une bonne nouvelle : il dit que
        # l'amont n'a pas été rejoué. Il le DIT, plutôt que de rattraper en silence.
        print(f"  ⚠ dossier environnemental : {len(rendus) - len(gardes)} doublon(s) rattrapé(s) "
              f"à la publication — rejouer la dédup du registre (pipelines/registers)")
    return gardes


def _document_id(fiche_id: str, avis: dict, nom_source: str) -> str | None:
    """Nom public du document pour CETTE fiche, ou None si on ne peut pas l'établir.

    Le rang n'est pas calculé ici : deux documents du même type, même site, même date sont
    assez rares pour que le cas soit traité quand il se présentera, et un rang faux serait
    pire qu'absent (il ferait croire à deux documents là où il y en a un).
    """
    from pipelines.registers.doc_id import DocIdInvalide, doc_id, type_depuis_source
    import re
    proc = avis.get("procedure") or {}
    t = type_depuis_source(avis.get("source") or {}, proc)
    date = proc.get("date_avis") or ""
    # Le registre écrit la date en JJ/MM/AAAA, `doc_id` exige l'ISO — et il a raison d'être
    # strict : une date mal lue dans un identifiant est permanente, elle voyage dans les
    # liens publiés. La conversion est donc EXPLICITE ici, chez l'appelant qui connaît le
    # format de sa source, et non tolérée par la fonction qui fabrique le nom.
    if m := re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", str(date).strip()):
        date = f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    if not t or not date:
        return None
    try:
        return doc_id(fiche_id, t, str(date)[:10])
    except DocIdInvalide:
        return None


def patch_dossier_environnemental() -> int:
    """L'avis d'autorité environnementale posé À CÔTÉ de la note (Franck 2026-10-01).

    Ce que l'État écrit sur un projet : les groupes électrogènes et leur fioul, le bruit
    mesuré avant travaux, la distance aux habitations et aux établissements scolaires, la
    chaleur fatale, et les réserves de l'autorité. Aucun de ces faits n'entre dans un
    indicateur ni dans une lettre — ils complètent la fiche, ils ne la notent pas.

    TROIS RÈGLES, et chacune a été payée.

    1. SEULS LES RATTACHEMENTS SÛRS VOYAGENT. On lit `rattachement.json` et on ne retient
       que `rattache_propose` et `rattache_multiple`. Les `a_confirmer` et les `ambigu`
       attendent un humain. Un rattachement faux ferait apparaître sur une fiche les
       chiffres d'un AUTRE projet — des faits justes, sur la mauvaise fiche, et rien dans
       la page ne trahirait l'erreur.

    2. UNE MENTION N'EST PAS UN FAIT. Les champs de présence — « NOx : mentionné »,
       « fluides frigorigènes : mentionné » — restent dans le JSON d'extraction, où ils
       qualifient une absence, et ne sortent JAMAIS sur la fiche : une puce « mentionné »
       n'apprend rien au lecteur et ressemble à une insinuation.

    3. ON N'ADDITIONNE RIEN. Un campus porte plusieurs puissances (Nozay : 75, 37,5 et
       15 MW) ; chacune garde sa phrase, qui nomme son bâtiment. Une somme serait un
       calcul, interdit dans une couche qui rapporte, et fausse ici : on ignore si les
       tranches sont simultanées.
    """
    ratt = CAL.parent / "registres" / "rattachement.json"
    if not ratt.is_file():
        return 0
    from engine.core import write_json
    reg = CAL.parent / "registres"

    # fiche_id -> liste de noms d'avis (un site peut en porter plusieurs). La règle — dont
    # l'exclusion « rattaché par la seule commune » — vit dans match.liens_servis et n'est
    # PAS recopiée ici : le compteur de couverture des nuisances en a besoin aussi, et une
    # seconde écriture aurait compté comme couvert un site qu'on refuse de servir.
    from pipelines.registers.match import liens_servis
    liens, ecartes = liens_servis(ratt)
    if ecartes:
        print(f"  dossier environnemental : {ecartes} avis écarté(s) — rattachés sur la seule "
              f"commune (voir pipelines/registers/match.py)")

    # Les champs de PRÉSENCE ne franchissent pas la frontière de la fiche (règle 2).
    MENTIONS = {
        "artificialisation", "bruit_emergence", "bruit_point_mesure", "bruit_zer",
        "cuves_enterrees", "eaux_pluviales", "especes_protegees", "essais_groupes",
        "etablissements_sensibles", "fluides_frigorigenes", "incendie", "natura2000",
        "nox", "pfas", "pollution_sols", "qualite_air_campagne", "rejets_aqueux",
        "trafic_pl", "zones_humides", "emplois_mention",
    }

    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        noms = liens.get(d["id"])
        if not noms:
            d.pop("environmental_dossier", None)
            write_json(f, d)
            continue
        avis_rendus = []
        for nom in noms:
            src = reg / f"{nom}.json" if not nom.endswith(".json") else reg / nom
            if not src.is_file():
                continue
            a = json.loads(src.read_text())
            faits = [x for fs in a["installation"]["faits"].values() for x in fs
                     if x["indicateur"] not in MENTIONS and x["valeur"] is not True]
            if not faits and not a["installation"].get("recommandations_autorite"):
                continue
            proc = dict(a["procedure"])
            if not _date_publiable(a["source"], proc):
                proc.pop("date_avis", None)
            avis_rendus.append((a, {
                "source": a["source"], "procedure": proc, "faits": faits,
                "recommandations_autorite": a["installation"].get("recommandations_autorite", []),
                # Nom PUBLIC du document, rattaché à SA fiche (Franck 2026-10-13) : un
                # « dossier-mairie-...-data-donnees.pdf » ne dit pas de quel site il parle.
                # Dérivé du rattachement, jamais stocké en double — la clé de stockage reste
                # l'empreinte de l'URL, qui existe AVANT qu'on sache à quel site rattacher.
                # Type indevinable → pas de nom public : on ne devine pas l'autorité d'un
                # document (un cadrage présenté comme un avis délibéré prendrait le poids
                # d'une décision).
                "document_id": _document_id(d["id"], a, nom),
            }))
        avis_rendus = _sans_doublons(avis_rendus)
        if avis_rendus:
            # LA FRONTIÈRE PRODUIT (décision Franck 2026-10-01) : le moteur et les fichiers
            # stockés restent en français — c'est la langue de l'équipe et des sources — mais
            # ce qui SORT vers le site et l'API est en anglais, une fois pour toutes.
            # `to_english` ÉCHOUE BRUYAMMENT sur une clé inconnue : une clé française qui
            # franchirait en silence serait le même faux silence qu'on traque ailleurs.
            # Écrit le 2026-10-01, appelé par personne jusqu'ici : les 44 JSON servaient des
            # clés françaises au site.
            from pipelines.registers.schema_en import to_english
            d["environmental_dossier"] = to_english({"avis": avis_rendus})
            patched += 1
        else:
            d.pop("environmental_dossier", None)
        write_json(f, d)
    return patched


def patch_status_check() -> int:
    """Status proof (Franck 2026-09-17): every OPERATIONAL fiche artifact gets its
    status_check {verified, checked_at, evidence?} from the weekly sidecar written by
    `make status-proof`. Only the public verdict travels — the internal live_signal /
    demote candidates never reach a served file. No sidecar → nothing added (the fiche
    shows no status label rather than a wrong one)."""
    sidecar = CAL / "status-proof" / "status_check.json"
    if not sidecar.is_file():
        return 0
    from engine.core import write_json
    checks = json.loads(sidecar.read_text()).get("fiches", {})
    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        c = checks.get(d["id"])
        if d.get("project_status") != "operational" or not c or c.get("verdict") not in ("verified", "unverified"):
            d.pop("status_check", None)
        else:
            d["status_check"] = {
                "verified": c["verdict"] == "verified",
                "checked_at": c.get("checked_at"),
                **({"evidence": {k: c["evidence"][k] for k in ("source", "url", "networks")}}
                   if c["verdict"] == "verified" and c.get("evidence") else {}),
            }
            patched += 1
        write_json(f, d)
    return patched


def patch_operator_live() -> int:
    """« État en direct (exploitant) » (Franck 2026-12-14, « fais 2 ») : une fiche EN SERVICE
    dont le bâtiment figure, au code EXACT, sur la liste en direct de son exploitant (OVHcloud
    VMS, Scaleway status) reçoit `operator_live` — le code, le lien vers la page de
    l'exploitant, la date du relevé, et pour OVH le nombre de baies et celles au vert (lv0).
    INFORMATIONNEL, jamais noté. Un niveau OVH lv1…lv6 compte des serveurs CLIENTS qui ne
    répondent plus, pas une panne du data center : on ne publie que le compte au vert, le
    libellé est porté par la page. Absent de la liste / sans code → rien (ce n'est jamais un
    vote). Pas de sidecar → rien."""
    sidecar = CAL / "status-proof" / "operator_live.json"
    if not sidecar.is_file():
        return 0
    from engine.core import write_json
    data = json.loads(sidecar.read_text())
    releve = (data.get("meta") or {}).get("releve_le")
    fiches = data.get("fiches", {})
    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        v = fiches.get(d["id"]) or {}
        off = v.get("officiel") or {}
        if (d.get("project_status") != "operational" or v.get("verdict") != "surveille_en_direct"
                or not off or not releve):
            if d.pop("operator_live", None) is not None:
                write_json(f, d)
            continue
        exploitant = v.get("exploitant")
        if exploitant == "ovh":
            page = off.get("page")
            baies = off.get("baies")
            au_vert = (off.get("niveaux") or {}).get("0", 0)
            extra = {"baies": baies, "baies_au_vert": au_vert} if isinstance(baies, int) and baies > 0 else {}
        elif exploitant == "scaleway":
            page, extra = "https://status.scaleway.com/", {}
        else:
            continue
        if not page:
            continue
        d["operator_live"] = {"exploitant": exploitant, "code": off.get("libelle"),
                              "page": page, "releve_le": releve, **extra}
        write_json(f, d)
        patched += 1
    return patched


def patch_risques() -> int:
    """Bloc « Risques » (GO d'affichage Franck 2026-12-17, spec agent-RD) : une fiche FR présente
    dans calibration/risques/fr-risques.json (data-pipeline-FR, champs PUBLICS seuls) reçoit
    `risques` — ce que le site SUBIT (aléas Géorisques à l'adresse), ce qu'il fait PORTER
    (registre ICPE), la phrase de portrait éventuelle, la position, les sources et la date.
    INFORMATIONNEL, poids 0, jamais noté. Les libellés sont ceux de la donnée, mot pour mot :
    le front ne les réécrit pas. FR seulement (`langue`) : une autre langue ne les affiche pas
    tant que Franck n'a pas décidé de leur traduction. Absente du fichier → rien. Pas de
    fichier → rien."""
    sidecar = CAL / "risques" / "fr-risques.json"
    from engine.core import write_json
    data = json.loads(sidecar.read_text()) if sidecar.is_file() else {}
    sites = data.get("sites") or {}
    commun = {"langue": "fr", "sources": data.get("sources") or [],
              "mention_porte": data.get("mention_porte"), "mention_note": data.get("mention_note")}
    patched = 0
    for f in sorted((ARTIFACTS_DIR / "dc").glob("*.json")):
        d = json.loads(f.read_text())
        v = sites.get(d["id"])
        if d.get("country") != "FR" or not v:
            if d.pop("risques", None) is not None:
                write_json(f, d)
            continue
        d["risques"] = {**commun, "lu_le": v.get("lu_le") or data.get("lu_le"),
                        **{k: v.get(k) for k in ("portrait", "subi", "catnat", "porte",
                                                 "position", "rapport_public")}}
        write_json(f, d)
        patched += 1
    return patched


def main() -> int:
    if not (CAL / "datacenters").is_dir():
        raise SystemExit(f"newsroom calibration not found at {CAL} — clone smdc-newsroom or set NEWSROOM_CAL")
    dcs = load_datacenters(CAL)          # every datacenters* panel (FR, BE, …)
    # The zz- fixtures NEVER ship to production (Franck 2026-07-17): they are
    # internal plumbing for CI and the public clone (`make score`), not
    # something visitors should meet. Prod = the real corpus only.
    # `study-` is the A-19 firewall belt-and-suspenders (R&D, 2026-09-06): the internal
    # precursor-validation cohort lives in a SEPARATE corpus (validation/, never read here) —
    # this prefix drop is the second lock, so a study fiche mistakenly copied into a
    # datacenters* panel still can NEVER be served with a real grade.
    dcs = {k: v for k, v in dcs.items() if not k.startswith(("zz-", "study-"))}
    watchlist = load_watchlist(CAL)      # "En veille" 🗣️ layer
    operator_sources = apply_operator_identity(dcs)
    developer_sources = apply_developer_identity(dcs)
    for dc in dcs.values():
        dc["identity"]["name"] = display_name(dc["identity"]["name"], dc["identity"].get("municipality"))
    for e in watchlist:
        e["name"] = display_name(e.get("name"), e.get("municipality"))
    results = build_artifacts(dcs, load_methodology(), out_dir=ARTIFACTS_DIR, watchlist=watchlist)
    # Purge stale per-DC artifacts (build_artifacts writes, never deletes):
    # anything on disk that is not in this corpus would silently resurrect
    # as a fiche page — the exact leak this script must prevent.
    stale = [f for f in (ARTIFACTS_DIR / "dc").glob("*.json") if f.stem not in dcs]
    for f in stale:
        f.unlink()
    if stale:
        print(f"prod-artifacts: purged {len(stale)} stale fiche artifact(s): " + ", ".join(f.stem for f in stale))
    de = sorted(i for i, r in results.items()
                if {r["grades"]["site"]["grade"], r["grades"]["project_process"]["grade"]} & {"D", "E"})
    print(f"prod-artifacts: {len(dcs)} DC + {len(watchlist)} watchlist entries → {ARTIFACTS_DIR}")
    print(f"prod-artifacts: exposure — {len(de)} DC(s) at D/E: " + (", ".join(de) if de else "none"))
    patch_operator_source(operator_sources)
    print(f"prod-artifacts: operator filled from the company register on {len(operator_sources)} fiches")
    patch_developer_source(developer_sources)
    print(f"prod-artifacts: developer fact on {len(developer_sources)} fiches (registre entreprises signé R&D, ou acte administratif)")
    dwell = patch_nearest_dwelling()
    print(f"prod-artifacts: nearest_dwelling on {dwell} fiches" if dwell
          else "prod-artifacts: nearest_dwelling skipped (no habitations sidecar — run make habitations)")
    # CE COMPTE EST PUBLIÉ : il se dérive donc, il ne se recopie pas. La page « nuisances »
    # annonçait « 1 565 sites » — l'effectif EUROPE d'une vieille version — alors que le
    # corpus en comptait 3 283, et donnait la couverture de la distance pour 50 % quand elle
    # est de 24 %. La page portait pourtant déjà la règle en commentaire : « les comptes fins
    # ne sont pas publiés dans la prose, ils vieillissent ». Elle n'avait pas de source où
    # puiser ; elle en a une. `nearest_dwelling` est posé ICI, après le scoring, donc
    # engine/stats.py ne peut pas le voir : on complète stats.json une fois qu'il est écrit.
    stats_path = ARTIFACTS_DIR / "stats.json"
    if stats_path.exists():
        st = json.loads(stats_path.read_text())
        st.setdefault("derived", {})["n_nearest_dwelling"] = dwell
        stats_path.write_text(json.dumps(st, ensure_ascii=False, indent=2) + "\n")
        print(f"prod-artifacts: stats.derived.n_nearest_dwelling = {dwell}")
    dossiers = patch_dossier_environnemental()
    print(f"prod-artifacts: dossier environnemental sur {dossiers} fiches (avis d'autorité)")
    checked = patch_status_check()
    print(f"prod-artifacts: status_check on {checked} operational fiches"
          if checked else "prod-artifacts: status_check skipped (no status-proof sidecar — run make status-proof)")
    live = patch_operator_live()
    print(f"prod-artifacts: operator_live on {live} fiches (liste en direct de l'exploitant)")
    risques = patch_risques()
    print(f"prod-artifacts: risques on {risques} fiches FR (Géorisques + registre ICPE, hors note)")
    patched = patch_satellite_images()
    if patched:
        print(f"prod-artifacts: satellite_image patched on {patched} fiches (media env configured)")
    else:
        print("prod-artifacts: satellite_image skipped (SMDC_MEDIA_SECRET/BASE not set — see ~/.smdc/media.env)")
    stamped = patch_updated_at()
    print(f"prod-artifacts: updated_at on {stamped} fiches")
    ctx = patch_context_maps()
    print(f"prod-artifacts: context_map on {ctx} fiches (photo satellite annotée)" if ctx
          else "prod-artifacts: context_map skipped (aucune clé confirmée sur R2)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
