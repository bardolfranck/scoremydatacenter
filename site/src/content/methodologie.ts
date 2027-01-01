// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// La page « Méthode » — UNE SEULE FOIS, un bloc par langue (i18n §13 : un gabarit, un objet `t` par
// langue, « duplicated pages is how EN silently diverged »).
//
// 🔴 Cette copie vivait en littéral DANS CHACUNE des deux pages. Les clés y étaient à parité
// le jour du comptage — tenues à la main, sans rien qui les tienne demain. Ici il n'y a qu'un
// endroit, et la parité est VÉRIFIÉE par `engine/tests/test_i18n_parity.py`.
//
// 🔴 Le type ne garde RIEN au build : `site/package.json` lance `astro build` SANS
// `astro check`, donc une clé manquante ne casse pas la construction — elle rend `undefined`
// dans la page, en silence. Le garde qui mord est le test pytest, que `make deploy` lance
// AVANT le build. Ne pas confondre les deux.

import type { Langue, LangueDeclaree } from "./langues";
import { cheminDePage } from "../config/routes";

const FR = {
  title: "Méthodologie — ScoreMyDataCenter",
  metaDescription: "La méthode de notation : une note A–E du site, une seconde du projet quand son dossier est public, confiance documentaire, 22 indicateurs en 5 piliers, seuils ancrés sur des référentiels publics. Méthode ouverte, versionnée, datée.",
  tagline: "Observatoire indépendant",
  h1: "Méthodologie",
  banner: "Version <strong>{version}</strong>. La méthode est <strong>publique, versionnée et datée</strong> (antériorité vérifiable) ; le code et la grille sont sur <a href=\"{repo}\" target=\"_blank\" rel=\"noopener\">GitHub</a>.",
  download: "Télécharger la méthodologie",
  print: "Imprimer / PDF",
  oneSentenceH2: "La note en une phrase",
  oneSentence: [
    "<p>Chaque projet reçoit <strong>deux notes de A à E</strong> — une pour le <strong>site</strong> (le contexte que le projet <span class=\"hl-yellow\">subit</span>) et une pour le <strong>projet &amp; processus</strong> (ce que l'opérateur <span class=\"hl-yellow\">choisit</span>) — assorties d'un <strong>niveau de confiance documentaire</strong>. Une note ne s'affiche jamais sans lui ; sous 40 % de couverture, on écrit « données insuffisantes ». On ne note pas l'inconnu.</p>",
    "<p>Le score est calculé à partir des seules valeurs sourcées du fichier de chaque projet.</p>",
    "<p class=\"meth-nerd\">🤓 <strong>Méthode reproductible</strong> : quiconque clone le dépôt et lance <code>make score</code> retombe exactement sur les lettres affichées.</p>",
  ],
  scaleH2: "L'échelle",
  expertCrochet: "💡 La filière note <strong>déjà</strong> en lettres (PI de A à G, DCp de A à I) — mais l'<strong>efficacité</strong> de la machine, auto-déclarée et anonyme. Nous notons l'<strong>acceptabilité</strong> d'un site réel, de l'extérieur. → <a href=\"/fr/normes/\">Les normes, et où nous nous situons</a>.",
  aProvenH2: "Le A se prouve, il ne se promet pas",
  aProvenP: "<p>L'échelle a un sens précis, verrouillé par construction : <i class=\"gl gl-e\">E</i> — opaque, ou vérifié défavorable · <i class=\"gl gl-d\">D</i> / <i class=\"gl gl-c\">C</i> — promesses partielles ou bonnes · <i class=\"gl gl-b\">B</i> — promesses complètes, chiffrées, processus exemplaire · <i class=\"gl gl-a\">A</i> — <strong>réservé à l'exploitation vérifiée</strong>. Un dossier entièrement déclaratif, aussi excellent soit-il, <strong>plafonne mathématiquement sous le <i class=\"gl gl-a\">A</i></strong> : les valeurs annoncées sont notées avec prudence (« annoncé ≠ mesuré »), et seule la preuve lève ce plafond. Personne ne « reçoit » un <i class=\"gl gl-a\">A</i> — on le démontre.</p>",
  aProvenExTitle: "Opérateurs — comment obtenir votre <i class=\"gl gl-a\">A</i>",
  aProvenEx: [
    "<p>Apportez une preuve <strong>tierce</strong> de vos valeurs en exploitation : copie de votre <strong>déclaration EED</strong> transmise au régulateur, certificat d'<strong>audit ISO/IEC 30134</strong> par un organisme accrédité, ou attestation d'un bureau de contrôle — jamais une page marketing. Déposez-la via le canal public de correction (source obligatoire, déclaration d'intérêt). La donnée passe alors d'« annoncée » à « mesurée », le plafond déclaratif saute, et le re-score est <strong>tracé au journal d'audit public</strong>. Aucun courrier à attendre de notre part, aucun paiement — la preuve fait tout.</p>",
    "<p>Deux précisions qui protègent tout le monde. La preuve fait monter votre note <strong>projet &amp; processus</strong> — <strong>jamais celle du site</strong> : le territoire (eau, réseau, sol) est subi, il ne se prouve pas. Et aucune capture possible : pas de paiement, une preuve <strong>tierce</strong>, une note qui ne bouge que parce que des <strong>faits vérifiés</strong> ont bougé.</p>",
  ],
  pillarsH2: "Les 5 piliers",
  bulletinH2: "La note, comme un bulletin scolaire",
  bulletin: [
    "<p>Un data center reçoit un bulletin. Les cinq grands thèmes — les <strong>piliers</strong> — sont les matières : Énergie, Eau, Foncier &amp; biodiversité, Impact local, Transparence &amp; gouvernance. Dans chaque matière, plusieurs « contrôles » — les <strong>indicateurs</strong> — donnent des notes.</p>",
    "<p><strong>Étage 1</strong> : dans chaque pilier, les indicateurs sont moyennés selon leur coefficient interne (un contrôle compte plus qu'un autre).</p>",
    "<p><strong>Étage 2</strong> : les scores de piliers sont moyennés selon les poids ci-dessus. Un principe : <strong>pas de croisement</strong> — un indicateur ne compte que dans son pilier, jamais ailleurs.</p>",
  ],
  exampleTitle: "Exemple (2 piliers, scores déjà normalisés sur 100)",
  exampleItems: [
    "<b>Énergie</b> (poids 25 %) — carbone 80 (coef 0,6) · PUE 40 (coef 0,4) → <b>80×0,6 + 40×0,4 = 64</b>",
    "<b>Eau</b> (poids 20 %) — stress 30 (coef 0,7) · conso 50 (coef 0,3) → <b>30×0,7 + 50×0,3 = 36</b>",
    "Global (poids renormalisés 25/45 et 20/45) → 64×0,56 + 36×0,44 ≈ <b>52</b> → lettre <strong>C</strong> (seuil 50–64)",
  ],
  twoNotesH2: "Deux notes — et ce n'est pas la moyenne des piliers",
  twoNotesP: "<p>C'est la nuance qui surprend. Les deux notes de tête n'agrègent pas par pilier mais <strong>par bloc</strong> : la note <strong>site</strong> = les indicateurs <em>subis</em> (ce que le territoire impose — carbone du réseau, stress hydrique, foncier) ; la note <strong>projet &amp; processus</strong> = les indicateurs <em>choisis</em> (efficacité, refroidissement, concertation, transparence). Les <strong>sous-scores par pilier</strong>, eux, regroupent chaque thématique en mêlant subi et choisi. Les deux découpages sont orthogonaux : <strong>une note ne se lit pas comme la moyenne des piliers affichés.</strong></p>",
  thresholdsH2: "De la mesure à la note — deux familles de seuils",
  thresholdsP: "<p>Chaque indicateur transforme une valeur brute en sous-score 0–100 via un seuil. Ce seuil est posé de deux manières, et la distinction est <strong>déclarée</strong>, pas cachée :</p>",
  thresholdFamilies: [
    "<strong>Famille A — référentiel externe.</strong> On s'ancre sur un standard existant, sourcé et défendable (ISO 30134 pour l'efficacité, Directive Cadre sur l'Eau pour l'état des masses d'eau, WRI Aqueduct pour le stress hydrique…).",
    "<strong>Famille B — ratio éditorial déclaré.</strong> Là où aucune norme n'existe (« quelle taille est trop grosse ? »), on n'invente pas un seuil absolu : on exprime un <strong>ratio contextuel</strong> (projet rapporté à la commune, au bassin) et on <strong>assume le choix éditorial</strong>.",
  ],
  rule: "Règle : <strong>maximiser le référentiel, minimiser l'éditorial — et le déclarer.</strong> La colonne « Référentiel » du détail ci-dessous dit, indicateur par indicateur, sur quoi le seuil s'appuie.",
  lockedH2: "Ce qui est verrouillé par construction",
  locked: [
    "<strong>Annoncé ≠ mesuré</strong> : un chiffre déclaré par l'opérateur est tagué « annoncé », noté avec prudence, re-vérifiable ex-post.",
    "<strong>Plancher de transparence</strong> : divulguer une donnée ne peut jamais dégrader la note par rapport à l'avoir cachée.",
    "<strong>Verrou éthique</strong> : la vulnérabilité d'une commune ne peut jamais améliorer la note d'un projet.",
    "<strong>Électricité produite sur place</strong> : quand l'alimentation <strong>principale</strong> d'un site est produite sur place — prouvée par un permis ou un rapport annuel ; les groupes électrogènes de secours ne comptent pas —, l'intensité carbone du réseau local est affichée à titre indicatif, et la note retient toujours le calcul le moins favorable, avec ou sans elle. Produire son électricité ne peut jamais améliorer la note.",
    "<strong>Firewall « projet ≠ note »</strong> : on aide le projet, jamais la note. La note publique ne bouge que si le <strong>projet réel</strong> change (faits sourcés, re-scoring tracé au journal d'audit) — jamais parce qu'un opérateur a payé.",
    "<strong>Gouvernance</strong> : toute évolution de la grille passe par une version taguée et une entrée de changelog justifiée et signée.",
  ],
  statusH2: "Statut, limites & calibration",
  statusP: "<p>Cette version est <strong>préliminaire et pourra évoluer</strong>. Ce que la note <strong>n'est pas</strong> : un modèle prédictif validé statistiquement, ni un oracle. Ce qu'elle <strong>est</strong> : une <strong>grille experte, sourcée, versionnée et reproductible</strong>, qui applique des seuils ancrés sur des référentiels publics et déclare ses choix éditoriaux.</p>",
  statusItems: [
    "<strong>Poids et seuils provisoires</strong> : ils sont calibrés par <strong>validation rétrospective</strong> sur des cas au dénouement connu (projets acceptés / abandonnés), pas affirmés a priori.",
    "<strong>Traçabilité</strong> : chaque note est datée et rattachée à une version de méthode ; un « A » signifie « le meilleur atteignable aujourd'hui », pas « le meilleur pour toujours ».",
  ],
  refsH2: "Références & standards",
  references: [
    { label: "ISO/IEC 30134 (‑2 PUE · ‑3 REF · ‑8 CUE) — indicateurs de performance des centres de données", url: "https://www.iso.org/standard/63451.html" },
    { label: "EU Code of Conduct for Data Centres (JRC)", url: "https://e3p.jrc.ec.europa.eu/communities/data-centres-code-conduct" },
    { label: "Directive Efficacité Énergétique (EED) 2023/1791 — reporting des data centers", url: "https://eur-lex.europa.eu/eli/dir/2023/1791/oj" },
    { label: "WRI Aqueduct — stress hydrique de bassin", url: "https://www.wri.org/aqueduct" },
    { label: "Directive Cadre sur l'Eau 2000/60/CE — état des masses d'eau", url: "https://eur-lex.europa.eu/eli/dir/2000/60/oj" },
    { label: "ADEME Base Empreinte — facteurs d'émission du réseau", url: "https://base-empreinte.ademe.fr/" },
    { label: "RTE eCO2mix / Caparéseau — carbone et capacité du réseau", url: "https://www.rte-france.com/eco2mix" },
    { label: "Cadre « Social Licence to Operate » — acceptabilité sociale des projets", url: "https://en.wikipedia.org/wiki/Social_license" },
  ],
  detailsSummary: "Voir le détail des 22 indicateurs notés et des 4 informationnels",
  detailsIntro: "<p>Chaque indicateur porte son <strong>coefficient</strong> (poids dans le pilier), son <strong>sens de notation</strong>, la <strong>base de son seuil</strong> (référentiel externe ou choix éditorial déclaré) et sa <strong>source de donnée</strong> — c'est une contrainte de schéma, pas une bonne pratique.</p><p>Dans un pilier, les coefficients ne totalisent pas toujours 100 % : le calcul les ramène à 100 % sur les indicateurs pris en compte. Un indicateur <strong>informationnel</strong> (publié, hors note) en sort, comme une donnée de contexte manquante.</p>",
  coefHorsNote: "hors note",
  th: { indicator: "Indicateur", block: "Bloc", coef: "Coef.", direction: "Sens", thresholdRef: "Référentiel de seuil", source: "Source" },
  blockLabel: { base: "Site (subi)", project: "Projet (choisi)", process: "Processus" },
  dirLabel: { lower_is_better: "plus bas = mieux", higher_is_better: "plus haut = mieux", encoded_in_scoring: "qualitatif", non_monotonic: "nuancé" },
  backHref: "/fr/",
  backLabel: "← Retour à l'accueil",
};

const EN: typeof FR = {
  title: "Methodology — ScoreMyDataCenter",
  metaDescription: "The scoring method: an A–E grade for the site, a second for the project when its dossier is public, documentation confidence, 22 indicators across 5 pillars, thresholds anchored on public referentials. Open, versioned, dated method.",
  tagline: "Independent observatory",
  h1: "Methodology",
  banner: "Version <strong>{version}</strong>. The method is <strong>public, versioned and dated</strong> (verifiable anteriority); the code and the grid are on <a href=\"{repo}\" target=\"_blank\" rel=\"noopener\">GitHub</a>.",
  download: "Download the methodology (FR)",
  print: "Print / PDF",
  oneSentenceH2: "The grade in one sentence",
  oneSentence: [
    "<p>Each project receives <strong>two grades from A to E</strong> — one for the <strong>site</strong> (the context the project <span class=\"hl-yellow\">endures</span>) and one for the <strong>project &amp; process</strong> (what the operator <span class=\"hl-yellow\">chooses</span>) — coupled with a <strong>documentation confidence level</strong>. A grade never appears without it; below 40% coverage we write “insufficient data”. We do not grade the unknown.</p>",
    "<p>The score is computed from the sourced values of each project's file, and nothing else.</p>",
    "<p class=\"meth-nerd\">🤓 <strong>Reproducible method</strong>: anyone who clones the repository and runs <code>make score</code> lands exactly on the displayed letters.</p>",
  ],
  scaleH2: "The scale",
  expertCrochet: "💡 The industry <strong>already</strong> grades in letters (PI from A to G, DCp from A to I) — but the <strong>efficiency</strong> of the machine, self-declared and anonymous. We grade the <strong>acceptability</strong> of a real site, from the outside. → <a href=\"/standards/\">The standards, and where we sit</a>.",
  aProvenH2: "An A is proven, never promised",
  aProvenP: "<p>The scale has a precise meaning, locked by construction: <i class=\"gl gl-e\">E</i> — opaque, or verified unfavorable · <i class=\"gl gl-d\">D</i> / <i class=\"gl gl-c\">C</i> — partial or good promises · <i class=\"gl gl-b\">B</i> — complete, quantified promises and an exemplary process · <i class=\"gl gl-a\">A</i> — <strong>reserved for verified operation</strong>. A fully declarative file, however excellent, <strong>mathematically caps below the <i class=\"gl gl-a\">A</i></strong>: announced values are graded with caution (“announced ≠ measured”), and only proof lifts that cap. Nobody “receives” an <i class=\"gl gl-a\">A</i> — it is demonstrated.</p>",
  aProvenExTitle: "Operators — how to earn your <i class=\"gl gl-a\">A</i>",
  aProvenEx: [
    "<p>Bring <strong>third-party</strong> proof of your values in operation: a copy of your <strong>EED filing</strong> to the regulator, an <strong>ISO/IEC 30134 audit</strong> certificate from an accredited body, or an inspection-office attestation — never a marketing page. Submit it through the public correction channel (source required, declaration of interest). The data then flips from “announced” to “measured”, the declarative cap lifts, and the re-score is <strong>traced in the public audit log</strong>. No letter to wait for, no payment — the proof does everything.</p>",
    "<p>Two clarifications that protect everyone. Proof lifts your <strong>project &amp; process</strong> grade — <strong>never the site grade</strong>: the territory (water, grid, land) is endured, it cannot be proven away. And no capture is possible: no payment, <strong>third-party</strong> proof, a grade that moves only because <strong>verified facts</strong> moved.</p>",
  ],
  pillarsH2: "The 5 pillars",
  bulletinH2: "The grade, like a school report",
  bulletin: [
    "<p>A data center receives a report card. The five main themes — the <strong>pillars</strong> — are the subjects: Energy, Water, Land &amp; biodiversity, Local impact, Transparency &amp; governance. In each subject, several “tests” — the <strong>indicators</strong> — produce marks.</p>",
    "<p><strong>Stage 1</strong>: within each pillar, indicators are averaged by their internal coefficient (one test counts more than another).</p>",
    "<p><strong>Stage 2</strong>: pillar scores are averaged by the weights above. One principle: <strong>no crossover</strong> — an indicator counts in its pillar only, never elsewhere.</p>",
  ],
  exampleTitle: "Example (2 pillars, scores already normalised to 100)",
  exampleItems: [
    "<b>Energy</b> (weight 25%) — carbon 80 (coef 0.6) · PUE 40 (coef 0.4) → <b>80×0.6 + 40×0.4 = 64</b>",
    "<b>Water</b> (weight 20%) — stress 30 (coef 0.7) · consumption 50 (coef 0.3) → <b>30×0.7 + 50×0.3 = 36</b>",
    "Global (weights renormalised 25/45 and 20/45) → 64×0.56 + 36×0.44 ≈ <b>52</b> → letter <strong>C</strong> (threshold 50–64)",
  ],
  twoNotesH2: "Two grades — and it is not the average of the pillars",
  twoNotesP: "<p>This is the nuance that surprises. The two headline grades do not aggregate by pillar but <strong>by block</strong>: the <strong>site</strong> grade = the <em>endured</em> indicators (what the territory imposes — grid carbon, water stress, land); the <strong>project &amp; process</strong> grade = the <em>chosen</em> indicators (efficiency, cooling, consultation, transparency). The <strong>pillar sub-scores</strong> group each theme, mixing endured and chosen. The two groupings are orthogonal: <strong>a grade does not read as the average of the displayed pillars.</strong></p>",
  thresholdsH2: "From measurement to grade — two families of thresholds",
  thresholdsP: "<p>Each indicator turns a raw value into a 0–100 sub-score through a threshold. That threshold is set in two ways, and the distinction is <strong>declared</strong>, not hidden:</p>",
  thresholdFamilies: [
    "<strong>Family A — external referential.</strong> We anchor on an existing, sourced, defensible standard (ISO 30134 for efficiency, the Water Framework Directive for water-body status, WRI Aqueduct for water stress…).",
    "<strong>Family B — declared editorial ratio.</strong> Where no norm exists (“what size is too big?”), we do not invent an absolute threshold: we express a <strong>contextual ratio</strong> (project relative to the municipality, to the basin) and <strong>own the editorial choice</strong>.",
  ],
  rule: "Rule: <strong>maximise the referential, minimise the editorial — and declare it.</strong> The “Threshold referential” column in the detail below states, indicator by indicator, what each threshold rests on.",
  lockedH2: "Locked by construction",
  locked: [
    "<strong>Announced ≠ measured</strong>: a figure declared by the operator is tagged “announced”, graded with caution, re-verifiable ex-post.",
    "<strong>Transparency floor</strong>: disclosing a data point can never degrade the grade relative to hiding it.",
    "<strong>Ethical lock</strong>: a municipality's vulnerability can never improve a project's grade.",
    "<strong>Electricity generated on site</strong>: when a site's <strong>main</strong> power supply is generated on site — proven by a permit or an annual report; backup generators do not count —, the local grid carbon intensity is shown as indicative, and the grade always keeps the less favourable calculation, with or without it. Generating its own electricity can never improve a site's grade.",
    "<strong>“Project ≠ grade” firewall</strong>: we help the project, never the grade. The public grade moves only when the <strong>real project</strong> changes (sourced facts, audit-logged re-scoring) — never because an operator paid.",
    "<strong>Governance</strong>: every grid evolution goes through a tagged version and a justified, signed changelog entry.",
  ],
  statusH2: "Status, limits & calibration",
  statusP: "<p>This version is <strong>preliminary and may evolve</strong>. What the grade <strong>is not</strong>: a statistically validated predictive model, nor an oracle. What it <strong>is</strong>: an <strong>expert, sourced, versioned and reproducible grid</strong>, applying thresholds anchored on public referentials and declaring its editorial choices.</p>",
  statusItems: [
    "<strong>Provisional weights and thresholds</strong>: they are calibrated by <strong>retrospective validation</strong> on known-outcome cases (accepted / abandoned projects), not asserted a priori.",
    "<strong>Traceability</strong>: every grade is dated and tied to a methodology version; an “A” means “the best achievable today”, not “the best forever”.",
  ],
  refsH2: "References & standards",
  references: [
    { label: "ISO/IEC 30134 (‑2 PUE · ‑3 REF · ‑8 CUE) — data centre performance indicators", url: "https://www.iso.org/standard/63451.html" },
    { label: "EU Code of Conduct for Data Centres (JRC)", url: "https://e3p.jrc.ec.europa.eu/communities/data-centres-code-conduct" },
    { label: "Energy Efficiency Directive (EED) 2023/1791 — data centre reporting", url: "https://eur-lex.europa.eu/eli/dir/2023/1791/oj" },
    { label: "WRI Aqueduct — basin water stress", url: "https://www.wri.org/aqueduct" },
    { label: "Water Framework Directive 2000/60/EC — water-body status", url: "https://eur-lex.europa.eu/eli/dir/2000/60/oj" },
    { label: "ADEME Base Empreinte — grid emission factors", url: "https://base-empreinte.ademe.fr/" },
    { label: "RTE eCO2mix / Caparéseau — grid carbon and capacity", url: "https://www.rte-france.com/eco2mix" },
    { label: "“Social Licence to Operate” framework — social acceptability of projects", url: "https://en.wikipedia.org/wiki/Social_license" },
  ],
  detailsSummary: "See the 22 scored indicators and the 4 informational ones in detail",
  detailsIntro: "<p>Each indicator carries its <strong>coefficient</strong> (weight within the pillar), its <strong>scoring direction</strong>, the <strong>basis of its threshold</strong> (external referential or declared editorial choice) and its <strong>data source</strong> — a schema constraint, not a best practice.</p><p>Within a pillar, the coefficients do not always add up to 100%: the calculation brings them back to 100% over the indicators taken into account. An <strong>informational</strong> indicator (published, not scored) is left out, as is a missing context datum.</p>",
  coefHorsNote: "not scored",
  th: { indicator: "Indicator", block: "Block", coef: "Coef.", direction: "Direction", thresholdRef: "Threshold referential", source: "Source" },
  blockLabel: { base: "Site (endured)", project: "Project (chosen)", process: "Process" },
  dirLabel: { lower_is_better: "lower = better", higher_is_better: "higher = better", encoded_in_scoring: "qualitative", non_monotonic: "nuanced" },
  backHref: "/",
  backLabel: "← Back to the home page",
};


// ── NÉERLANDAIS — EN PRÉPARATION, PAS ENCORE SERVI (voir `content/langues.ts`).
// ⚠️ Les valeurs ci-dessous sont encore LE TEXTE FRANÇAIS, copié tel quel. Elles sont là
// pour qu'un traducteur natif ait la source sous les yeux, à sa place dans la structure.
// Elles NE DOIVENT PAS partir en ligne : `nl` n'est pas dans `LANGUES_VIVANTES`, et
// `test_une_langue_ne_devient_vivante_que_traduite` refuse de l'y faire entrer tant que
// ses valeurs sont celles du français.
const NL: typeof FR = {
  title: "Methodologie — ScoreMyDataCenter",
  metaDescription: "De beoordelingsmethode: een cijfer A–E voor de site, een tweede voor het project wanneer het dossier openbaar is, documentair vertrouwen, 22 indicatoren in 5 pijlers, drempels verankerd in publieke referentiekaders. Open, geversioneerde, gedateerde methode.",
  tagline: "Onafhankelijk observatorium",
  h1: "Methodologie",
  banner: "Versie <strong>{version}</strong>. De methode is <strong>openbaar, geversioneerd en gedateerd</strong> (zo is controleerbaar wat er het eerst was); de code en de meetlat staan op <a href=\"{repo}\" target=\"_blank\" rel=\"noopener\">GitHub</a>.",
  download: "Download de methodologie (FR)",
  print: "Afdrukken / PDF",
  oneSentenceH2: "Het cijfer in één zin",
  oneSentence: [
    "<p>Elk project krijgt <strong>twee cijfers van A tot E</strong> — één voor de <strong>site</strong> (de context die het project <span class=\"hl-yellow\">ondergaat</span>) en één voor <strong>project &amp; proces</strong> (wat de exploitant <span class=\"hl-yellow\">kiest</span>) — telkens met een <strong>documentair vertrouwensniveau</strong>. Een cijfer verschijnt nooit zonder dat niveau; onder 40% dekking schrijven we ‘onvoldoende gegevens’. Het onbekende beoordelen we niet.</p>",
    "<p>Het cijfer wordt berekend uit de waarden mét bron in het gegevensbestand van elk project — en uit niets anders.</p>",
    "<p class=\"meth-nerd\">🤓 <strong>Reproduceerbare methode</strong>: wie de repository kloont en <code>make score</code> draait, komt exact uit op de getoonde letters.</p>",
  ],
  scaleH2: "De schaal",
  expertCrochet: "💡 De sector deelt <strong>al</strong> letters uit (PI van A tot G, DCp van A tot I) — maar voor de <strong>efficiëntie</strong> van de machine, zelfgerapporteerd en anoniem. Wij beoordelen de <strong>maatschappelijke acceptatie</strong> van een echte site, van buitenaf. → <a href=\"/nl/normen/\">De normen, en waar wij staan</a>.",
  aProvenH2: "Een A bewijs je, een A beloof je niet",
  aProvenP: "<p>De schaal heeft een precieze betekenis, vergrendeld in de opzet zelf: <i class=\"gl gl-e\">E</i> — ondoorzichtig, of geverifieerd ongunstig · <i class=\"gl gl-d\">D</i> / <i class=\"gl gl-c\">C</i> — gedeeltelijke of goede beloften · <i class=\"gl gl-b\">B</i> — volledige, becijferde beloften en een voorbeeldig proces · <i class=\"gl gl-a\">A</i> — <strong>voorbehouden aan geverifieerde exploitatie</strong>. Een volledig declaratief dossier, hoe uitstekend ook, <strong>blijft wiskundig onder de <i class=\"gl gl-a\">A</i></strong>: aangekondigde waarden worden met voorzichtigheid beoordeeld (‘aangekondigd ≠ gemeten’), en alleen bewijs heft dat plafond op. Niemand ‘krijgt’ een <i class=\"gl gl-a\">A</i> — je toont hem aan.</p>",
  aProvenExTitle: "Exploitanten — zo behaalt u uw <i class=\"gl gl-a\">A</i>",
  aProvenEx: [
    "<p>Lever bewijs <strong>van een onafhankelijke derde</strong> voor uw waarden in exploitatie: een kopie van uw <strong>EED-rapportage</strong> aan de toezichthouder, een <strong>ISO/IEC 30134-auditcertificaat</strong> van een geaccrediteerde instelling, of een attest van een onafhankelijke keuringsinstantie — nooit een marketingpagina. Dien het in via het publieke correctiekanaal (bron verplicht, belangenverklaring). De waarde gaat dan van ‘aangekondigd’ naar ‘gemeten’, het declaratieve plafond vervalt, en de herberekening wordt <strong>vastgelegd in het publieke auditlogboek</strong>. U hoeft op geen enkele brief van ons te wachten, u betaalt niets — het bewijs doet al het werk.</p>",
    "<p>Twee preciseringen die iedereen beschermen. Bewijs verhoogt uw cijfer <strong>project &amp; proces</strong> — <strong>nooit dat van de site</strong>: het gebied (water, net, bodem) is een gegeven en laat zich niet bewijzen. En niemand krijgt er grip op: geen betaling, bewijs van een derde, een cijfer dat alleen beweegt omdat <strong>geverifieerde feiten</strong> zijn veranderd.</p>",
  ],
  pillarsH2: "De 5 pijlers",
  bulletinH2: "Het cijfer, als een schoolrapport",
  bulletin: [
    "<p>Een datacenter krijgt een rapport. De vijf grote thema's — de <strong>pijlers</strong> — zijn de vakken: Energie, Water, Bodem &amp; biodiversiteit, Lokale impact, Transparantie &amp; governance. Binnen elk vak geven meerdere ‘proefwerken’ — de <strong>indicatoren</strong> — cijfers.</p>",
    "<p><strong>Stap 1</strong>: binnen elke pijler worden de indicatoren gemiddeld volgens hun interne coëfficiënt (het ene proefwerk telt zwaarder dan het andere).</p>",
    "<p><strong>Stap 2</strong>: de pijlerscores worden gemiddeld volgens de bovenstaande gewichten. Eén principe: <strong>geen dubbeltelling tussen pijlers</strong> — een indicator telt alleen in zijn eigen pijler, nooit elders.</p>",
  ],
  exampleTitle: "Voorbeeld (2 pijlers, waarden al genormaliseerd op 100)",
  exampleItems: [
    "<b>Energie</b> (gewicht 25%) — koolstof 80 (coëf 0,6) · PUE 40 (coëf 0,4) → <b>80×0,6 + 40×0,4 = 64</b>",
    "<b>Water</b> (gewicht 20%) — stress 30 (coëf 0,7) · verbruik 50 (coëf 0,3) → <b>30×0,7 + 50×0,3 = 36</b>",
    "Totaal (gewichten hernormaliseerd 25/45 en 20/45) → 64×0,56 + 36×0,44 ≈ <b>52</b> → letter <strong>C</strong> (drempel 50–64)",
  ],
  twoNotesH2: "Twee cijfers — en dat is níét het gemiddelde van de pijlers",
  twoNotesP: "<p>Dit is de nuance die verrast. De twee hoofdcijfers aggregeren niet per pijler maar <strong>per blok</strong>: het cijfer <strong>site</strong> = de <em>ondergane</em> indicatoren (wat het gebied oplegt — koolstof van het net, waterstress, bodem); het cijfer <strong>project &amp; proces</strong> = de <em>gekozen</em> indicatoren (efficiëntie, koeling, overleg, transparantie). De <strong>subscores per pijler</strong> groeperen elk thema en mengen daarbij ondergaan en gekozen. De twee indelingen staan haaks op elkaar: <strong>een cijfer laat zich niet lezen als het gemiddelde van de getoonde pijlers.</strong></p>",
  thresholdsH2: "Van meting naar cijfer — twee families van drempels",
  thresholdsP: "<p>Elke indicator zet een ruwe waarde om in een subscore 0–100 via een drempel. Die drempel wordt op twee manieren gelegd, en het onderscheid wordt <strong>openlijk vermeld</strong>, niet verborgen:</p>",
  thresholdFamilies: [
    "<strong>Familie A — extern referentiekader.</strong> We verankeren op een bestaande, gedocumenteerde en verdedigbare standaard (ISO 30134 voor efficiëntie, de Kaderrichtlijn Water voor de toestand van waterlichamen, WRI Aqueduct voor waterstress…).",
    "<strong>Familie B — verklaarde redactionele ratio.</strong> Waar geen norm bestaat (‘hoe groot is te groot?’) verzinnen we geen absolute drempel: we drukken een <strong>contextuele ratio</strong> uit (het project afgezet tegen de gemeente, tegen het stroomgebied) en we <strong>staan voor die redactionele keuze</strong>.",
  ],
  rule: "Regel: <strong>maximaal referentiekader, minimaal redactie — en dat er hardop bij zeggen.</strong> De kolom ‘Referentiekader’ in het detail hieronder zegt, indicator per indicator, waarop de drempel steunt.",
  lockedH2: "Wat in de opzet zelf vergrendeld is",
  locked: [
    "<strong>Aangekondigd ≠ gemeten</strong>: een waarde die de exploitant zelf opgeeft, krijgt het label ‘aangekondigd’, wordt met voorzichtigheid beoordeeld en is achteraf opnieuw verifieerbaar.",
    "<strong>Transparantievloer</strong>: een gegeven openbaar maken kan het cijfer nooit slechter maken dan het verzwijgen.",
    "<strong>Ethisch slot</strong>: de kwetsbaarheid van een gemeente kan het cijfer van een project nooit verbeteren.",
    "<strong>Elektriciteit ter plaatse opgewekt</strong>: wanneer de <strong>hoofdvoeding</strong> van een site ter plaatse wordt opgewekt — aangetoond met een vergunning of een jaarverslag; noodstroomaggregaten tellen niet —, wordt de koolstofintensiteit van het lokale net indicatief getoond, en houdt het cijfer altijd de minst gunstige berekening aan, met of zonder die waarde. Zelf elektriciteit opwekken kan het cijfer nooit verbeteren.",
    "<strong>Firewall ‘project ≠ cijfer’</strong>: we helpen het project, nooit het cijfer. Het publieke cijfer beweegt alleen als het <strong>echte project</strong> verandert (gedocumenteerde feiten, herberekening vastgelegd in het publieke auditlogboek) — nooit omdat een exploitant heeft betaald.",
    "<strong>Governance</strong>: elke wijziging van de meetlat verloopt via een getagde versie en een gemotiveerde, ondertekende changelog-regel.",
  ],
  statusH2: "Status, grenzen & kalibratie",
  statusP: "<p>Deze versie is <strong>voorlopig en kan nog veranderen</strong>. Wat het cijfer <strong>niet</strong> is: een statistisch gevalideerd voorspellend model, en evenmin een orakel. Wat het <strong>wel</strong> is: een <strong>meetlat van experts, gedocumenteerd, geversioneerd en reproduceerbaar</strong>, die drempels toepast die verankerd zijn in publieke referentiekaders en die zijn redactionele keuzes verklaart.</p>",
  statusItems: [
    "<strong>Voorlopige gewichten en drempels</strong>: ze zijn gekalibreerd via <strong>retrospectieve validatie</strong> op gevallen met bekende afloop (aanvaarde / afgebroken projecten), niet a priori geponeerd.",
    "<strong>Traceerbaarheid</strong>: elk cijfer is gedateerd en gekoppeld aan een methodeversie; een ‘A’ betekent ‘het beste dat vandaag haalbaar is’, niet ‘het beste voor altijd’.",
  ],
  refsH2: "Referenties & standaarden",
  references: [
    { label: "ISO/IEC 30134 (‑2 PUE · ‑3 REF · ‑8 CUE) — prestatie-indicatoren voor datacenters", url: "https://www.iso.org/standard/63451.html" },
    { label: "EU Code of Conduct for Data Centres (JRC)", url: "https://e3p.jrc.ec.europa.eu/communities/data-centres-code-conduct" },
    { label: "Energie-efficiëntierichtlijn (EED) 2023/1791 — rapportage voor datacenters", url: "https://eur-lex.europa.eu/eli/dir/2023/1791/oj" },
    { label: "WRI Aqueduct — waterstress per stroomgebied", url: "https://www.wri.org/aqueduct" },
    { label: "Kaderrichtlijn Water 2000/60/EG — toestand van waterlichamen", url: "https://eur-lex.europa.eu/eli/dir/2000/60/oj" },
    { label: "ADEME Base Empreinte — emissiefactoren van het net", url: "https://base-empreinte.ademe.fr/" },
    { label: "RTE eCO2mix / Caparéseau — koolstof en capaciteit van het net", url: "https://www.rte-france.com/eco2mix" },
    { label: "Kader ‘Social Licence to Operate’ — maatschappelijke acceptatie van projecten", url: "https://en.wikipedia.org/wiki/Social_license" },
  ],
  detailsSummary: "Bekijk het detail van de 22 beoordeelde indicatoren en de 4 informatieve",
  detailsIntro: "<p>Elke indicator draagt zijn <strong>coëfficiënt</strong> (gewicht binnen de pijler), zijn <strong>beoordelingsrichting</strong>, de <strong>basis van zijn drempel</strong> (extern referentiekader of verklaarde redactionele keuze) en zijn <strong>databron</strong> — een schemaverplichting, geen vrijblijvende goede praktijk.</p><p>Binnen een pijler tellen de coëfficiënten niet altijd op tot 100%: de berekening brengt ze terug tot 100% over de indicatoren die meetellen. Een <strong>informatieve</strong> indicator (gepubliceerd, niet beoordeeld) valt erbuiten, net als een ontbrekend contextgegeven.</p>",
  coefHorsNote: "niet beoordeeld",
  th: { indicator: "Indicator", block: "Blok", coef: "Coëf.", direction: "Richting", thresholdRef: "Drempelreferentie", source: "Bron" },
  blockLabel: { base: "Site (ondergaan)", project: "Project (gekozen)", process: "Proces" },
  dirLabel: { lower_is_better: "lager = beter", higher_is_better: "hoger = beter", encoded_in_scoring: "kwalitatief", non_monotonic: "genuanceerd" },
  backHref: "/nl/",
  backLabel: "← Terug naar de startpagina",
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par un agent natif (lot C,
// `_held-de-site-c-2026-12-01`), câblé ici dans la structure du néerlandais. AUCUNE page ne
// le sert : `de` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la décision de
// Franck.
// 🔴 LIENS — en attendant les routes /de/ : chaque lien interne part vers la page ANGLAISE
// de la même famille. `cheminDePage("de", …)` retombe sur `EDITION_DE_REPLI` tant que
// `FAMILLES` (config/routes.ts) n'a pas de colonne `de` ; le jour où elle existe, le lien la
// suit sans qu'on rouvre cette table. Un lecteur allemand n'atterrit jamais sur une page
// française.
const DE: typeof FR = {
  title: "Methodik – ScoreMyDataCenter",
  metaDescription: "Die Bewertungsmethode: eine Bewertung A–E für den Standort, eine zweite für das Projekt, wenn dessen Unterlagen öffentlich sind, dokumentarisches Vertrauensniveau, 22 Indikatoren in 5 Säulen, an öffentlichen Referenzrahmen verankerte Schwellen. Offene, versionierte, datierte Methode.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Methodik",
  banner: "Version <strong>{version}</strong>. Die Methode ist <strong>öffentlich, versioniert und datiert</strong> (zeitlicher Vorrang nachweisbar); Code und Raster liegen auf <a href=\"{repo}\" target=\"_blank\" rel=\"noopener\">GitHub</a>.",
  download: "Methodik herunterladen",
  print: "Drucken / PDF",
  oneSentenceH2: "Die Bewertung in einem Satz",
  oneSentence: [
    "<p>Jedes Projekt erhält <strong>zwei Bewertungen von A bis E</strong> – eine für den <strong>Standort</strong> (den Kontext, den das Projekt <span class=\"hl-yellow\">hinnehmen muss</span>) und eine für <strong>Projekt &amp; Verfahren</strong> (das, was der Betreiber <span class=\"hl-yellow\">wählt</span>) –, jeweils mit einem <strong>dokumentarischen Vertrauensniveau</strong>. Eine Bewertung wird nie ohne dieses angezeigt; unter 40 % Abdeckung schreiben wir „unzureichende Datenlage“. Wir bewerten nicht das Unbekannte.</p>",
    "<p>Die Bewertung wird ausschließlich aus den belegten Werten in der Datei jedes Projekts berechnet.</p>",
    "<p class=\"meth-nerd\">🤓 <strong>Reproduzierbare Methode</strong>: Wer das Repository klont und <code>make score</code> ausführt, erhält exakt die angezeigten Buchstaben.</p>",
  ],
  scaleH2: "Die Skala",
  expertCrochet: `💡 Die Branche bewertet <strong>bereits</strong> mit Buchstaben (PI von A bis G, DCp von A bis I) – aber die <strong>Effizienz</strong> der Maschine, auf Eigenangaben beruhend und anonym. Wir bewerten die <strong>gesellschaftliche Akzeptanz</strong> eines realen Standorts, von außen. → <a href="${cheminDePage("de", "normes")}">Die Normen und wo wir stehen</a>.`,
  aProvenH2: "Ein A wird belegt, nicht versprochen",
  aProvenP: "<p>Die Skala hat eine genaue Bedeutung, konstruktionsbedingt festgeschrieben: <i class=\"gl gl-e\">E</i> – intransparent oder geprüft ungünstig · <i class=\"gl gl-d\">D</i> / <i class=\"gl gl-c\">C</i> – teilweise oder gute Versprechen · <i class=\"gl gl-b\">B</i> – vollständige, bezifferte Versprechen, vorbildliches Verfahren · <i class=\"gl gl-a\">A</i> – <strong>dem geprüften Betrieb vorbehalten</strong>. Ein ausschließlich auf Eigenangaben beruhendes Dossier, so hervorragend es auch sein mag, <strong>bleibt mathematisch unter dem <i class=\"gl gl-a\">A</i></strong>: Angekündigte Werte werden vorsichtig bewertet („angekündigt ≠ gemessen“), und nur der Nachweis hebt diese Obergrenze auf. Niemand „erhält“ ein <i class=\"gl gl-a\">A</i> – man weist es nach.</p>",
  aProvenExTitle: "Betreiber – wie Sie Ihr <i class=\"gl gl-a\">A</i> nachweisen",
  aProvenEx: [
    "<p>Erbringen Sie einen Nachweis <strong>Dritter</strong> für Ihre Werte im Betrieb: Kopie Ihrer an die Aufsichtsbehörde übermittelten <strong>EED-Meldung</strong>, Zertifikat eines <strong>Audits nach ISO/IEC 30134</strong> durch eine akkreditierte Stelle oder Bescheinigung einer Prüfstelle – nie eine Marketingseite. Reichen Sie ihn über den öffentlichen Korrekturkanal ein (Quelle verpflichtend, Interessenerklärung). Die Angabe wechselt dann von „angekündigt“ zu „gemessen“, die Obergrenze für Eigenangaben fällt, und die Neubewertung wird <strong>im öffentlichen Prüfprotokoll festgehalten</strong>. Sie müssen auf kein Schreiben von uns warten, keine Zahlung – der Nachweis bewirkt alles.</p>",
    "<p>Zwei Klarstellungen, die alle schützen. Der Nachweis hebt Ihre Bewertung <strong>Projekt &amp; Verfahren</strong> – <strong>nie die des Standorts</strong>: Die Region (Wasser, Netz, Boden) ist gegeben – an ihr ändert ein Nachweis nichts. Und keine Vereinnahmung möglich: keine Zahlung, ein Nachweis <strong>Dritter</strong>, eine Bewertung, die sich nur ändert, weil sich <strong>geprüfte Fakten</strong> geändert haben.</p>",
  ],
  pillarsH2: "Die 5 Säulen",
  bulletinH2: "Die Bewertung, wie ein Schulzeugnis",
  bulletin: [
    "<p>Ein Rechenzentrum erhält ein Zeugnis. Die fünf großen Themen – die <strong>Säulen</strong> – sind die Fächer: Energie, Wasser, Fläche &amp; Biodiversität, Lokale Auswirkungen, Transparenz &amp; Governance. In jedem Fach ergeben mehrere „Prüfungen“ – die <strong>Indikatoren</strong> – Noten.</p>",
    "<p><strong>Stufe 1</strong>: In jeder Säule werden die Indikatoren nach ihrem internen Koeffizienten gemittelt (eine Prüfung zählt mehr als eine andere).</p>",
    "<p><strong>Stufe 2</strong>: Die Säulenwerte werden nach den oben genannten Gewichten gemittelt. Ein Grundsatz: <strong>keine Überkreuzung</strong> – ein Indikator zählt nur in seiner Säule, nie anderswo.</p>",
  ],
  exampleTitle: "Beispiel (2 Säulen, Werte bereits auf 100 normiert)",
  exampleItems: [
    "<b>Energie</b> (Gewicht 25 %) – CO₂ 80 (Koeff. 0,6) · PUE 40 (Koeff. 0,4) → <b>80×0,6 + 40×0,4 = 64</b>",
    "<b>Wasser</b> (Gewicht 20 %) – Stress 30 (Koeff. 0,7) · Verbrauch 50 (Koeff. 0,3) → <b>30×0,7 + 50×0,3 = 36</b>",
    "Gesamt (renormierte Gewichte 25/45 und 20/45) → 64×0,56 + 36×0,44 ≈ <b>52</b> → Buchstabe <strong>C</strong> (Schwelle 50–64)",
  ],
  twoNotesH2: "Zwei Bewertungen – und keine ist der Durchschnitt der Säulen",
  twoNotesP: "<p>Das ist die Feinheit, die überrascht. Die beiden Hauptbewertungen fassen nicht nach Säule zusammen, sondern <strong>nach Block</strong>: die <strong>Standortbewertung</strong> = die <em>vorgegebenen</em> Indikatoren (was die Region vorgibt – CO₂ des Netzes, Wasserstress, Fläche); die Bewertung <strong>Projekt &amp; Verfahren</strong> = die <em>gewählten</em> Indikatoren (Effizienz, Kühlung, Öffentlichkeitsbeteiligung, Transparenz). Die <strong>Teilbewertungen nach Säule</strong> dagegen fassen jedes Thema zusammen und verbinden dabei Vorgegebenes und Gewähltes. Die beiden Einteilungen sind orthogonal: <strong>Eine Bewertung ist nicht als Durchschnitt der angezeigten Säulen zu lesen.</strong></p>",
  thresholdsH2: "Von der Messung zur Bewertung – zwei Arten von Schwellen",
  thresholdsP: "<p>Jeder Indikator wandelt einen Rohwert über eine Schwelle in eine Teilbewertung von 0–100 um. Diese Schwelle wird auf zwei Arten festgelegt, und die Unterscheidung wird <strong>offengelegt</strong>, nicht verborgen:</p>",
  thresholdFamilies: [
    "<strong>Art A – externer Referenzrahmen.</strong> Wir verankern uns an einem bestehenden, belegten und vertretbaren Standard (ISO 30134 für die Effizienz, Wasserrahmenrichtlinie für den Zustand der Wasserkörper, WRI Aqueduct für den Wasserstress …).",
    "<strong>Art B – offengelegtes redaktionelles Verhältnis.</strong> Wo es keine Norm gibt („Welche Größe ist zu groß?“), erfinden wir keine absolute Schwelle: Wir drücken ein <strong>kontextbezogenes Verhältnis</strong> aus (Projekt im Verhältnis zur Gemeinde, zum Einzugsgebiet) und <strong>stehen zu der redaktionellen Entscheidung</strong>.",
  ],
  rule: "Regel: <strong>so viel Referenzrahmen wie möglich, so wenig Redaktionelles wie möglich – und es offenlegen.</strong> Die Spalte „Referenzrahmen“ im Detail unten zeigt Indikator für Indikator, worauf die Schwelle beruht.",
  lockedH2: "Was konstruktionsbedingt festgeschrieben ist",
  locked: [
    "<strong>Angekündigt ≠ gemessen</strong>: Eine vom Betreiber angegebene Zahl wird als „angekündigt“ gekennzeichnet, vorsichtig bewertet und ist nachträglich erneut überprüfbar.",
    "<strong>Transparenzuntergrenze</strong>: Eine Angabe offenzulegen, kann die Bewertung nie verschlechtern im Vergleich dazu, sie zu verbergen.",
    "<strong>Ethische Sperre</strong>: Die Verwundbarkeit einer Gemeinde kann die Bewertung eines Projekts nie verbessern.",
    "<strong>Vor Ort erzeugter Strom</strong>: Wird die <strong>Hauptversorgung</strong> eines Standorts vor Ort erzeugt – belegt durch eine Genehmigung oder einen Jahresbericht; Notstromaggregate zählen nicht –, wird die CO₂-Intensität des lokalen Netzes als Richtwert angezeigt, und die Bewertung behält stets die ungünstigere Berechnung, mit oder ohne diesen Wert. Eigene Stromerzeugung kann die Bewertung nie verbessern.",
    "<strong>Firewall „Projekt ≠ Bewertung“</strong>: Wir helfen dem Projekt, nie der Bewertung. Die öffentliche Bewertung ändert sich nur, wenn sich das <strong>reale Projekt</strong> ändert (belegte Fakten, im Prüfprotokoll festgehaltene Neubewertung) – nie, weil ein Betreiber bezahlt hat.",
    "<strong>Governance</strong>: Jede Änderung des Rasters erfolgt über eine gekennzeichnete Version und einen begründeten, signierten Changelog-Eintrag.",
  ],
  statusH2: "Status, Grenzen & Kalibrierung",
  statusP: "<p>Diese Version ist <strong>vorläufig und kann sich weiterentwickeln</strong>. Was die Bewertung <strong>nicht ist</strong>: ein statistisch validiertes Vorhersagemodell oder ein Orakel. Was sie <strong>ist</strong>: ein <strong>fachkundiges, belegtes, versioniertes und reproduzierbares Raster</strong>, das an öffentlichen Referenzrahmen verankerte Schwellen anwendet und seine redaktionellen Entscheidungen offenlegt.</p>",
  statusItems: [
    "<strong>Vorläufige Gewichte und Schwellen</strong>: Sie werden durch <strong>retrospektive Validierung</strong> an Fällen mit bekanntem Ausgang kalibriert (angenommene / aufgegebene Projekte), nicht a priori behauptet.",
    "<strong>Nachvollziehbarkeit</strong>: Jede Bewertung ist datiert und an eine Methodenversion gebunden; ein „A“ bedeutet „das Beste, was heute erreichbar ist“, nicht „das Beste für immer“.",
  ],
  refsH2: "Referenzen & Standards",
  references: [
    { label: "ISO/IEC 30134 (‑2 PUE · ‑3 REF · ‑8 CUE) – Leistungskennzahlen für Rechenzentren", url: "https://www.iso.org/standard/63451.html" },
    { label: "EU Code of Conduct for Data Centres (JRC)", url: "https://e3p.jrc.ec.europa.eu/communities/data-centres-code-conduct" },
    { label: "Energieeffizienzrichtlinie (EED) 2023/1791 – Berichterstattung der Rechenzentren", url: "https://eur-lex.europa.eu/eli/dir/2023/1791/oj" },
    { label: "WRI Aqueduct – Wasserstress des Einzugsgebiets", url: "https://www.wri.org/aqueduct" },
    { label: "Wasserrahmenrichtlinie 2000/60/EG – Zustand der Wasserkörper", url: "https://eur-lex.europa.eu/eli/dir/2000/60/oj" },
    { label: "ADEME Base Empreinte – Emissionsfaktoren des Netzes", url: "https://base-empreinte.ademe.fr/" },
    { label: "RTE eCO2mix / Caparéseau – CO₂ und Kapazität des Netzes", url: "https://www.rte-france.com/eco2mix" },
    { label: "Rahmen „Social Licence to Operate“ – gesellschaftliche Akzeptanz von Projekten", url: "https://en.wikipedia.org/wiki/Social_license" },
  ],
  detailsSummary: "Detail der 22 bewerteten Indikatoren und der 4 informativen ansehen",
  detailsIntro: "<p>Jeder Indikator trägt seinen <strong>Koeffizienten</strong> (Gewicht in der Säule), seine <strong>Bewertungsrichtung</strong>, die <strong>Grundlage seiner Schwelle</strong> (externer Referenzrahmen oder offengelegte redaktionelle Entscheidung) und seine <strong>Datenquelle</strong> – das ist eine Vorgabe des Schemas, keine bloße gute Praxis.</p><p>Innerhalb einer Säule ergeben die Koeffizienten nicht immer 100 %: Die Berechnung bringt sie über die berücksichtigten Indikatoren auf 100 %. Ein <strong>informativer</strong> Indikator (veröffentlicht, nicht bewertet) bleibt außen vor, ebenso eine fehlende Kontextangabe.</p>",
  coefHorsNote: "nicht bewertet",
  th: { indicator: "Indikator", block: "Block", coef: "Koeff.", direction: "Richtung", thresholdRef: "Referenzrahmen der Schwelle", source: "Quelle" },
  blockLabel: { base: "Standort (vorgegeben)", project: "Projekt (gewählt)", process: "Verfahren" },
  dirLabel: { lower_is_better: "niedriger = besser", higher_is_better: "höher = besser", encoded_in_scoring: "qualitativ", non_monotonic: "differenziert" },
  backHref: `${cheminDePage("de", "accueil")}`,
  backLabel: "← Zurück zur Startseite",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  title: "Metodología — ScoreMyDataCenter",
  metaDescription: "El método de calificación: una calificación A–E del emplazamiento, una segunda del proyecto cuando su expediente es público, confianza documental, 22 indicadores en 5 pilares, umbrales anclados en referenciales públicos. Método abierto, versionado, fechado.",
  tagline: "Observatorio independiente",
  h1: "Metodología",
  banner: "Versión <strong>{version}</strong>. El método es <strong>público, versionado y fechado</strong> (anterioridad verificable); el código y la parrilla están en <a href=\"{repo}\" target=\"_blank\" rel=\"noopener\">GitHub</a>.",
  download: "Descargar la metodología",
  print: "Imprimir / PDF",
  oneSentenceH2: "La calificación en una frase",
  oneSentence: [
    "<p>Cada proyecto recibe <strong>dos calificaciones de A a E</strong> — una para el <strong>emplazamiento</strong> (el contexto que el proyecto <span class=\"hl-yellow\">sufre</span>) y una para el <strong>proyecto y proceso</strong> (lo que el operador <span class=\"hl-yellow\">elige</span>) — acompañadas de un <strong>nivel de confianza documental</strong>. Una calificación nunca se muestra sin él; por debajo del 40 % de cobertura, se escribe «datos insuficientes». No se califica lo desconocido.</p>",
    "<p>El resultado se calcula únicamente a partir de los valores con fuente del archivo de cada proyecto.</p>",
    "<p class=\"meth-nerd\">🤓 <strong>Método reproducible</strong>: quien clona el repositorio y lanza <code>make score</code> obtiene exactamente las letras mostradas.</p>",
  ],
  scaleH2: "La escala",
  expertCrochet: `💡 El sector <strong>ya</strong> califica con letras (PI de A a G, DCp de A a I) — pero la <strong>eficiencia</strong> de la máquina, autodeclarada y anónima. Nosotros calificamos la <strong>aceptación social</strong> de un emplazamiento real, desde fuera. → <a href="${cheminDePage("es", "normes")}">Las normas, y dónde nos situamos</a>.`,
  aProvenH2: "La A se demuestra, no se promete",
  aProvenP: "<p>La escala tiene un sentido preciso, bloqueado por construcción: <i class=\"gl gl-e\">E</i> — opaco, o verificado desfavorable · <i class=\"gl gl-d\">D</i> / <i class=\"gl gl-c\">C</i> — promesas parciales o buenas · <i class=\"gl gl-b\">B</i> — promesas completas, cifradas, proceso ejemplar · <i class=\"gl gl-a\">A</i> — <strong>reservada a la explotación verificada</strong>. Un expediente enteramente declarativo, por excelente que sea, <strong>toca techo matemáticamente por debajo de la <i class=\"gl gl-a\">A</i></strong>: los valores anunciados se califican con prudencia («anunciado ≠ medido»), y solo la prueba levanta ese techo. Nadie «recibe» una <i class=\"gl gl-a\">A</i> — se demuestra.</p>",
  aProvenExTitle: "Operadores — cómo obtener su <i class=\"gl gl-a\">A</i>",
  aProvenEx: [
    "<p>Aporte una prueba de <strong>terceros</strong> de sus valores en explotación: copia de su <strong>declaración EED</strong> transmitida al regulador, certificado de <strong>auditoría ISO/IEC 30134</strong> por un organismo acreditado, o certificación de una entidad de control — nunca una página de marketing. Deposítela por el canal público de corrección (fuente obligatoria, declaración de interés). El dato pasa entonces de «anunciado» a «medido», el techo declarativo salta, y la recalificación queda <strong>trazada en el registro de auditoría público</strong>. Ningún correo que esperar de nuestra parte, ningún pago — la prueba lo hace todo.</p>",
    "<p>Dos precisiones que protegen a todos. La prueba hace subir su calificación de <strong>proyecto y proceso</strong> — <strong>nunca la del emplazamiento</strong>: el territorio (agua, red, suelo) se sufre, no se demuestra. Y ninguna captura posible: sin pago, con una prueba de <strong>terceros</strong>, y una calificación que solo se mueve porque <strong>hechos verificados</strong> se han movido.</p>",
  ],
  pillarsH2: "Los 5 pilares",
  bulletinH2: "La calificación, como un boletín escolar",
  bulletin: [
    "<p>Un centro de datos recibe un boletín. Los cinco grandes temas — los <strong>pilares</strong> — son las asignaturas: Energía, Agua, Suelo y biodiversidad, Impacto local, Transparencia y gobernanza. En cada asignatura, varios «exámenes» — los <strong>indicadores</strong> — dan notas.</p>",
    "<p><strong>Piso 1</strong>: en cada pilar, los indicadores se promedian según su coeficiente interno (un examen cuenta más que otro).</p>",
    "<p><strong>Piso 2</strong>: los resultados de los pilares se promedian según los pesos de arriba. Un principio: <strong>sin cruces</strong> — un indicador solo cuenta en su pilar, nunca en otro.</p>",
  ],
  exampleTitle: "Ejemplo (2 pilares, resultados ya normalizados sobre 100)",
  exampleItems: [
    "<b>Energía</b> (peso 25 %) — carbono 80 (coef. 0,6) · PUE 40 (coef. 0,4) → <b>80×0,6 + 40×0,4 = 64</b>",
    "<b>Agua</b> (peso 20 %) — estrés 30 (coef. 0,7) · consumo 50 (coef. 0,3) → <b>30×0,7 + 50×0,3 = 36</b>",
    "Global (pesos renormalizados 25/45 y 20/45) → 64×0,56 + 36×0,44 ≈ <b>52</b> → letra <strong>C</strong> (umbral 50–64)",
  ],
  twoNotesH2: "Dos calificaciones — y ninguna es la media de los pilares",
  twoNotesP: "<p>Es el matiz que sorprende. Las dos calificaciones de cabecera no agregan por pilar sino <strong>por bloque</strong>: la calificación del <strong>emplazamiento</strong> = los indicadores <em>sufridos</em> (lo que el territorio impone — carbono de la red, estrés hídrico, suelo); la calificación de <strong>proyecto y proceso</strong> = los indicadores <em>elegidos</em> (eficiencia, refrigeración, participación pública, transparencia). Las <strong>subcalificaciones por pilar</strong>, por su parte, agrupan cada temática mezclando lo sufrido y lo elegido. Los dos recortes son ortogonales: <strong>una calificación no se lee como la media de los pilares mostrados.</strong></p>",
  thresholdsH2: "De la medición a la calificación — dos familias de umbrales",
  thresholdsP: "<p>Cada indicador transforma un valor bruto en una subcalificación 0–100 mediante un umbral. Ese umbral se fija de dos maneras, y la distinción se <strong>declara</strong>, no se esconde:</p>",
  thresholdFamilies: [
    "<strong>Familia A — referencial externo.</strong> Nos anclamos en un estándar existente, con fuente y defendible (ISO 30134 para la eficiencia, Directiva Marco del Agua para el estado de las masas de agua, WRI Aqueduct para el estrés hídrico…).",
    "<strong>Familia B — ratio editorial declarado.</strong> Allí donde no existe ninguna norma («¿qué tamaño es demasiado grande?»), no inventamos un umbral absoluto: expresamos una <strong>ratio contextual</strong> (proyecto en relación con el municipio, con la cuenca) y <strong>asumimos la decisión editorial</strong>.",
  ],
  rule: "Regla: <strong>maximizar el referencial, minimizar lo editorial — y declararlo.</strong> La columna «Referencial» del detalle de abajo dice, indicador a indicador, en qué se apoya el umbral.",
  lockedH2: "Lo que está bloqueado por construcción",
  locked: [
    "<strong>Anunciado ≠ medido</strong>: una cifra declarada por el operador se etiqueta como «anunciada», se califica con prudencia y es reverificable a posteriori.",
    "<strong>Suelo de transparencia</strong>: divulgar un dato nunca puede degradar la calificación respecto a haberlo ocultado.",
    "<strong>Cerrojo ético</strong>: la vulnerabilidad de un municipio nunca puede mejorar la calificación de un proyecto.",
    "<strong>Electricidad producida in situ</strong>: cuando la alimentación <strong>principal</strong> de un emplazamiento se produce in situ — probada por una licencia o un informe anual; los grupos electrógenos de emergencia no cuentan —, la intensidad de carbono de la red local se muestra a título indicativo, y la calificación retiene siempre el cálculo menos favorable, con o sin ella. Producir su electricidad nunca puede mejorar la calificación.",
    "<strong>Cortafuegos «proyecto ≠ calificación»</strong>: ayudamos al proyecto, nunca a la calificación. La calificación pública solo se mueve si el <strong>proyecto real</strong> cambia (hechos con fuentes, recalificación trazada en el registro de auditoría) — nunca porque un operador haya pagado.",
    "<strong>Gobernanza</strong>: toda evolución de la parrilla pasa por una versión etiquetada y una entrada de changelog justificada y firmada.",
  ],
  statusH2: "Estatus, límites y calibración",
  statusP: "<p>Esta versión es <strong>preliminar y podrá evolucionar</strong>. Lo que la calificación <strong>no es</strong>: un modelo predictivo validado estadísticamente, ni un oráculo. Lo que <strong>es</strong>: una <strong>parrilla experta, con fuentes, versionada y reproducible</strong>, que aplica umbrales anclados en referenciales públicos y declara sus decisiones editoriales.</p>",
  statusItems: [
    "<strong>Pesos y umbrales provisionales</strong>: se calibran por <strong>validación retrospectiva</strong> sobre casos de desenlace conocido (proyectos aceptados / abandonados), no se afirman a priori.",
    "<strong>Trazabilidad</strong>: cada calificación está fechada y ligada a una versión del método; una «A» significa «lo mejor alcanzable hoy», no «lo mejor para siempre».",
  ],
  refsH2: "Referencias y estándares",
  references: [
    { label: "ISO/IEC 30134 (‑2 PUE · ‑3 REF · ‑8 CUE) — indicadores de rendimiento de los centros de datos", url: "https://www.iso.org/standard/63451.html" },
    { label: "EU Code of Conduct for Data Centres (JRC)", url: "https://e3p.jrc.ec.europa.eu/communities/data-centres-code-conduct" },
    { label: "Directiva de eficiencia energética (EED) 2023/1791 — información de los centros de datos", url: "https://eur-lex.europa.eu/eli/dir/2023/1791/oj" },
    { label: "WRI Aqueduct — estrés hídrico de la cuenca", url: "https://www.wri.org/aqueduct" },
    { label: "Directiva Marco del Agua 2000/60/CE — estado de las masas de agua", url: "https://eur-lex.europa.eu/eli/dir/2000/60/oj" },
    { label: "ADEME Base Empreinte — factores de emisión de la red", url: "https://base-empreinte.ademe.fr/" },
    { label: "RTE eCO2mix / Caparéseau — carbono y capacidad de la red", url: "https://www.rte-france.com/eco2mix" },
    { label: "Marco «Social Licence to Operate» — aceptación social de los proyectos", url: "https://en.wikipedia.org/wiki/Social_license" },
  ],
  detailsSummary: "Ver el detalle de los 22 indicadores calificados y de los 4 informativos",
  detailsIntro: "<p>Cada indicador lleva su <strong>coeficiente</strong> (peso en el pilar), su <strong>sentido de calificación</strong>, la <strong>base de su umbral</strong> (referencial externo o decisión editorial declarada) y su <strong>fuente de datos</strong> — es una restricción del esquema, no una buena práctica.</p><p>Dentro de un pilar, los coeficientes no siempre suman 100 %: el cálculo los lleva al 100 % sobre los indicadores tenidos en cuenta. Un indicador <strong>informativo</strong> (publicado, fuera de la calificación) queda fuera, igual que un dato de contexto que falta.</p>",
  coefHorsNote: "fuera de la calificación",
  th: { indicator: "Indicador", block: "Bloque", coef: "Coef.", direction: "Sentido", thresholdRef: "Referencial del umbral", source: "Fuente" },
  blockLabel: { base: "Emplazamiento (sufrido)", project: "Proyecto (elegido)", process: "Proceso" },
  dirLabel: { lower_is_better: "más bajo = mejor", higher_is_better: "más alto = mejor", encoded_in_scoring: "cualitativo", non_monotonic: "matizado" },
  backHref: `${cheminDePage("es", "accueil")}`,
  backLabel: "← Volver a la portada",
};

/** La table servie au gabarit : `METHODOLOGIE[lang]`. */
export const METHODOLOGIE: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
