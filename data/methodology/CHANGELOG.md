# Methodology changelog

Every methodology change is a version bump with a rationale and a signatory. No silent weight edits, ever. From iter-1 onward, major/minor versions require sign-off by the independent methodology council.

## 0.7.0 (errata) — 2026-12-04 — L3 : « seuil haut » veut dire seuil haut

- **Décision (Franck Bardol, 2026-12-04, « Seveso, il faut harmoniser, ok seuil », en session
  agent-codeur-site ; relevé sur Vitry pendant l'étude PPRT)** : le libellé servi de
  `seveso_high_within_2km` dit « un établissement Seveso **seuil haut** recensé à moins de 2 km »,
  mais un des deux producteurs posait cette valeur pour TOUT Seveso à 2 km ou moins, seuil bas
  compris. Mesure R&D (`_held-l3-seuil-mesure-2026-12-04/`) : sur 232 fiches servies, **75
  affirmaient un fait faux** (FR 52, GB 20, BE 3) ; 93 (NL 62, PL 18, SE 13) sont illisibles,
  leur registre ne publiant pas le seuil.
- **Règle unique, celle que le libellé annonce** : seuil HAUT à 2 km ou moins →
  `seveso_high_within_2km` ; sinon, tout Seveso (haut ou bas) à 5 km ou moins →
  `seveso_low_within_5km` ; sinon `none_within_5km`, seulement sous un registre qui énumère.
  **Seuil inconnu à 2 km ou moins : la valeur servie est gardée**, jamais remplacée par un
  « non collecté » qui ferait monter la note à cause d'un trou.
- **Aucun poids, aucun seuil de points, aucune catégorie ne change.** Les notes bougent parce que
  des fiches portaient un fait faux. Effet attendu (R&D) : 33 lettres de site, toutes vers le mieux
  (22 D → C, 9 C → B, 2 E → D). Ordre d'application : FR, puis GB/BE ; NL, PL et SE après lecture
  du seuil à la source nationale.
- FR versé (87 fiches) : 45 high → low, 6 high → none (Paris : le Seveso de la lecture d'octobre
  était géocodé au point zéro de Paris ; registre actuel : aucun Seveso à 5 km ou moins).
- Signataire : décision Franck Bardol ; mesure agent-RD ; collecte agent-data-pipeline-FR ;
  `agent-codeur-site`.

## 0.7.0 — 2026-12-04 — L3 : catégorie « dans le périmètre d'un PPRT »

- **Décision (Franck Bardol, 2026-12-04, « go catégorie in_pprt_perimeter », en session
  agent-calibration-ML/R&D ; option 3 de l'étude PPRT, mesurée sur 405 fiches FR,
  `smdc-newsroom/_held-l3-pprt-etude-2026-12-04-b/`)**.
- **L3 gagne la catégorie `in_pprt_perimeter` (20 points)**, au même niveau que
  `seveso_high_within_2km`. Source : zonage réglementaire officiel du plan de prévention des
  risques technologiques (Géorisques, GASPAR). Elle est **prioritaire** sur les bandes de
  distance : un site DANS un zonage PPRT prend cette valeur, quelle que soit sa bande Seveso.
  Zonage illisible (PPRT non numérisé) : la valeur actuelle reste.
- **Les bandes de distance ne bougent pas.** Un remplacement des bandes par le seul PPRT a été
  mesuré puis écarté : 35 lettres de site auraient changé, presque toutes vers le mieux, alors
  qu'un Seveso seuil bas n'a jamais de PPRT et qu'« hors périmètre » ne veut pas dire « sans
  risque ».
- **Pourquoi une valeur distincte** : un PPRT couvre aussi des installations hors registre
  Seveso (pyrotechnie militaire, Toulon). Servir « Seveso seuil haut à moins de 2 km » pour un
  tel site publierait un fait faux.
- **Effet mesuré par l'étude (collecte figée, 405 fiches FR)** : libellé changé sur 3 fiches
  (Toulon, Romans, Vitry), note changée sur 1 (fr-xl360-toulon 60,3 → 55,6, pilier d'impact
  local C → D, lettre du site C inchangée), 0 lettre de site. Le moteur seul ne change rien au
  corpus servi : l'effet arrive avec le versement des valeurs par la collecte L3.
- Règle « plus contraint » (stats) : `in_pprt_perimeter` compte comme une friction, au même
  titre que `seveso_high_within_2km`.
- Signataire : décision Franck Bardol ; spécification agent-calibration-ML/R&D ; code
  `agent-codeur-site`.

## 0.6.0 — 2026-12-03 — L6/L7 sortent de la note

- **Décision (Franck Bardol, 2026-12-03, « a pour le 2 », en session agent-codeur-site ; relevé par
  la relecture native de l'édition allemande, L6 point 31)** : la fiche déclarait L6 (contestation
  observée) et L7 (position des élus) « hors note » — la note mesure le site, pas la contestation —
  pendant que la grille leur gardait 20 % et 15 % du pilier d'impact local. Deux pages publiques
  se contredisaient.
- **L6 et L7 deviennent INFORMATIONNELS**, sur le modèle de L4/L5 en v0.5.0 : publiés, jamais
  notés ; `weight_in_pillar: 0`, `retired_weight_in_pillar` 0,20 et 0,15 (GATE 3 les somme) ;
  poids retiré, NON redistribué. Les poids de base L1–L3 ne bougent pas.
- **Effet mesuré sur le corpus servi (3 790 fiches, moteur v0.6.0 contre v0.5.0, données
  constantes)** : **0 lettre et 0 score** changés, sur les deux axes (L6/L7 sont vides partout).
  Mais leur poids comptait dans la confiance comme une lacune permanente : la **documentation de
  site monte sur 1 365 fiches** (1 310 faible → moyenne, 55 moyenne → solide) et la confiance
  globale sur 112 (111 faible → moyenne, 1 moyenne → haute). C'est l'effet voulu : on cesse de
  compter comme un manque deux indicateurs que personne ne collecte.
- Fixture `zz-test-alpha` (L6/L7 renseignés, favorables) : site 78,9 → 74,7 (B tient), pilier
  d'impact local B → D. Journal : `methodology_change` sur les deux fixtures.
- Textes : « 22 indicateurs notés » (+ 4 informationnels : L4–L7) ; la méthodologie affiche
  « hors note » au lieu d'un coefficient pour les informationnels, et explique sous le tableau
  que les coefficients d'un pilier se ramènent à 100 % sur les indicateurs pris en compte.
- Signataire : décision Franck Bardol ; code `agent-codeur-site`.

## 0.5.0 (errata) — 2026-11-16 — F3 : « TVB » sort du libellé

- **Décision (Franck Bardol, 2026-11-16, « oui prépare la PR et mets tout en prod » ; relevé par
  data-pipeline-EU au premier lot F3 suisse)** : le libellé servi de F3 était « Continuités
  écologiques (TVB) » sur TOUTES les fiches. La TVB (trame verte et bleue) est un instrument
  FRANÇAIS : sur une fiche suisse, l'étiquette affirmait une source qui n'est pas la sienne. Libellé
  ramené à « Continuités écologiques » (fr/en/nl) ; la description nomme le réseau du pays en
  exemple (TVB en France, corridors OFEV en Suisse). Le nom de la source nationale reste dans le
  titre de la source de chaque fiche. **Aucun poids, aucun seuil, aucune valeur ne change : pas une
  note du corpus ne bouge.**
- Signataire : décision Franck Bardol ; libellé `agent-codeur-site`.

## 0.5.0 — 2026-11-16 — L4/L5 sortent de la note ; F5 peut être SANS OBJET

- **Décision (Franck Bardol, 2026-11-16, « oui, code les deux et mets en prod », en session
  agent-codeur-site ; avis R&D : le blocage était de décision, pas de R&D ; demande portée par
  data-pipeline-EU).**
- **L4 (emplois annoncés) et L5 (retombées fiscales) deviennent INFORMATIONNELS** — publiés
  quand ils existent, jamais notés, jamais exigés par GATE 8 (dans ses DEUX implémentations,
  `engine/validate.py` et `scripts/validate_corpus.py`, par l'exemption informationnelle déjà
  en place). Pourquoi : l'indicateur est presque toujours vide (L4 renseigné sur 1 fiche, L5 sur
  2, sur 3 383 ; 3 L4 `missing`), et un L4 `missing` comptait **0** sur l'axe projet — une absence
  d'annonce d'emplois punissait le projet comme une opacité, alors qu'elle ne dit rien de lui.
  Un informationnel `missing` ne vaut plus 0 (`scoring._substantive`).
- **Poids RETIRÉ, NON REDISTRIBUÉ.** L4 (0,15) et L5 (0,10) passent à `weight_in_pillar: 0` et
  déclarent `retired_weight_in_pillar` ; GATE 3 somme les deux. Les poids de base du pilier impact
  local NE BOUGENT PAS. Une redistribution proportionnelle a été essayée puis écartée sur mesure :
  la note ne changeait pas (la moyenne d'un pilier se renormalise), mais la **documentation de site
  baissait sur 1 382 fiches** (L6/L7, presque toujours vides, auraient pesé plus lourd) et 23
  confiances passaient de moyenne à basse — un effet que personne n'avait décidé.
- **Nouveau statut d'entrée `not_applicable` (« sans objet »)** : l'instrument ne s'applique pas à
  CE site. Cas déclencheur : F5 (mesures ERC) pour `ch-infomaniak-d4`, 1,25 MW en sous-sol, sous le
  seuil de l'étude d'impact. Sémantique : l'indicateur est retiré des définitions de la fiche —
  agrégat, couverture, « a-t-on regardé le projet », confiance, sous-notes ; ni 0 (`missing`) ni
  lacune (`not_collected`). Gardes : permis SEULEMENT sur un indicateur qui déclare
  `not_applicable_allowed` (F5 seul aujourd'hui ; GATE 8 refuse ailleurs, dans les deux
  implémentations), et le schéma exige une `source` qui dit POURQUOI (le seuil, la lecture). Sans
  ces deux gardes, « sans objet » serait une sortie gratuite de la note. La primitive
  `plage_bands._not_applicable` (applicabilité par PAYS, bloc base) est distincte et inchangée.
- **Effet mesuré sur le corpus servi (3 383 fiches, moteur v0.5.0 contre v0.4.0, données
  constantes)** : **0 note de site** changée ; **0 confiance** et **0 documentation** changées ;
  axe projet : `fr-equinix-pa15x-hyperscale-2-meudon` C 53,2 → **C 61,5** (son L4 `missing` = 0 ne
  pénalise plus), `fr-campus-ia-fouju` C 54,8 → **C 54,5** (son L4 annoncé ne le portait plus),
  `ch-infomaniak-d4` insufficient_data → note calculable (couverture 0,367 → 0,429) — **retenue par
  GATE 8** tant que F5/T1/T2 ne sont pas collectés : data-pipeline-EU les écrit (F5 sans objet,
  T1, T2) en un lot vert ; 51 autres fiches voient seulement la couverture de leur axe projet
  bouger sous le seuil (toujours insufficient_data). Sous-note d'impact local : 3 fiches bougent
  (celles qui renseignaient L4/L5). Fixtures : `zz-test-alpha` projet C 50,6 → D 49,2 (son L4 de
  37,5 emplois/100 MW sortait de la note ; cas rétrospectif re-pincé à D), re-noté
  `methodology_change`.
- Copie : « 26 indicateurs » → **24** (le nombre annoncé est celui de la note, pas du catalogue).
- Signataire : **décision Franck Bardol (2026-11-16)** ; moteur, schéma et gardes
  `agent-codeur-site` ; données `data-pipeline-EU`.

## 0.4.0 — 2026-11-08 — L2 : le dénominateur devient le BASSIN (50 km), et la note devient une COURBE

- **Décision (Franck Bardol, 2026-11-08, « bassin + courbe aujourd'hui », en session agent-codeur-site)** :
  L2 (« capacité d'absorption ») ne se rapporte plus à la population de la COMMUNE mais à celle du
  **bassin de 50 km** autour du site, et sa note passe des paliers 1/10/100 à une **courbe log-linéaire
  absolue**. Mot de Franck : *« un site irrigue un bassin, pas juste une commune ; les emplois ne se
  comptent pas sur UNE commune mais sur un bassin »*. Libellé, description et source réécrits en
  conséquence (`vs commune` → `vs bassin de population` ; `INSEE` → `GHS-POP R2023A (JRC)`), en fr/en/nl.
- **Pourquoi le dénominateur.** Rapporté à une commune, un méga-site posé dans un village obtenait le
  MEILLEUR score d'absorption (Fouju, 1400 MW pour ~650 habitants : L2 au plancher favorable), sur
  l'indicateur dont le garde-fou dit l'inverse. Le bassin est **agnostique à la frontière administrative**
  (la commune sous-compte les voisins, le comté américain sur-compte via des villes lointaines) et
  **comparable d'un pays à l'autre** — mesuré sur raster GHS-POP (modélisé/dasymétrique : comparable, pas
  exact). Le passage au bassin est **net-favorable** pour les sites isolés, et il est **déclaré comme tel**,
  pas caché : une zone peu peuplée pèse davantage, c'est un effet réel, pas une pénalité.
- **Pourquoi la courbe.** Les paliers 1/10/100 étaient calés sur des ratios de COMMUNE ; rapportés à un
  bassin, 265 des 275 L2 chiffrées passaient sous le premier palier — l'indicateur cessait de discriminer
  (3 valeurs servies distinctes). La courbe est **absolue** (ancrée par le sens, pas par les quantiles du
  corpus) : 100 à un ratio ≤ 1e-4 MW/1000 hab (data center négligeable à l'échelle du bassin), 0 à ≥ 1e2
  (charge qui écrase la population locale), linéaire en log10 entre, écrêtée. Elle est **≤ les anciens
  paliers à ratio égal** : à dénominateur égal elle ne peut que baisser ou tenir — c'est elle qui retient
  le flatteur que le bassin seul produirait, tout en séparant les méga-sites.
- **Mécanisme** : `normalization.type` `thresholds` → **`log_linear`** (`ratio_full: 1e-4`, `ratio_zero: 1e2`),
  dispatché par `engine/normalize.py` (`_log_linear`, lève sur un type ou une ancre invalides). Aucun poids,
  aucun seuil de lettre, aucun autre indicateur ne change. **Le plafond déclaratif (60) est inchangé** :
  aucune L2 n'étant `measured` (toutes `announced`/`estimated`), chaque L2 reste bornée à 60 — **la courbe
  n'est visible que là où elle descend sous le plafond.**
- **Effet sur le corpus, mesuré après déploiement (témoin par cause, contrôle à 0 écart contre les artefacts
  publiés)** — un delta de notation se lit sur DEUX verdicts : la lettre ferme (après blanchiment / réserve A)
  ET la note probable (`provisional_band.central`). **Effet de la GRILLE v0.4.0 — la courbe, à données
  constantes : 23 notes probables en baisse (12 C→D, 9 D→E, 2 B→C), 0 hausse, aucune lettre ferme touchée.**
  La courbe est strictement correctrice. De-bunching mesuré : la sous-note d'impact local passe de **3 à 77
  valeurs distinctes servies** (196 au plafond de 60, 79 en dessous) — l'indicateur recommence à distinguer les
  sites, ce qui était l'objet.
- **Deux événements de donnée concurrents, déployés le même jour, nommés et NON confondus avec la grille :**
  (1) la migration du dénominateur vers le bassin de 50 km (décision Franck) aurait, SEULE, révisé **24 notes
  probables américaines À LA HAUSSE** — l'effet net-favorable déclaré — et déplacé 9 lettres fermes françaises
  (4 hausses, dont `fr-campus-ia-fouju` E→D : son L2 reste au plafond dans les deux barèmes, c'est donc l'effet
  bassin assumé, pas la courbe) ; (2) 8 nouvelles puissances US écrites le même soir. 🔑 **La preuve du
  couplage est chiffrée : le bassin seul publiait 24 révisions US à la hausse, la courbe en ramène 23 —
  « bassin + courbe » est un seul changement, pas deux qu'on peut séquencer.** C'est l'arbitrage de Franck
  (bassin + courbe, et non bassin seul) qui a évité de publier ces 24 révisions à la hausse. Le mouvement est
  mesuré par cause et consigné ici, avec son rationale. Le journal par fiche (`score_history`) n'est aujourd'hui
  tenu que sur les fixtures du dépôt public. Sur le corpus servi, 44 fiches portent une entrée — celle du
  2026-07-19 décrite à la 0.1.0 — et aucune depuis : la pratique a eu lieu puis a cessé, et rien ne l'a
  signalé. Dette déclarée.
- **Réparation de donnée liée (côté newsroom, pas la grille)** : 269 fiches servaient une PHRASE de source
  qui nommait encore la commune pendant que la valeur divisait par le bassin (fait faux servi, invisible au
  contrôleur de ratio) → réécrites au gabarit bassin GHS-POP, et le producteur corrigé pour qu'un run futur
  ne réécrive plus la commune. Les 36 fiches à coordonnée fabriquée ne reçoivent PAS de bassin (L2 →
  `not_collected`) : on ne somme pas une population autour d'un centroïde de mairie.
- Signataire : **décision Franck Bardol (« bassin + courbe aujourd'hui », 2026-11-08)** ; grille
  `agent-calibration-index-ML/R&D` ; moteur (`_log_linear`) `agent-codeur-site` ; dénominateur-raster
  et field-ification `data-pipeline-FR` / `-WORLD`.

## 0.3.0 (errata) — 2026-10-26 — F4 : c'est la PARCELLE, pas le bâti

- **Décision (Franck Bardol, 2026-10-26)** : F4 mesure l'emprise au sol du **SITE** — le terrain
  mobilisé par le projet, bâtiments ET voiries, parkings, poste électrique, bassins — et non la
  seule empreinte des bâtiments. Libellé et description précisés dans les deux langues.
  **Aucun poids, aucun seuil, aucune valeur ne change : pas une note du corpus ne bouge.**
- **Pourquoi maintenant.** La collecte a buté dessus. L'ancien libellé, « Surface au sol du
  projet », se lit dans les deux sens, et les deux chiffres figurent côte à côte dans un même
  avis d'autorité environnementale : Meudon donne « emprise totale de 22 178 m² » ET « emprise
  au sol du bâti d'environ 8 640 m² ». L'extracteur des registres AE, lui, traduit déjà
  `emprise_sol_m2` par « Building footprint » — il avait tranché dans l'autre sens, seul.
- **Trois raisons, et la deuxième se vérifie.** (1) Le précédent : la seule autre valeur du
  corpus, Fouju = 70 ha, est sourcée « Le projet se développera sur environ 70 hectares » — le
  terrain. (2) **Les seuils le prouvent** : F4 note à 5 / 20 / 50 ha, quand l'emprise BÂTIE d'un
  data center fait 0,5 à 3 ha. Sous la convention « bâti », toutes les fiches tombent dans la
  première bande à 100 et les bandes 20 et 50 ne sont jamais atteintes — une échelle dont les
  trois quarts supérieurs sont inatteignables n'est pas une échelle. (3) Le pilier est le
  foncier : ce qui est artificialisé, c'est le site, pas l'empreinte de la toiture.
- ⚠️ **Conséquence pour la promotion des registres AE** : on promeut `parcelle_ha`, jamais
  `emprise_sol_m2`. Les deux existent dans les mêmes fichiers (13 et 14 occurrences) ; prendre
  le second remplirait F4 d'empreintes de toiture, mettrait tout le corpus à 100 et ferait
  passer Fouju pour l'anomalie à corriger.
- La version ne bouge pas : une clarification de libellé qui ne déplace aucun score n'est pas un
  changement de méthode, et bumper aurait périmé l'historique de 3 267 fiches sans raison.
- Signataire : Franck Bardol, arbitrage rendu en session (agent-codeur-site).

## 0.3.0 — 2026-10-06 — indicateurs INFORMATIONNELS : publier un fait de contexte sans le noter

- **Décision (Franck Bardol, arbitrage délégué à agent-codeur-site, 2026-10-06)** : le porteur du
  Campus IA de Fouju argumente, dans son dossier de concertation, que l'artificialisation de
  86,5 hectares de terres agricoles est compensée par une désignation régionale et « permet de
  respecter les objectifs Zéro artificialisation nette ». **F2 reste `agricultural`** et la note
  reste E. Quatre raisons : F2 mesure ce que le terrain EST, pas ce qu'un plan prévoit ; la
  source est le porteur de projet, donc une déclaration, jamais un fait constaté ; le dispositif
  invoqué n'existe qu'en Île-de-France et creuserait l'écart France/Europe ; et surtout
  **créditer la désignation serait circulaire** — « un site pré-fléché rencontre moins
  d'opposition » est précisément l'hypothèse que le chantier de validation existe pour éprouver.
- **Ligne de conduite : on suit l'instrument, pas l'intention.** Le jour où le document
  d'urbanisme est effectivement modifié, F2 bougera par la mesure. On enregistre un changement
  quand il est acquis, pas quand il est annoncé.
- **Mécanisme** : nouveau champ de schéma `informational: true`, qui impose `weight_in_pillar: 0`
  et autorise `normalization: null` ; `normalized_score` sort `None` avant de lire la
  normalisation, ce qui dit la doctrine — un fait de contexte n'a pas de sous-score, « oui » n'y
  est ni bon ni mauvais. `mvp` reste **vrai** : un indicateur hors socle n'atteint jamais
  l'artefact publié, et il n'y aurait plus rien à afficher.
- **Deux indicateurs** (pilier Foncier & biodiversité, poids 0) : **F6** désignation à
  l'urbanisation dans un plan supra-communal ; **F7** procédure de mise en compatibilité du
  document d'urbanisme en cours. Valeurs oui/non/inconnu, source obligatoire — et `inconnu`
  exige lui aussi une mention, « non recherché » ou « recherché, non trouvé » : un vide muet se
  lit comme une absence de risque.
- **Affichage** : marque « non noté · fait contextuel » sur la ligne. Sans elle, on publierait
  l'argument d'un porteur à l'endroit exact où le lecteur cherche la note.
- **Effet mesuré sur le corpus** : 1566 fiches re-notées sous 0.2.0 puis 0.3.0 —
  **zéro bascule de lettre, zéro score déplacé, zéro confiance modifiée.**
- **Révision du poids** : seulement sur des issues observées (opposition, recours, abandon),
  c'est-à-dire le registre des cas précurseurs. Pas sur une intuition.

## 0.1.0 (policy note) — 2026-10-16 — US referential mappings: E3 queue-region classes (LBNL) and W2 ATTAINS IR categories

- **Rules (decision Franck Bardol, 2026-10-16 — both tables signed on the US probe's recon
  evidence)**:
  - **E3 (grid congestion)** is read at the REGION/ISO mesh — the grid-zone unit, same logic
    as the eGRID-subregion E1 arbitrage — from the LBNL « Queued Up » compilation (CC BY 4.0,
    vintage pinned in the filename). Region→class table (bands.US_QUEUE_REGION_E3), derived
    from measured end-2025 figures (historical withdrawal rate, median wait to service):
    critical = CAISO, NYISO · high = MISO, SPP, Southeast · moderate = PJM, West, ISO-NE ·
    low = ERCOT. The NL precedent (national class mapped onto the shared e3 bands, documented
    approximation). Every fiche carries its region's measured numbers in provenance — never
    the class alone.
  - **W2 (water-body status)** maps EPA ATTAINS « IR categories » (CWA 303(d)/305(b) national
    vocabulary) onto the SAME W2 enum as WISE/GB (comparability by construction, the GB
    text-mapping precedent): 1→good, 2→moderate, 4→poor, 5→bad, 3 (not assessed)→None —
    never guessed. Deliberately no `very_good`: ATTAINS tests designated-USE attainment, not
    a fine ecological status; « Fully Supporting » does not prove excellence.
- **Effect**: no weight/threshold change; version stays 0.1.0 (referential-mapping policy
  notes, same family as the world-referentials note of 2026-07-27).

## 0.1.0 (policy note) — 2026-10-16 — « règle C-bis » : une fenêtre large porte la note PROBABLE et ses bornes

- **Rule (decision Franck Bardol, 2026-10-16 — amendement de la « règle C » du 2026-09-30, né de
  la sonde US)**: a provisional fiche whose coverage plage is WIDER than the lifecycle floor no
  longer displays a mute « en attente » chip. The band object now carries the **probable grade**
  — the renormalized point over the PRESENT base indicators (no model, no imputation; A stays
  reserved → shown B) — together with its bounds: « probable E · distribué E–C ». The kind stays
  `en_attente` (the window is still wider than the irreducible floor and the display must say
  so); what changes is what it carries. One display rule for the whole corpus — EU en-veille
  fiches gain the same letters; never a per-country display.
- **Companion (internal, never served)**: `knn_expected_score` — the kNN « espérance » (every
  structural gap imputed at the neighbours' median) is a MODEL OUTPUT in the 1c sense
  (`model_estimated`) and stays internal, pinned by the firewall test. Its job is the
  divergence detector: probable vs espérance apart by ≥1 letter → fiche flagged for review.
  It may be promoted to display only by a future signed note, once the domestic (same-country)
  neighbour pool is deep enough.
- **Effect**: no weight/threshold change; version stays 0.1.0 (engine-semantics policy note,
  same precedent as L2-prudence 2026-07-19 and W1 option b 2026-08-02).

## 0.1.0 (policy note) — 2026-08-02 — « W1 option b » : the basin reading is not the site's water fact in desal-dominant jurisdictions

- **Rule (decision Franck Bardol, « W1 option b », 2026-08-02)**: in a jurisdiction whose water
  supply is predominantly desalinated/reclaimed (`water_supply_regime: desal_dominant` —
  declared once per jurisdiction, sourced to the national water authority / FAO AQUASTAT), and
  while the site's own `water_source` is `undisclosed`, the WRI Aqueduct basin stress is **not
  assertable as the site's water reality**: W1 becomes **unknown** — excluded from the score and
  renormalized (base-block semantics), the gap denting confidence (cause `missing_data`). The
  basin reading is kept in provenance as displayable CONTEXT (`w1_water_regime.basin_reading`),
  never as a scored site fact. This is the « on ne note pas l'inconnu » doctrine applied to W1
  (same family as `not_collected`, 2026-07-09).
- **What it does NOT do**: it never credits absence of data — no favorable mapping exists for a
  documented water source yet (deliberately deferred to the first real evidence); `mixed`
  jurisdictions keep the caveated Aqueduct reading (basin freshwater still material); `basin`
  jurisdictions are untouched. Desalination's own costs (energy, brine) are read through
  E1/site facts, not erased.
- **Mechanism**: `world.apply_w1_regime` (exportable — the Gulf inherits by declaring its
  regime value); procedure spec: `1-cadrage/procedure-W1-dessalement-exportable.md`. The
  pre-declared contradictoire lever stays on every fiche (what would move the reading = proof
  of the site's water source).
- **Effect**: no weight/threshold change; version stays 0.1.0 (engine-semantics policy note,
  precedent: L2-prudence 2026-07-19). Applies today to the UNPUBLISHED IL pilot panel (8 sites,
  en veille): W1 leaves the aggregate, site letters move accordingly — recorded before any
  publication, so no published grade moves silently.
- Signatory: decision Franck Bardol (« W1 option b », working session 2026-08-02), implemented
  by Claude (data-pipeline-WORLD).

## 0.1.0 (policy note) — 2026-07-27 — world referentials: Ember (E1) and Sentinel-2 10m LULC (F2)

- **Two referentials enter the citable base** (no weight, threshold or indicator change — new
  SOURCES for existing indicators, world-coverage class like WRI Aqueduct): (1) **Ember yearly
  electricity data** — national grid CO2 intensity, gCO2/kWh, the dataset the IEA and world
  press cite; used where energy-charts serves no zone (any non-ENTSO-E country). A YEARLY mean
  (coarser than the 12-month rolling energy-charts window) — same E1 normalization thresholds
  apply. (2) **Impact Observatory/Esri Sentinel-2 10m annual land cover** (CC BY 4.0) — F2 soil
  status at point anywhere on Earth, mapped onto the SAME category enum as Corine
  (`artificialized | agricultural | natural_or_enaf`), cloud/nodata never guessed. Validated
  against Corine on shared points (Bakki 'built'/'artificialized', Fouju 'crops'/agricultural).
- **What this does NOT change**: A-19 — outside referential-rich countries these bricks feed the
  watchlist and the world screening typology (SOM), never a letter by themselves.
- Signatory: decision Franck Bardol (« go briques mondiales », working session 2026-07-27),
  implemented by Claude (data-pipeline-WORLD).

## 0.1.0 (policy note) — 2026-07-27 — `estimated`: a model output is a third documentation class, never a fact

- **Rule (decision Franck Bardol, option 1c, 2026-07-27)**: a value produced by OUR OWN model
  (today the kNN power estimator, tomorrow any ML fill) enters the system as **`status:
  estimated`** — a full-rank documentation class on the scale `measured > announced >
  estimated`. It is value-bearing and sourced (to the internal model), but it may never be
  served as a fact: the fiche/ranking renders it "~X MW · estimé", and the score treats it AT
  MOST as prudently as an operator claim.
- **Engine semantics** (existing parameters only — no weight, threshold or indicator change;
  version stays 0.1.0): (a) normalization applies the SAME `declarative_score_cap` as
  `announced` — our estimate can never look better-documented than a declaration; (b)
  confidence counts it as a **distinct third cause `model_estimated`** (the pre-mortem
  two-causes discipline extended, never folded into `unverifiable_declarative`), penalized
  with the same `declarative_confidence_penalty`; (c) it re-scores the day a real value lands
  (a measured/announced fill replaces it — never the reverse).
- **Identity contract**: `identity.power_mw_status` (`measured | announced | estimated`) is
  the consumer contract for the fiche/ranking marker; absent = legacy fill.
- **Enforcement**: Gate 10 — an estimated `power_mw` with a value-bearing L2 not marked
  `estimated` (or the reverse) fails the build. An untagged model output is the silent-fact
  leak this class exists to kill.
- **Trigger**: audit 2026-07-27 — 92 FR power fills were kNN estimates mislabeled "DCWatch
  (Hubblo), ODbL", displayed as facts in the ranking and feeding L2 under a false attribution.
  The corpus migration (relabel + tag, newsroom-side) applies this class to that cohort.
- Signatory: decision Franck Bardol (option 1c, working session 2026-07-27), implemented by
  Claude (data-pipeline); rendering follow-up owned by agent-site (« ~X MW · estimé »).

## 0.1.0 (aggregation note) — 2026-07-20 — Indice SITE par pays

- **Objet** : publication d'un agrégat par pays — l'« indice SITE » — calculé par le moteur au
  build (`engine/indices.py` → `indices.json` + `indices_history.json`). **Aucun changement de
  notation** : aucun poids, seuil ou indicateur ne bouge ; les notes de sites sont byte-identiques.
  L'entrée existe parce qu'un agrégat publié est un choix méthodologique opposable (A-16).
- **Règle d'agrégation** : moyenne **équipondérée** des scores SITE continus publiés du pays.
  Rationale : l'indice mesure ce que les territoires offrent ; pondérer par la puissance ferait
  parler les mégawatts (les opérateurs) et non les sites — l'agrégat pondéré MW est publié À CÔTÉ
  (`mw_weighted`) quand ≥ 5 sites du pays communiquent leur puissance, jamais à la place.
- **Périmètre énoncé** : tous les scores site publiés entrent dans la moyenne, y compris les
  sites annoncés (le score site mesure le territoire, valable à T0) ; les dénominateurs
  `n_operational` / `n_announced` sont émis et affichés en pied de carte.
- **Plancher** : n ≥ 5 sites notés, seul critère d'éligibilité (« en veille » en dessous).
  La documentation (médiane des scores doc SITE, bandes solide ≥ 0,75 / moyenne ≥ 0,5 / faible)
  accompagne toujours la lettre — règle n°1 — et ne filtre jamais.
- **Réserve A-25 héritée, dans l'agrégation** : indice ≥ 80 sans `verification_source` dans le
  pays → « B · A réservé », score réel conservé. Jamais un patch d'affichage.
- **Seuils de lettres** : la grille des fiches inchangée (A ≥ 80 · B ≥ 65 · C ≥ 50 · D ≥ 35 ·
  E < 35), désormais exposée en `grade_thresholds` au niveau racine de la méthodo.
- **Historique** : append-only, événements uniquement (changement de lettre, bascule de réserve,
  bascule d'éligibilité, nouveau pays) ; le score continu dérive dans `indices.json`, pas dans
  l'historique. Gate d'idempotence : corpus inchangé ⇒ historique byte-identique.
- Signataire : décision Franck Bardol (signée en session, 2026-07-20), implémentation Claude.

## 0.1.0 (policy note) — 2026-07-19 — L2 power provenance: an aggregator MW is a claim, not a fact

- **Rule (memo signed Franck Bardol, 2026-07-19)**: L2 ("monster ratio", MW per 1000 inhabitants) may
  only carry `status: measured` when its power figure comes from a **regulatory register** (EED —
  e.g. the Dutch RVO disclosure, which states the INSTALLED/RATED basis). A power figure from an
  aggregator, the press or the operator itself is an unverified third-party claim whose basis
  (IT load? grid feed? full-build?) is undeclared — measured wrong 2x-13x against the RVO register
  (DCWatch's own CSV column is `power_total_mw`). Such L2 entries carry `status: announced`:
  the existing declarative cap + confidence penalty apply. No weight, threshold or indicator
  change — existing engine semantics only; version stays 0.1.0.
- **Enforcement**: Gate 9 (`engine/validate.py`) blocks a 'measured' L2 on a positively-identified
  non-regulatory figure; lenient on unattributed prose (never promoted NOR accused). Canonical tier
  definition: `pipelines/labels/power_tier.py` (adds an `operator` tier); migration:
  `scripts/migrate_l2_prudence.py`.
- **Effect on the corpus (479 DC)**: 214 L2 entries flipped to announced; **43 site letters move
  down one grade** (B 110→83, C 170→181, D 30→46) — every move recorded in the DC's public
  score_history with this rationale. The 13 letter-fragile DCs were hand-checked first: 3 sourced
  corrections applied (Colt campus 24 MW IT official — aggregator overstated 2.5x; DataOne 400 MW
  announced per primary press), 10 marked "verification attempted, no better source".
- Signatory: decision Franck Bardol (memo 2026-07-19), implemented in working session (Claude).

## 0.1.0 (metadata note) — 2026-07-15 — fill `published_at` (zero scoring change)

- `published_at: null → "2026-07-14"` — the freeze date. The git tag `v0.1.0` remains the primary
  timestamped proof of anteriority (as stated in the FREEZE entry); this fills the schema field so
  the published grid carries its own date, matching the site's "public, versioned and dated" claim.
  No weight, threshold, indicator or version change; grades are byte-identical.
- Signatory: metadata completion on Franck Bardol's instruction (2026-07-15), working session (Claude).

## 0.1.0 — 2026-07-14 — FREEZE

The grid is frozen exactly as calibrated through draft revisions (a)-(i) — **zero scoring change in this entry**: every grade in the corpus is byte-identical before and after the freeze (only version strings move). What the freeze changes is the standing of the grid:

- **`version` drops the `-draft` suffix**; the file becomes `v0.1.0.json` (Gate 5 anteriority: one active version, tagged in git — the tag is the timestamped proof of anteriority).
- **`calibration_status` flips to `calibrated` on 23/24 indicators**, retro-validated against the 311-DC corpus (FR 257, CH 54, BE 2) with the 4 CI anchors green (E-anchor and D-anchor hard assertions among them). **L1 stays `provisional` by construction**: `direction: non_monotonic` cannot claim `calibrated` (schema rule) — its sense is deliberately carried by the ethical lock (`vulnerability_cannot_improve_score`), not by curve fitting; this is a feature of the freeze, not an omission.
- **`parameters.provisional` -> `false`.** Placeholder rationales ("PROVISIONAL — to be calibrated…") are re-stamped "Calibrated at the v0.1.0 freeze"; nuanced calibration notes (WRI severity note, Uptime ranges pending citable reference, tier-3 out-of-MVP rows E5/W5) are kept verbatim as history — they document known limits, and honest limits are part of an opposable method.
- **Known reconciliations carried into v0.1.x**: the 22/24-vs-21 MVP legend discrepancy (initial draft note) reads 22 in MVP since F5 entered (f); beta's rounding-boundary pin (30.0 = E) holds and is re-pinned by the golden snapshot at this freeze.
- **Effect on gates**: the A-27 nominative-ranking gate's freeze condition is now met (its second condition, the D/E contradictoire, is wired since A-26); Gate 5 stops treating the corpus as scored against a draft.
- Signatory: **frozen on Franck Bardol's instruction (« gèle v0.1.0 », 2026-07-14)**; prepared in working session (Claude).

## 0.1.0-draft (i) — 2026-07-11 — the A is reserved: it is proven, never granted by data (A-25)

Surfaced by the EU expansion: very favorable foreign sites (clean-ish grid, no water stress, artificialized land, no Seveso, far from Natura) crossed the site A threshold (≥80) — the FR corpus had only ever reached B, so the "no A" property held by accident, not by construction. An A on the badge that a journalist screenshots reads as "proven excellent", which A-25 forbids: **A = exploitation vérifiée seulement**.

- **New parameter `reserve_A_for_verified: true`** + engine rule (`_reserve_top_grade`): a grade (site OR project/process) that scores A is published one rung down at **B** with `reserved_from: "A"`, UNLESS the DC carries third-party operational verification (any indicator with `verification_source` — the same A-25 unlock signal that flips `announced → measured`). The real score is kept intact; the badge is meant to read "B · A réservé — se prouve en exploitation" (a stated published rule, not a hidden number/letter contradiction). The day an operator proves its operations, the A unlocks by itself.
- **Effect**: no DC in the current corpus (all spatial base facts, zero operator verification) can show A. The one residual site A (nl-northc-rotterdam-zestienhoven, 89.2) becomes B·réservé.
- Sanity: FR corpus unchanged (never reached A), calibration anchors (E/D) untouched, golden zz fixtures unchanged (alpha B, beta E), all gates green.
- ⚠️ **Front-end follow-up (Franck to sign off the wording)**: the badge/fiche must render the `reserved_from` reason ("A réservé, se prouve en exploitation") next to the B so the kept score and the letter never read as a contradiction.
- Signatory: prepared in working session (Claude, for review by Franck Bardol), applying the already-validated A-25 doctrine.

## 0.1.0-draft (h) — 2026-07-09 — calibration iter-2: base thresholds learn to say E

Applied against the pinned 32-DC French corpus (`score_corpus.py`); every move justified, all still `calibration_status: provisional` pending the freeze. Corpus site distribution moves from **6 B / 26 C** (compressed, unable to express A/D/E) to **7 B / 17 C / 7 D / 1 E**; the E-anchor (farmland hyperscaler) reaches its retrospective target and its CI anchor is promoted from `xfail` to a hard assertion.

- **F2 `agricultural` 25 → 0 — a category fix, not tuning**: agricultural land IS part of ENAF (Espaces Naturels, Agricoles et Forestiers); scoring it above `natural_or_enaf` (0) contradicted the ZAN referential this basis cites.
- **F1 .30 → .20 / F2 .25 → .35** — REX 2026-07-07 lesson 5: F1 only sees *designated* zones (Natura 2000/ZNIEFF) and is blind to ordinary plain biodiversity; F2 carries ordinary-habitat destruction. Land pillar still sums to 1.0.
- **E1 .30 → .15 / E2 .25 → .35 / E3 .20 → .25** — E1 (grid carbon) has zero intra-FR variance (one national RTE figure): at .30 it granted every French DC 7.5 free points and masked local grid saturation, the actual siting constraint (Caparéseau S3REnR). E1 regains prominence with per-country bases at internationalization.
- **W1 `high` 30 → 20** — WRI Aqueduct "high" (40–80% baseline withdrawal) is a severe class; 30/100 was generous for siting new load there.
- **Data, not methodology**: L2 (MW per 1000 inhabitants — the cadrage's "monster ratio", base tier-1) computed for the two known-power corpus DCs from INSEE population; it was `missing` corpus-wide despite being deterministic. The corpus fill lives in the private newsroom.
- Sanity held: transparency-floor property test, ethical lock (gate 3) and all gates green; fictional fixtures re-pinned (alpha B 77.7; beta E 30.0 — the rounding-boundary case to be re-pinned at freeze) and golden snapshot regenerated.
- Signatory: calibration iter-2, prepared in working session (Claude, for review by Franck Bardol); to be confirmed or amended by the corpus-order review before the v0.1.0 freeze.

## 0.1.0-draft (g) — 2026-07-09 — `not_collected` vs `missing`: an E of non-extraction is as false as an A of complacency (RED FLAG fix)

- **New indicator status `not_collected`** (schema + engine), distinct from `missing`. `missing` = we READ the public dossier and the commitment is absent → on project/process it scores a hard **0** (verified opacity; hiding never beats disclosing). `not_collected` = **nobody has looked yet** → it is **excluded** from the substantive score (never a 0) and instead **lowers coverage**, pushing project/process toward `insufficient_data`. Root cause fixed: the old single `missing` conflated "not looked" with "verified absent", so an un-harvested project block was branded operator opacity (Fouju came out `E` on project/process with its ICPE dossier fully online but unread by us).
- **Engine — new "did we even look?" guard**: a project/process grade may not rest on governance alone. If no project-block indicator has been looked at (all `not_collected`), the operator has not been examined → `insufficient_data`, never a transparency-floor letter drawn from indicators nobody read. Confidence counts `not_collected` as a data gap (cause `missing_data`), like `missing`.
- **Pipelines** now emit `not_collected` by default for uncovered project/process indicators (base stays `missing` — a base gap is our collection gap, excluded & renormalized, unchanged).
- **Gate 8 (CI)** makes the incoherent state impossible by construction (philosophy A-18): (a) once **T2 attests a public dossier**, a project indicator may be `missing` (an opacity accusation) only with a **read-trace source** — otherwise mark it `not_collected` until harvested; (b) `not_collected` is a draft-only state and **blocks publication**. Schema updated: `missing` may now carry a read-trace source; `not_collected` carries no value/proxies/source.
- No weight, threshold or pillar change — scoring *semantics* only. The zz corpus grades are byte-identical (alpha's F5 gains a read-trace source; its grade is unchanged); the frozen calibration corpus had 315 un-harvested project/process indicators re-labelled `missing → not_collected`, sending Fouju back to `insufficient_data` until its dossier is extracted.
- Rationale & signatory: **decision Franck Bardol, 2026-07-09** — « un E de non-extraction est aussi faux qu'un A de complaisance ». Implemented in working session (Claude Code).

## 0.1.0-draft (f) — 2026-07-09 — F5 (heat recovery / ERC) enters the MVP (calibration iter-1)

- **F5 `mvp: false → true`.** Heat recovery / avoid-reduce-offset measures now score inside the `land_biodiversity` pillar (project block). Trigger: the calibration sprint needs a high anchor, and heat recovery is the single most decisive positive an operator can disclose — keeping it out of MVP made an "A" structurally unreachable. Direction (`encoded_in_scoring`) and normalization (categorical: `heat_recovery_and_erc` 100 / `partial` 50 / `none` 0) are unchanged; the pillar's MVP weights still sum to 1.0 (F1 .30 / F2 .25 / F3 .20 / F4 .15 / F5 .10), so the engine's renormalize-on-present rule needs no edit.
- **`threshold_basis` promoted from `editorial_choice` (PROVISIONAL) to `reference`: ISO/IEC 30134-6 — Energy Reuse Factor (ERF)**, the international standard for data-center waste-heat reuse. The category cut-offs stay `calibration_status: provisional` (to be tuned in phase 5), but the *sense* of the axis is now anchored to a real referential, not to an editorial choice.
- **E5 and W5 unchanged** (still `mvp: false`, tier 3) — this reconciles one of the three out-of-MVP rows flagged at the initial draft (F5 in, E5/W5 deferred), not all three.
- Retrospective calibration anchors posed in CI (`engine/tests/test_calibration_anchors.py`, `xfail(strict=True)`): E-anchor site=E and A-anchor project_process∈{A,B} — both UNMET today (site grid collapses onto B/C; retrospective governance unsourceable), tracked as targets that flip CI red the day calibration reaches them. Live nominative sources pinned in the private newsroom corpus (A-11).
- Version string stays `0.1.0-draft` (draft revisions are tracked as lettered entries here, per this changelog's convention); no weight was silently edited.
- Signatory: calibration sprint iter-1, prepared in working session (Claude Code) for Franck Bardol; category thresholds to be signed at the v0.1.0 freeze.

## 0.1.0-draft (e) — 2026-07-09 — W5 label disambiguation (no scoring change)

- **W5 label renamed**: « WUE mesuré / source d'eau réelle » → « WUE constaté / source d'eau (auto-déclarés) » (en: "Observed WUE / water source (self-reported)"). The old label conflated two independent axes of the schema: `status` (measured vs announced — is the figure actual or promised?) and `nature` (public_fact vs declarative — who produces it?). An operator's observed WUE is *actual* yet *self-reported*: real, but unverifiable without a third party. The new label carries both. Description updated accordingly.
- No weight, threshold, direction or MVP change — labels only.
- Signatory: decision Franck Bardol (working session 2026-07-09, calibration sprint prep), implemented by Claude.

## 0.1.0-draft (d) — 2026-07-05 — methodology-lead review verdicts (COWORK)

- **Points 1-3 validated as-is** (base/pp transparency-floor asymmetry, pillar-weight renormalization, provisional parameters). Noted: the declarative cap and the confidence penalty are NOT a double count — the cap acts on the substantive score, the penalty on the confidence: the two axes of the dual display.
- **New invariant (schema-enforced)**: a `base` indicator can never be declarative (`block: base` ⇒ `nature: public_fact`) — otherwise the renormalize-on-missing rule would become a loophole in the transparency floor.
- **`close_to` removed** (was: asymmetric "close to better grade" gloss). Systematically flattering the operator dents perceived independence; the one-decimal published score already shows boundary proximity. The letter and the number, no editorial gloss. Parameter `borderline_margin` dropped.
- **`insufficient_data` cascades to pillar sub-scores**: a pillar below the coverage floor is never given a punitive letter drawn from unknowns (displaying "local impact: E" while saying "not enough data to grade the operator" was contradictory and attackable). Parameter renamed `min_coverage_project_process` → `min_coverage` (applies to the global project/process grade and to every pillar display sub-score; each graded pillar now publishes its coverage).
- **Ethical lock made executable**: constrained indicators declare a `vulnerability_order` (least → most vulnerable); gate 3 rejects any grid where a more vulnerable category scores higher, and a corpus property test enforces d(site_score)/d(vulnerability) ≤ 0 (same pattern as the transparency floor). L1: `["strong_fit", "neutral", "sensitive"]`.
- Confidence raw score clamped at 0 (defensive).
- Signatory: methodology-lead review (COWORK) relayed by Franck Bardol, implemented in working session (Claude Code).

## 0.1.0-draft (c) — 2026-07-05 — scoring parameters + engine semantics

- New PROVISIONAL parameters (engine bring-up, phase 1b): `declarative_confidence_penalty` 0.5, `confidence_thresholds` {high 0.75, medium 0.45}, `borderline_margin` 3 points.
- Missing-data semantics fixed by the transparency floor: a missing **base** datum (public fact — our collection gap) is excluded and renormalized, reported through confidence (cause `missing_data`); a missing **project/process** datum (operator disclosure) **counts as 0** — hiding can never beat disclosing. `insufficient_data` replaces the project/process letter below 40% weighted coverage; a pillar with zero known indicators is not graded.
- Letters are graded on the **rounded published score** (one decimal): the public number and the public letter can never contradict each other.
- Signatory: draft amendment prepared in working session (Claude Code); all values to be calibrated in phase 5.

## 0.1.0-draft (b) — 2026-07-05 — direction contract (blind-spot fix)

- `direction` is now a mandatory, schema-enforced declaration of each indicator's scoring sense: `lower_is_better` / `higher_is_better` / `encoded_in_scoring` (ordering fully carried by category/rubric scores) / `non_monotonic` (sense unsettled — requires a `calibration_note` and cannot claim `calibrated`). The old `not_applicable` escape hatch is removed.
- `calibration_status` (`provisional` | `calibrated`) replaces the `provisional` boolean on every indicator; the v0.1.0 freeze = flipping all to `calibrated`.
- `constraints` (closed enum — an unknown constraint fails validation instead of silently no-oping).
- **L1 (socio-economic profile)**: `non_monotonic` + constraint `vulnerability_cannot_improve_score` — partly an ethical choice, not empirical: retrospective calibration must never learn "fragile municipality = better grade" (ethical lock, framing note §9). Retro-validation does not settle this alone; the constraint caps it.
- **T1 / CNDP referral**: settled by definition, not by tuning — a CNDP referral is a process signal (neutral-to-positive, never a red flag); controversy is already captured by L6, so scoring it negatively would double-count. Phase-5 calibration must include a T1×L6 collinearity check.
- Working rule: an ambiguous indicator is never a question to the founder — it is `direction: non_monotonic` + `calibration_note` in this file. A missing field IS the blind spot: add the field, don't ask.
- Signatory: draft amendment prepared in working session (Claude Code) upon methodology-lead review (COWORK, 2026-07-05).

## 0.1.0-draft — 2026-07-05

- Initial draft: 24 indicators across 5 pillars (energy 25%, water 20%, land & biodiversity 20%, local impact 20%, transparency & governance 15%), per the v2 indicator grid.
- Dual-score structure: `base` block (site score) vs `project`/`process` blocks (project/process score).
- T1 (consent/governance) is a factualized judgment: procedural proxy rubric only, no verdict — relocated tier 3 → 2.
- E5, W5, F5 marked out of MVP scope (tier 3). Note: the v2 grid legend says 22/24 in MVP but marks these 3 rows out (→ 21) — discrepancy to be reconciled at the v0.1.0 freeze.
- **All weights, thresholds, category scores and parameters are PROVISIONAL** (marked `provisional: true` / `PROVISIONAL` rationales): structural placeholders so the engine can be built. They will be calibrated during the retrospective validation sprint (plan phase 5, ~5 known-outcome cases) and purged before the v0.1.0 freeze.
- Signatory: draft prepared in working session (Claude Code); to be signed by Franck Bardol at the v0.1.0 freeze.
