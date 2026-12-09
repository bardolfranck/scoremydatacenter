.PHONY: comparator-projection validate score rescore build test install deploy-worker deploy-pages headers headers-check onepager collect-drafts collect-governance collect-signal onboard-dc refresh-signal promote sync-api-r2 veille-fr veille-actu garde-robots moisson actu-latest collect-projects status-proof suivi suivi-qualifie habitations validate-corpus controle-liens controle-liens-ecriture

# LA COUCHE DE COLLECTE EST PRIVÉE (décision Franck, 2026-10-02). Le dépôt public porte la
# méthode — moteur de notation, gates, méthodologie, site ; la machine qui va CHERCHER la
# donnée vit dans le newsroom. Une fiche cite ses sources, c'est le socle et il ne bouge pas ;
# mais un registre de specs par pays, un squelette commun et un runner de masse forment un
# extracteur clé en main, et il n'a rien à faire en ligne.
#
# Les cibles de collecte restent ICI — un seul endroit où l'on tape une commande, la règle
# n'a pas changé — mais elles montent le paquet privé au lancement. Sans newsroom, elles
# échouent sur un import manquant, ce qui est la vérité : il n'y a rien à collecter avec.
COLLECT = PYTHONPATH=$(NEWSROOM) uv run python -m pipelines

install:
	uv sync
	npm install --prefix site

validate:
	uv run python -m engine.validate

# Batch spatial collection from coordinates → sourced DRAFTS in the private newsroom.
# Proposes only; every draft is human-reviewed before it enters the circuit.
#   make collect-drafts SITES=my-sites.csv OUT=../smdc-newsroom/drafts/datacenters
SITES ?= $(NEWSROOM)/pipelines/spatial/sample_sites.csv
OUT ?= ../smdc-newsroom/drafts/datacenters
collect-drafts:
	$(COLLECT).spatial.batch $(SITES) --out $(OUT)

# Same batch, any country — the ONE way to collect a country's sites (registry-dispatched).
#   make collect-country COUNTRY=NL SITES=sites-nl.csv OUT=../smdc-newsroom/calibration/datacenters-nl
collect-country:
	$(COLLECT).spatial.batch $(SITES) --country $(COUNTRY) --out $(OUT)

# Seed from DCWatch (Hubblo, ODbL) — exports a sites CSV for the batch above; never a new driver.
# Sites already in the panel (within 300 m) are set aside, not re-proposed. Output stays private
# in the newsroom (ODbL share-alike pending legal review — see JOURNAL 2026-07-13).
#   make seed-dcwatch RELEASE=2026.04.09 COUNTRY=FR SEEDS=../smdc-newsroom/seeds
RELEASE ?= 2026.04.09
SEEDS ?= ../smdc-newsroom/seeds
seed-dcwatch:
	$(COLLECT).seed.dcwatch --release $(RELEASE) --country $(COUNTRY) \
	  --exclude-panel ../smdc-newsroom/calibration/datacenters \
	  --exclude-panel ../smdc-newsroom/drafts/datacenters --out $(SEEDS)

# Voie A — enrich drafts with governance sidecars (CNDP referral + judged appeals + review leads).
# Proposes only; deterministic proxies are pre-filled, the judgment ones stay review leads.
#   make collect-governance SITES=my-sites.csv OUT=../smdc-newsroom/drafts/datacenters
collect-governance:
	$(COLLECT).press.batch $(SITES) --out $(OUT)

# Voie B — harvest the open contestation-signal feeds → DRAFT watchlist (facts only, no grade).
# uMap FR + US fights + US moratoria; add GDELT press detection with GDELT_QUERY=.
# SIGNAL_COUNTRIES="CA …" adds per-country GDELT specs (signal.GDELT_COUNTRY_SPECS) — the path
# for countries with no geo feed (Canada…).
#   make collect-signal SIGNAL_OUT=../smdc-newsroom/drafts/watchlist SIGNAL_COUNTRIES=CA
SIGNAL_OUT ?= ../smdc-newsroom/drafts/watchlist
SIGNAL_COUNTRY_FLAGS = $(foreach c,$(SIGNAL_COUNTRIES),--country $(c))
collect-signal:
	$(COLLECT).press.collect_signal --out $(SIGNAL_OUT) $(if $(GDELT_QUERY),--gdelt-query "$(GDELT_QUERY)",) $(SIGNAL_COUNTRY_FLAGS)

# ── The orchestrated workflow (A-22) — everything auto-chains up to ONE human gate ──
# Onboard a DC: coords → spatial + governance + contestation match → bundle for review (no publish).
#   make onboard-dc LAT=48.59 LON=2.80 NAME="…" OPERATOR="…" POWER_MW=30 SIGNAL=<watchlist.draft.geojson>
onboard-dc:
	$(COLLECT).orchestrate onboard --lat $(LAT) --lon $(LON) \
	  $(if $(NAME),--name "$(NAME)",) $(if $(OPERATOR),--operator "$(OPERATOR)",) \
	  $(if $(POWER_MW),--power-mw $(POWER_MW),) $(if $(PROJECT_STATUS),--project-status $(PROJECT_STATUS),) \
	  $(if $(SIGNAL),--signal $(SIGNAL),) --out $(OUT)

# Refresh the contestation signal → review queue (facts only). Add GDELT_QUERY= for press
# detection, SIGNAL_COUNTRIES="CA …" for per-country GDELT specs.
refresh-signal:
	$(COLLECT).orchestrate refresh --out $(SIGNAL_OUT) $(if $(GDELT_QUERY),--gdelt-query "$(GDELT_QUERY)",) $(SIGNAL_COUNTRY_FLAGS)

# Apply a human-approved contestation review queue (only decision:approve; adds archived_url).
# Pass INTO=<dc.json> to WRITE the approved facts into the DC file (the last mile → re-score to render).
#   make promote REVIEW=<id>/contestation.review.jsonl INTO=<id>/<id>.draft.json
promote:
	$(COLLECT).orchestrate promote $(REVIEW) $(if $(INTO),--into $(INTO),)

# Promote an approved review queue into the standalone "En veille" watchlist layer (A-19).
# Then `make build` regenerates watchlist.geojson → the map's distinct markers.
#   make promote-watchlist REVIEW=<queue>.jsonl WATCHLIST=../smdc-newsroom/drafts/watchlist/fr.json
promote-watchlist:
	$(COLLECT).orchestrate promote $(REVIEW) --watchlist $(WATCHLIST)

score: validate
	uv run python -m engine.score

# Record a justified grade change in the audit journal, e.g.:
#   make rescore EVENT=data_correction RATIONALE="operator provided the measured PUE"
rescore:
	uv run python -m engine.score --record --event $(EVENT) --rationale "$(RATIONALE)"

# With the private newsroom checked out next door (Franck's machine, local agents),
# `make build` rebuilds the served data from the REAL corpus — running the public-only
# `score` here wiped the map down to the 2 zz fixtures three times. Without the
# newsroom (CI, external cloners), it falls back to `score` as before.
build:
	@if [ -d ../smdc-newsroom/calibration ]; then $(MAKE) prod-artifacts; else $(MAKE) score; fi
	$(MAKE) actu-latest   # site's Actu page build-imports public/data/actu/latest.json → always emit it (empty if no newsroom), else the astro build can't resolve the import
	npm run build --prefix site
# Fiche technique sous inscription (lot 3) : vider les <smdc-v> de dist/ TOUT DE SUITE après
# astro build — aucune cible ne doit voir un dist/ où les valeurs verrouillées sont en clair.
	uv run python scripts/verrou_extraire.py
	uv run python scripts/build_redirects_fusions.py
	$(MAKE) prune-public-json

# Anti-pillage (Franck 2026-07-22, corrigé 2026-07-23): the deployed site serves
# HTML, never the raw data. The build INLINES every JSON it needs into the HTML;
# Astro also mirrors public/data/*.json into dist/ — those are the bulk-scrape
# hole (one curl on scores.json = the whole corpus).
# We do NOT delete them: a DELETED asset leaves Cloudflare's edge serving a STALE
# cached copy for days — a 404 origin can't evict it (the cache saga of 07-22:
# scores.json still 200/2.7 MB 20 h after the prune). Instead we OVERWRITE each
# with a tiny no-store STUB, so the asset still EXISTS in the deployment:
# Cloudflare then has something authoritative to serve and replaces the stale
# corpus. The two geojson the map fetches at runtime are served ANONYMOUS (points
# only, 2026-11-09); names reach the browser one site per request via /api/carte/*.
# `data/lieux/` est EXCLU du bouchonnage, et ce n'est pas une entorse à l'anti-pillage :
# ce dictionnaire de communes n'est pas notre donnée, c'est GeoNames (CC BY 4.0), déjà
# public à la source. Le protéger ne défendrait rien et casserait la recherche par lieu,
# qui a besoin de le lire depuis le navigateur. Notre corpus, lui, reste bouchonné.
prune-public-json:
	@uv run python scripts/prune_public_json.py

test: headers-check
	uv run pytest -q

headers:
	uv run python scripts/check_headers.py --fix

headers-check:
	uv run python scripts/check_headers.py

# Regenerate the citable methodology doc from methodology.json (no divergence).
methodology-doc:
	uv run python scripts/gen_methodology_doc.py

# Rebuild the SERVED artifacts from the private newsroom (real DCs + watchlist),
# NOT the public zz- fixtures. Use this — never `make score` — to refresh the site
# data; `make score` reads the public repo and would wipe the corpus to 2 test DCs.
# WORKFLOW (brief 9-img-sat, A-28) : toute nouvelle fiche reçoit sa photo
# satellite AUTOMATIQUEMENT au build de prod — génération idempotente (skip si
# déjà sur R2), non fatale (le build n'échoue jamais pour une image), politesse
# réseau. Secret HMAC + base URL : ~/.smdc/media.env (hors repos).
# Projection UMAP du comparateur — À FROID, jamais dans le build. umap-learn tire numba et
# llvmlite : en faire une dépendance de `make deploy` rendrait une mise en ligne otage d'une
# pile de calcul scientifique. La projection ne bouge pas d'un jour à l'autre ; elle vit en
# cache dans le newsroom et `prod-artifacts` se contente de la relire.
# À rejouer quand un lot de fiches arrive dans un pays (le cache se périme sur le compte).
# Ne redessine QUE les pays périmés : UMAP ne ressort pas la même disposition d'un run à
# l'autre, random_state ou pas (mesuré le 2026-10-02, 3 pays sur 13 entre deux runs), donc
# tout redessiner remplacerait des cartes déjà relues sans qu'aucune donnée ait bougé.
# `--force` existe pour le faire exprès.
comparator-projection:
	uv run --group projection python scripts/build_comparator.py --projection

prod-artifacts: validate-corpus
	uv run python scripts/build_prod_artifacts.py
	uv run python scripts/build_gazetteer.py
	uv run python scripts/build_electoral.py
	$(MAKE) scrub-grades
# ⚠️ L'ORDRE EST LA MOITIÉ DU CORRECTIF (Franck, 2026-10-23). Le comparateur lit dc/*.json ;
# construit AVANT le blanchiment, il republiait les lettres de pilier que la fiche retenait —
# 387 fiches, dont les lettres d'Israël si le pays était comparé. Après le scrub, il n'a plus
# accès à ce qu'on retient : la règle est portée par le fichier qu'il lit, pas par une
# condition qu'il faudrait répéter ici. Ne pas le remonter.
	uv run python scripts/build_comparator.py
	-@if [ -f $$HOME/.smdc/media.env ]; then 	  while IFS= read -r kv; do case "$$kv" in ''|\#*) ;; *=*) export "$$kv" ;; esac; done < $$HOME/.smdc/media.env; 	  if [ -n "$$SMDC_MEDIA_BASE" ]; then 	    $(COLLECT).media.satellite --upload || echo "media-sat: non-fatal failure (voir logs)"; 	  else echo "media-sat: SMDC_MEDIA_BASE vide (activer R2 puis renseigner ~/.smdc/media.env)"; fi; 	else echo "media-sat: ~/.smdc/media.env absent — photos sat non générées"; fi
	$(MAKE) sync-api-r2

# Go-live paid-API hook (Franck 2026-07-23): push the freshly built artifacts to
# the PRIVATE API bucket (paid Seau B) via the API repo's own sync script. It is
# GARDÉ + NON FATAL + INERTE — it does NOTHING until BOTH exist: the committed
# script AND its dedicated R2 creds. So a site deploy can never touch the API
# bucket by accident, and never before the API's test key is killed + auth locked
# (P6: the paywall must be shut before the real corpus lands in R2).
# Contract for agent-codeur-API (the Worker lives in the PRIVATE sibling repo
# ../smdc-api — option A, Franck 2026-07-23 — NOT inside this public repo):
#   - script:  ../smdc-api/scripts/sync-r2.sh  (committed there; runs
#              `aws s3 sync … --delete`, excludes zz-*, targets smdc-api-data)
#   - creds:   ~/.smdc/r2-api.env  (KEY=VALUE — AWS_ACCESS_KEY_ID / _SECRET_ACCESS_KEY
#              / endpoint), an S3 R2 token scoped to smdc-api-data ONLY. NOT the
#              média-sat HMAC token (different mechanism + least privilege).
# The script's DATA_DIR defaults to site/public/data, resolved from the make cwd
# (this repo root), so the sibling location does not change what gets synced.
# Env is parsed line-by-line (KEY=VALUE only) — a malformed line is skipped, never
# executed, so a secret can never leak into the build log (cf. the cloudflare.env
# lesson).
# 🔴 LE BLANCHIMENT DES NOTES RETENUES PASSE AVANT TOUT CONSOMMATEUR D'ARTEFACTS.
# (Franck 2026-10-16, « la fiche a raison ».) Il tournait seulement dans `npm run build`,
# donc APRÈS sync-api-r2 : le bucket de l'API payante recevait systématiquement la version
# NON blanchie des artefacts. sync-r2.sh s'en tirait pour les pays en veille parce qu'il
# refait le filtrage de son côté (exclusion `il-*`) — une deuxième écriture de la même règle,
# qui ignorait forcément les fiches « note en attente » apparues depuis.
# Le correctif n'est PAS d'apprendre la règle à un second script : c'est de blanchir AVANT,
# pour que tout consommateur en aval lise des artefacts déjà propres et n'ait rien à savoir.
# Le scrub est idempotent — celui de `npm run build` reste en place et devient un no-op.
scrub-grades:
	node site/scripts/scrub-enveille.mjs

SYNC_R2 ?= ../smdc-api/scripts/sync-r2.sh
sync-api-r2:
	-@if [ -f "$(SYNC_R2)" ] && [ -f "$$HOME/.smdc/r2-api.env" ]; then \
	  while IFS= read -r kv; do case "$$kv" in ''|\#*) ;; *=*) export "$$kv" ;; esac; done < "$$HOME/.smdc/r2-api.env"; \
	  echo "sync-api-r2: pushing published artifacts → smdc-api-data (R2)"; \
	  sh "$(SYNC_R2)" || echo "sync-api-r2: non-fatal failure (see logs)"; \
	else \
	  echo "sync-api-r2: inert — needs $(SYNC_R2) (committed) + ~/.smdc/r2-api.env; API bucket untouched"; \
	fi

# Génération/upload manuel des photos satellite (mêmes règles, à la demande).
media-sat:
	@while IFS= read -r kv; do case "$$kv" in ''|\#*) ;; *=*) export "$$kv" ;; esac; done < $$HOME/.smdc/media.env; 	$(COLLECT).media.satellite --upload

# Deploy the built site to Cloudflare Pages (direct upload — the prod build needs
# the private newsroom, so it happens HERE, never in a public-repo CI).
# One-time setup: `cd site && npx wrangler login` (Franck's Cloudflare account).
# Indexing open since 2026-07-16 (noindex lifted on Franck's call; robots.txt + sitemap served).
# LES TESTS PASSENT AVANT LA MISE EN LIGNE (Franck, 2026-10-21). Ils ne gardaient que le
# poste de travail : `deploy` n'en dépendait pas, et le 2026-10-21 une garde doctrinale rouge
# (A-27, le classement situe et ne juge pas) est partie en production sans rien arrêter. Le
# test ne coûte rien à l'échelle d'un déploiement — la suite tourne en moins de deux secondes,
# le build en deux minutes.
#
# `test` D'ABORD ET SUR SA PROPRE LIGNE, pas en prérequis : make ne garantit pas l'ordre des
# prérequis sous `-j`, et une suite qui tournerait après le build arriverait trop tard.
#
# Pour passer outre en connaissance de cause : `make deploy SANS_TESTS=1`. C'est écrit ici
# pour que ce soit un geste délibéré et visible, pas un réflexe.
# 🔴 BASCULE FAITE LE 2026-11-17 : scoremydatacenter.org et www sont rattachés au WORKER.
# `make deploy` publie donc vers le Worker (`deploy-worker`, plafond 100 000 fichiers).
# L'ancienne publication vers Pages reste sous `deploy-pages` : (1) RETOUR ARRIÈRE — rattacher
# le domaine au projet Pages dans le tableau de bord, `make deploy-pages`, `make purge-cache` ;
# (2) préviz `PREVIZ=1 make deploy-pages` (Pages a un environnement par branche, pas le Worker).
# Pages est gardé intact quelques semaines comme roue de secours, puis supprimé (décision Franck).
deploy:
	@if [ -n "$(PREVIZ)" ]; then echo "deploy : PREVIZ passe par Pages — PREVIZ=1 make deploy-pages"; exit 1; fi
	$(MAKE) deploy-worker

deploy-pages:
# 🔴 D'ABORD : OÙ VA CE DÉPLOIEMENT. Le 2026-11-06, `make deploy` lancé depuis une
# branche a téléversé 17 764 fichiers, annoncé « Deployment complete », purgé le cache
# et rendu 0 — dans un environnement PREVIEW. Le site public n'avait pas bougé, et rien
# dans la sortie ne le disait. Ce contrôle ne demande aucun artefact : il passe en tête.
	uv run python scripts/check_branche_de_publication.py
	@if [ -z "$(SANS_TESTS)" ]; then $(MAKE) test; \
	  else echo "⚠ deploy: tests SAUTÉS (SANS_TESTS=1) — mise en ligne sans filet"; fi
	$(MAKE) build
# 🔴 DERNIÈRE BARRIÈRE. Le 2026-10-25 un `astro build` lancé seul (pour gagner 150 s de
# rebuild) a produit un dist contenant les 3 283 fiches JSON COMPLÈTES : le blanchiment
# anti-pillage ne tourne que dans `make build`. Seule la limite de fichiers de Cloudflare
# a empêché la publication, par hasard. Aucun test ne peut voir ça — ils tournent avant le
# build. La vérification porte donc sur ce qui PART, juste avant que ça parte.
	uv run python scripts/check_dist_pruned.py
	uv run python scripts/check_no_legislation.py
	uv run python scripts/check_titres_servis.py
	uv run python scripts/check_liens_servis.py
	uv run python scripts/check_langue_servie.py
	uv run python scripts/check_langue_en_preparation_absente.py
	uv run python scripts/check_codes_bruts_servis.py
	uv run python scripts/check_rapport_retire.py
	uv run python scripts/check_langue_donnee_servie.py
	uv run python scripts/check_vocabulaire_esg.py
# 🔴 LE PLAFOND, JUSTE AVANT LE DÉPART. Le 2026-11-06 wrangler a refusé 24 047 fichiers
# (limite 20 000 par déploiement, refus TOTAL) après que la suite, le build et les sept
# barrières soient passés : la panne arrive au dernier geste, quand tout a déjà coûté.
	uv run python scripts/check_plafond_fichiers.py
	cd site && npx wrangler pages deploy dist --project-name=scoremydatacenter --commit-dirty=true
	$(MAKE) purge-cache

# 🔴 LA MÊME MISE EN LIGNE, VERS UN WORKER (2026-11-13). Cloudflare Pages refuse un
# déploiement au-delà de 20 000 fichiers, en entier ; le site en compte ~18 400 et chaque
# langue de pays en ajoute. Un Worker avec fichiers statiques en accepte 100 000 sur le
# forfait Workers Paid (pris le 2026-11-09). `site/wrangler.worker.jsonc` décrit ce Worker :
# le même `dist`, les mêmes fonctions /api/* derrière un petit routeur (`site/worker/`), les
# mêmes liaisons D1 et R2.
#
# LES DEUX CIBLES COEXISTENT jusqu'à la bascule du domaine : `deploy` publie vers Pages,
# `deploy-worker` vers le Worker, et c'est le domaine rattaché qui décide lequel est lu.
# Tant que scoremydatacenter.org est rattaché à Pages, `deploy-worker` publie un Worker que
# personne ne lit — et après la bascule, c'est `deploy` qui publie dans le vide. La cible
# qui sert le public est donc UNE décision, à ne pas laisser aux deux commandes.
#
# MÊME SUITE DE BARRIÈRES, DANS LE MÊME ORDRE : branche, tests, build, les contrôles de ce
# qui part, le plafond (celui du Worker : `CIBLE=worker`), l'envoi, la purge du cache.
# `scripts/compare_pages_worker.py` a mesuré, avant la bascule, que le Worker rend ce que
# rend Pages ; il se rejoue contre deux serveurs locaux si la configuration change.
# Le secret RESEND_API_KEY se pose une fois sur le Worker (`wrangler secret put`, à la
# main) : il ne suit pas celui du projet Pages.
#
# 🔴 PAS DE PRÉVIZ ICI. `PREVIZ=1 make deploy` range le résultat dans un environnement à
# part, parce que Pages en a un par branche. Un Worker n'en a pas : `wrangler deploy`
# remplace LE Worker, d'où qu'on parte. Laisser passer PREVIZ=1 publierait une branche en
# production en croyant faire un essai — l'erreur du 2026-11-06, à l'envers.
deploy-worker:
	@if [ -n "$(PREVIZ)" ]; then echo "deploy-worker : PREVIZ n'existe pas pour un Worker — wrangler deploy remplace la production. Pour un essai : cd site && npx wrangler dev --config wrangler.worker.jsonc"; exit 1; fi
	uv run python scripts/check_branche_de_publication.py
	@if [ -z "$(SANS_TESTS)" ]; then $(MAKE) test; \
	  else echo "⚠ deploy-worker: tests SAUTÉS (SANS_TESTS=1) — mise en ligne sans filet"; fi
	$(MAKE) build
	uv run python scripts/check_dist_pruned.py
	uv run python scripts/check_no_legislation.py
	uv run python scripts/check_titres_servis.py
	uv run python scripts/check_liens_servis.py
	uv run python scripts/check_langue_servie.py
	uv run python scripts/check_langue_en_preparation_absente.py
	uv run python scripts/check_codes_bruts_servis.py
	uv run python scripts/check_rapport_retire.py
	uv run python scripts/check_langue_donnee_servie.py
	uv run python scripts/check_vocabulaire_esg.py
	CIBLE=worker uv run python scripts/check_plafond_fichiers.py
# Lot 3 : aucune valeur verrouillée dans ce qui part, puis les valeurs dans KV AVANT les
# pages qui les attendent (un lot refusé arrête tout : pas de page sans ses valeurs).
	uv run python scripts/check_verrou_servi.py
	uv run python scripts/verrou_publier.py
	cd site && npx wrangler deploy --config wrangler.worker.jsonc
	$(MAKE) purge-cache
	uv run python scripts/indexnow_ping.py

# Post-deploy cache purge (Franck 2026-07-22, durci 2026-07-28): a Pages deploy
# does NOT evict the zone edge cache. Enumerating URLs (the old approach) was
# fragile — it only covered /data/*.json + geojson, so any HTML page whose
# bundle hash changed kept serving stale (the map/watchlist rendered from an old
# JS chunk), and every NEW file was missed until someone added it to the list.
# The durable fix is a single "purge_everything": one complete flush of the zone
# after each deploy, immune to whatever files appeared or vanished. It is rate-
# limited to ~1/second per zone (a non-issue for deploys) and needs the SAME
# token as before (Zone > Cache Purge:Edit) + the zone id, in
# ~/.smdc/cloudflare.env (CF_PURGE_TOKEN=... / CF_ZONE_ID=...). Without it:
# skipped with a loud notice (the whole edge stays cached until a dashboard purge).
# The env file is parsed line-by-line (KEY=VALUE only), NEVER sourced/executed —
# a malformed or bare line is skipped, so a secret can never leak into the log
# (2026-07-27 incident: a bare token line was echoed as "command not found").
# Values are then whitespace-stripped: a stray trailing char on CF_ZONE_ID (a
# CRLF file) had been silently malforming the purge URL, so EVERY make purge
# quietly failed — the old target never checked "success", so it went unnoticed
# and looked like recurring "stale edge cache" (root-caused 2026-07-28).
purge-cache:
	@if [ -f $$HOME/.smdc/cloudflare.env ]; then \
	  while IFS= read -r kv; do case "$$kv" in ''|\#*) ;; *=*) export "$$kv" ;; esac; done < $$HOME/.smdc/cloudflare.env; \
	  CF_ZONE_ID=$$(printf '%s' "$$CF_ZONE_ID" | tr -d '[:space:]'); \
	  CF_PURGE_TOKEN=$$(printf '%s' "$$CF_PURGE_TOKEN" | tr -d '[:space:]'); \
	  ok=""; \
	  for try in 1 2; do \
	    ok=$$(curl -s -X POST "https://api.cloudflare.com/client/v4/zones/$$CF_ZONE_ID/purge_cache" \
	      -H "Authorization: Bearer $$CF_PURGE_TOKEN" -H "Content-Type: application/json" \
	      --data '{"purge_everything":true}' | grep -o '"success":[a-z]*' | head -1); \
	    [ "$$ok" = '"success":true' ] && break; \
	    sleep 2; \
	  done; \
	  if [ "$$ok" = '"success":true' ]; then \
	    echo "purge-cache: purge_everything OK — whole edge (HTML + assets + /data) flushed"; \
	  else \
	    echo "purge-cache: purge_everything FAILED after retry — check the token (Zone>Cache Purge:Edit) or purge from the dashboard"; \
	  fi; \
	else \
	  echo "purge-cache: ~/.smdc/cloudflare.env absent — cache NOT purged (create a Zone>Cache Purge:Edit token, else Purge Everything in the dashboard)"; \
	fi

# Regenerate the downloadable one-pager PDFs from the built pages.
# Run after ANY change to site/src/content/questions.ts, then commit the PDFs.
onepager:
	npm run build --prefix site
	(cd site && npx astro preview --port 4399 > /dev/null 2>&1 & echo $$! > /tmp/smdc-preview.pid) && sleep 3
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="site/public/downloads/questions-data-center-fr.pdf" "http://localhost:4399/fr/comprendre/one-pager"
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="site/public/downloads/questions-data-center-en.pdf" "http://localhost:4399/understand/one-pager"
# 🔴 Le néerlandais manquait : la table de copie annonçait `questions-data-center-nl.pdf`,
# la page one-pager néerlandaise existait, et le PDF n'a jamais été imprimé — un lien de
# téléchargement en 404 sur la page « datacenters begrijpen ».
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="site/public/downloads/questions-data-center-nl.pdf" "http://localhost:4399/nl/datacenters-begrijpen/one-pager"
	lsof -ti :4399 | xargs kill 2>/dev/null || true

# Daily veille — detect new FR data-center projects → candidate drafts → digest in the PRIVATE
# newsroom (veille/<date>/). NEVER deploys, NEVER publishes a grade, NEVER sends mail (the send
# leg is CF-side, agent-codeur-site). No LLM needed → a plain daily scheduler runs this directly
# (see pipelines/veille/README.md for the launchd/cron snippet). Commits only the veille/ tree.
VEILLE_OUT ?= ../smdc-newsroom/veille
VEILLE_TIMESPAN ?= 1w
veille-fr:
	$(COLLECT).veille.fr --out $(VEILLE_OUT) --timespan $(VEILLE_TIMESPAN)
	@cd $(VEILLE_OUT)/.. && git add veille && \
	  if git diff --cached --quiet; then echo "veille-fr: rien de neuf"; \
	  else git commit -q -m "veille: digest $$(date +%F)" && (git push -q 2>/dev/null && echo "veille-fr: digest poussé au newsroom" || echo "veille-fr: commit local (push différé — offline?)"); fi

# Daily ACTU — GDELT harvest → Sonnet classifier (news/projet/bruit) → actu.json. Writes the PRIVATE
# archive (newsroom/actu/<date>/, ALL items) + refreshes the DEPLOYED site/public/data/actu/latest.json
# (approved-only — today's items start UNAPPROVED, so nothing new goes public until Franck approves via
# `promote`). Needs the Sonnet key (~/.smdc/llm.env). NEVER deploys/publishes/sends. Commits actu/ only.
NEWSROOM ?= ../smdc-newsroom
ACTU_TIMESPAN ?= 1w
veille-actu:
	$(COLLECT).veille.actu --newsroom $(NEWSROOM) --public-data site/public/data --timespan $(ACTU_TIMESPAN)
	@cd $(NEWSROOM) && git add actu && \
	  if git diff --cached --quiet; then echo "veille-actu: rien de neuf"; \
	  else git commit -q -m "actu: archive $$(date +%F)" && (git push -q 2>/dev/null && echo "veille-actu: archive poussée au newsroom" || echo "veille-actu: commit local (push différé — offline?)"); fi

# Garde d'effondrement (2026-12-01) — DERNIÈRE étape du job veille (`if: always()`). Un robot ou un
# flux sans récolte depuis plus de 7 jours (échec, vide ou manifest absent) écrit `garde` dans son
# manifest du jour, puis le job passe au ROUGE. Elle consigne d'abord (aucun dépôt n'est bloqué) et
# ne sort en erreur qu'après. Le radar veille-fr est resté à 0 du 04-09 au 30-11 avec un cron vert.
garde-robots:
	@rc=0; $(COLLECT).garde_robots --newsroom $(NEWSROOM) || rc=$$?; \
	  cd $(NEWSROOM) && git add -- actu && \
	  if git diff --cached --quiet; then echo "garde-robots: rien à consigner"; \
	  else git commit -q -m "garde-robots: $$(date +%F)" && (git push -q 2>/dev/null && echo "garde-robots: consigné au newsroom" || echo "garde-robots: commit local (push différé — offline?)"); fi; \
	  exit $$rc

# Phase-1 « site vivant » — daily OSM pipeline-project collection → newsroom deposit. DETECTION only
# (like veille-fr): NEVER deploys, NEVER a grade. Feeds the « nouveaux projets » banner downstream.
PROJECTS_OUT ?= ../smdc-newsroom/projects
# Auto-published « en veille » deposit — DEDICATED file, separate from the hand-curated watchlist
# entries (it IS Franck's weekly curation list; remove a line = un-publish at next build). NO grade.
AUTO_WATCHLIST ?= ../smdc-newsroom/calibration/watchlist/eu-projects-auto.json
collect-projects:
	@mkdir -p "$(PROJECTS_OUT)/$$(date +%F)"
	$(COLLECT).press.osm_projects --out "$(PROJECTS_OUT)/$$(date +%F)/osm-pipeline-eu.csv"   # raw detection archive
	$(COLLECT).veille.onboard --publish "$(AUTO_WATCHLIST)"   # auto-deposit clean en-veille (dedup vs served needs a built map.geojson upstream)
	@cd $(PROJECTS_OUT)/.. && git add projects calibration/watchlist && \
	  if git diff --cached --quiet; then echo "collect-projects: rien de neuf"; \
	  else git commit -q -m "projects: collecte OSM + auto-dépôt en-veille $$(date +%F)" && (git push -q 2>/dev/null && echo "collect-projects: poussé au newsroom" || echo "collect-projects: commit local (push différé — offline?)"); fi

# DEPLOY side: regenerate the deployed site/public/data/actu/latest.json from the COMMITTED newsroom
# archives (approved-only, windowed, transient _gate stripped). The CI run's public/data is
# ephemeral → the newsroom is the source of truth. Call this in the site build BEFORE astro build.
# No network, no LLM key. (agent-codeur-site 2026-09-04)
#
# SANS NEWSROOM, ON ÉMET UN FICHIER VIDE SANS TOUCHER AU PAQUET PRIVÉ. Le build Astro importe
# ce JSON à la compilation : absent, il ne compile pas. Jusqu'au 2026-10-02 c'est le module de
# veille qui écrivait le fichier vide, mais il est passé en privé avec le reste de la collecte
# — et la CI, qui n'a pas le newsroom, est tombée sur « No module named 'pipelines' ». Le dépôt
# public ne doit JAMAIS dépendre du privé pour se construire : deux lignes de shell suffisent
# à produire un fichier vide, et elles disent ce qu'elles font.
actu-latest:
	@if [ -d "$(NEWSROOM)" ]; then \
	  $(COLLECT).veille.actu --regen-latest --regen-par-fiche --newsroom $(NEWSROOM) --public-data site/public/data; \
	else \
	  mkdir -p site/public/data/actu; \
	  printf '{"generated_at": null, "items": []}\n' > site/public/data/actu/latest.json; \
	  echo "actu-latest: pas de newsroom, latest.json vide emis (clone public / CI)"; \
	fi
	@# « Dans l'actualité » (Franck 2026-12-01) : la fiche et le portrait importent par-fiche.json au
	@# build. Tant que la lane actu ne le produit pas (ou sans newsroom), on émet un fichier VIDE :
	@# le bloc ne s'affiche alors nulle part, jamais un bloc vide ni un build cassé.
	@test -f site/public/data/actu/par-fiche.json || \
	  { mkdir -p site/public/data/actu; printf '{"generated_at": null, "fiches": {}}\n' > site/public/data/actu/par-fiche.json; \
	    echo "actu-latest: par-fiche.json vide emis"; }

# Weekly status proof (Franck 2026-09-17): PeeringDB → label model → newsroom sidecar
# calibration/status-proof/status_check.json. The next `make prod-artifacts` puts « statut
# vérifié / non vérifié » on every operational fiche. Never edits a fiche, never flips a status,
# never deploys. Refuses to overwrite if the verified count collapses (bad-week guard).
status-proof:
	$(COLLECT).status_proof.run --cal $(NEWSROOM)/calibration
	@cd $(NEWSROOM) && git add calibration/status-proof && \
	  if git diff --cached --quiet; then echo "status-proof: rien de neuf"; \
	  else git commit -q -m "status-proof: vérification hebdo $$(date +%F)" && (git push -q 2>/dev/null && echo "status-proof: poussé au newsroom" || echo "status-proof: commit local (push différé — offline?)"); fi

# LE SUIVEUR (Franck 2026-10-13) : repasse sur les projets NON RÉSOLUS et dit ce qui a bougé.
# Tous les autres crons vont vers l'avant — ils demandent « quoi de neuf ? ». Celui-ci demande
# « qu'est-ce qui a changé sur ce que j'ai déjà ? », la question qui manquait : 45 projets FR
# connus et sourcés dormaient dans un brouillon, qu'on aurait redécouverts un mois plus tard.
# N'ajoute AUCUN scraping : il joint le corpus, la couche watchlist, l'archive de presse et le
# sidecar de preuve de statut. Ne modifie aucune fiche, ne retourne aucun statut, ne déploie pas.
suivi:
	$(COLLECT).suivi.run --cal $(NEWSROOM)/calibration --newsroom $(NEWSROOM)
	@cd $(NEWSROOM) && git add suivi && \
	  if git diff --cached --quiet; then echo "suivi: rien de neuf"; \
	  else git commit -q -m "suivi: passage $$(date +%F)" && (git push -q 2>/dev/null && echo "suivi: poussé au newsroom" || echo "suivi: commit local (push différé — offline?)"); fi

# Le suiveur AVEC qualification Jev (TypeSafe System One) — LOCAL seulement : la clé vit dans
# ~/.smdc/typesafekey.env, comme la clé de déploiement, et n'est pas en CI. Jev répond à trois
# questions FERMÉES par signal (événement, statut impliqué, porte-t-il sur ce site) et la revue
# est TRIÉE par gravité : un abandon avant une étape administrative, une carte nationale en
# dernier. Sans qualification, 67 lignes à plat ne se lisent pas. Mesuré : ~0,0005 $ le passage.
# Plafond de tokens DUR dans le client (jev.PLAFOND_TOKENS), zéro retry.
suivi-qualifie:
	$(COLLECT).suivi.run --cal $(NEWSROOM)/calibration --newsroom $(NEWSROOM) --qualifie
	@cd $(NEWSROOM) && git add suivi && \
	  if git diff --cached --quiet; then echo "suivi: rien de neuf"; \
	  else git commit -q -m "suivi: passage qualifié $$(date +%F)" && (git push -q 2>/dev/null && echo "suivi: poussé au newsroom" || echo "suivi: commit local (push différé — offline?)"); fi

# Moissonneur (Franck 2026-12-01) — passe HEBDOMADAIRE : chaque module (fil actu pour commencer)
# rend des sites cités ; le tronc (newsroom pipelines/moisson, EU) les compare au corpus SERVI,
# rattache ce qui est en stock, fait trier le reste par Jev et écrit moisson/<date>/digest.md.
# Rien n'est publié, aucune fiche n'est écrite : l'agent du pays crée les fiches par le WORKFLOW.
# `--juge jev` se dégrade seul sans TYPESAFE_API_KEY (candidats « non jugés », jamais écartés).
# skrub (2e signal sur les noms) et pandas ne sont pas des dépendances du moteur : --with.
MOISSON_MODULES ?= fil-actu
moisson:
	PYTHONPATH=$(NEWSROOM) uv run --with pandas --with skrub python -m pipelines.moisson.tronc \
	  --modules $(MOISSON_MODULES) --juge jev --newsroom $(NEWSROOM) --cal $(NEWSROOM)/calibration
	@cd $(NEWSROOM) && git add -- moisson && \
	  if git diff --cached --quiet; then echo "moisson: rien de neuf"; \
	  else git commit -q -m "moisson: passage $$(date +%F)" -- moisson && \
	    (git pull -q --rebase && git push -q && echo "moisson: poussé au newsroom" || echo "moisson: commit local (push différé)"); fi

# Distance aux premières habitations (OSM) — un FAIT publié à côté de la note, jamais dedans
# (Franck 2026-09-21 : on ne mesure pas les dB, on mesure l'exposition). Calcule seulement ce qui
# manque (le bâti bouge lentement), écrit le sidecar newsroom et le commit. Ne déploie pas.
habitations:
	$(COLLECT).habitations.run --cal $(NEWSROOM)/calibration $(if $(LIMIT),--limit $(LIMIT),)
	@cd $(NEWSROOM) && git add calibration/habitations && \
	  if git diff --cached --quiet; then echo "habitations: rien de neuf"; \
	  else git commit -q -m "habitations: distance aux premières habitations $$(date +%F)" && (git push -q 2>/dev/null && echo "habitations: poussé au newsroom" || echo "habitations: commit local (push différé)"); fi

# GATE de deploy : valide le CORPUS RÉEL du newsroom (pas les 2 fixtures). Échoue en sortie non-nulle.
#
# Câblé en prérequis de `prod-artifacts`, et pas de `build` : `build` retombe sur `score`
# (fixtures) quand le newsroom n'est pas monté, et le gate refuse par construction un corpus
# tronqué — il bloquerait alors un build légitime. `prod-artifacts` ne tourne QUE avec le
# newsroom, donc c'est là que le gate a un sens.
#
# Il passe aussi AVANT `sync-api-r2` : `prod-artifacts` publie les artefacts dans le bucket
# API au passage, donc « builder pour voir » expose déjà les données. Rien ne doit partir
# vers R2 sans que le corpus réel soit validé (constaté le 2026-09-30).
validate-corpus:
	uv run python scripts/validate_corpus.py

# Contrôle des liens de documents (spec du dictionnaire §6, Franck 2026-11-21).
# À l'écriture : seuls les liens nouveaux ou modifiés depuis HEAD de la newsroom (réseau).
# Routine : échantillon par hôte, balayage d'un hôte seulement s'il casse ; rapport daté dans
# $(NEWSROOM)/analysis/sources/controle-liens/. Code de sortie 1 = quelque chose à faire.
controle-liens-ecriture:
	uv run python scripts/controle_liens.py ecriture

controle-liens:
	uv run python scripts/controle_liens.py routine
