// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// La page « Les normes · où on se situe » — UNE SEULE FOIS, un bloc par langue (i18n §13 : un gabarit, un objet `t` par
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
// Les cadres ESG et la correspondance pilier → thème ESRS vivent UNE fois, dans esg.ts
// (lus aussi par la méthode et la fiche) : on les DÉRIVE ici, on ne les recopie pas.
import { ESG } from "./esg";
import { cheminDePage } from "../config/routes";

const FR = {
  // Le chemin de la page « Méthode » dans cette langue : un SLUG localisé, pas un mot.
  // Il était choisi par un `lang === "fr" ?` dans le composant — l'endroit où une langue
  // nouvelle ne va pas le chercher.
  methHref: "/fr/methodologie/",
  title: "Les normes — où nous nous situons — ScoreMyDataCenter",
  metaDescription: "Ce que la filière data center mesure déjà (PUE, ISO/IEC 30134, Green Grid, ETSI), ce que regardent les cadres ESG — et la case vide que nous occupons : la première note d'acceptabilité indépendante, site par site.",
  tagline: "Observatoire indépendant",
  h1: "Les normes. Où nous nous situons.",
  intro:
    "<p>Nous ne débarquons pas en terrain vierge. La filière data center mesure ses performances depuis des années, avec un vocabulaire normé et des organismes qui font autorité. Cette page cartographie <strong>l'existant</strong> — les KPI officiels, les normes ISO — pour situer, par contraste, ce que nous apportons.</p><p class=\"meth-nerd\">🤓 Plus avancé que <a href=\"/fr/comprendre/\">Comprendre les data centers</a>, en amont de notre <a href=\"/fr/methodologie/\">Méthode</a>. C'est la marche du milieu : le terrain de jeu existant, avant notre note.</p>",

  mapH2: "La carte des normes",
  mapIntro: "<p>Qui fait autorité, et sur quoi. L'ossature mondiale, c'est <strong>ISO/IEC 30134</strong> (via le comité SC39) ; tout le reste gravite autour.</p>",
  mapCols: { org: "Organisme", role: "Rôle", scope: "Ce qu'il normalise" },
  mapRows: [
    { org: "ISO/IEC JTC1 SC39", role: "le comité international", scope: "la série <strong>ISO/IEC 30134</strong> = les KPI officiels du data center" },
    { org: "The Green Grid", role: "consortium industriel", scope: "a <em>inventé</em> le PUE (repris par l'ISO), plus CUE, WUE, et l'indice <strong>PI</strong>" },
    { org: "ETSI", role: "normalisation télécom (EU)", scope: "l'indice <strong>DCp</strong> (Data Center Performance), étiquette A→I" },
    { org: "Cenelec", role: "reprise européenne", scope: "transpose les normes ISO 30134 en Europe" },
    { org: "France Datacenter · Gimélec · AGIT", role: "filière française", scope: "le livre blanc des KPI (2017) : pédagogie, anti-greenwashing" },
    { org: "InfraNum", role: "fédération des infrastructures", scope: "guide 2025 : data centers de proximité, souveraineté" },
  ],

  kpiH2: "Les indicateurs officiels",
  kpiIntro: "<p>Le vocabulaire que tout le secteur partage. Presque tous mesurent une seule chose : <strong>l'efficacité de la machine</strong>.</p>",
  kpiCols: { kpi: "Indicateur", norm: "Norme", measure: "Ce qu'il mesure" },
  kpiRows: [
    { kpi: "PUE", norm: "ISO/IEC 30134-2", measure: "le rendement énergétique global de l'infrastructure. <em>L'indicateur roi</em> : 2,0 = moyenne du parc français, 1,28 = les plus récents." },
    { kpi: "REF", norm: "ISO/IEC 30134-3", measure: "la part d'énergie renouvelable consommée" },
    { kpi: "ITEEsv", norm: "ISO/IEC 30134-4 <em>(en cours)</em>", measure: "l'efficacité énergétique du parc de serveurs" },
    { kpi: "CUE", norm: "Green Grid", measure: "le carbone émis par unité d'énergie informatique" },
    { kpi: "WUE", norm: "Green Grid", measure: "l'<strong>eau</strong> consommée par unité d'énergie — mais côté machine, pas côté territoire" },
    { kpi: "ERF · COP · CER", norm: "ISO SC39 <em>(en cours)</em>", measure: "réutilisation de la chaleur, rendement du refroidissement" },
  ],

  lettersH2: "Des notes en lettres existent déjà — mais elles ne mesurent pas la même chose",
  lettersP: [
    "<p>La filière possède <strong>déjà</strong> des notes en lettres. Le <strong>PI</strong> (Performance Indicator, The Green Grid) classe un data center de <i class=\"gl gl-a\">A</i> à <strong>G</strong> ; le <strong>DCp</strong> (ETSI RGS/OEU-0011) le classe de <strong>A à I</strong> — comme l'étiquette énergie d'un réfrigérateur.</p>",
    "<p><strong>Mais</strong> ces lettres mesurent l'<strong>efficacité énergétique de l'infrastructure</strong> (PUE, chaleur fatale, renouvelable) ; elles sont <strong>auto-déclarées</strong> par l'exploitant, sur une machine <strong>anonyme</strong>. Personne n'attribue une lettre à l'<strong>acceptabilité</strong> — eau, sol, territoire, gouvernance — d'un site <strong>nommé et réel</strong>, de l'<strong>extérieur</strong>.</p>",
    "<p>Même alphabet, dimension radicalement différente. C'est exactement le vide que nous occupons.</p>",
  ],

  situateH2: "Où nous nous situons",
  situateP: "<p>Notre pilier Énergie parle <strong>exactement</strong> le langage normé du secteur — nous nous <em>adossons</em> aux normes, nous ne les contournons pas. Le <a href=\"/fr/methodologie/\"><i class=\"gl gl-a\">A</i> se prouve</a> d'ailleurs par un audit <strong>ISO/IEC 30134</strong> accrédité.</p>",
  alignCols: { ours: "Notre indicateur", theirs: "KPI officiel correspondant" },
  alignRows: [
    { ours: "Énergie · <strong>PUE</strong> (déclaratif, noté avec prudence)", theirs: "PUE — <strong>ISO/IEC 30134-2</strong>" },
    { ours: "Énergie · appro. réel (PPA, % EnR)", theirs: "REF — <strong>ISO/IEC 30134-3</strong>" },
    { ours: "Énergie · intensité carbone (RTE eCO2mix)", theirs: "proche <strong>CUE</strong> (Green Grid)" },
    { ours: "Eau · WUE / source d'eau réelle", theirs: "<strong>WUE</strong> (Green Grid)" },
    { ours: "Foncier · récupération de chaleur", theirs: "proche <strong>ERF</strong>" },
  ],
  beyondP: "<p>Et voici la différence, par construction. Les KPI officiels sont <strong>tous</strong> des indicateurs d'efficacité de l'infrastructure. <strong>Aucun</strong> ne mesure ce que nous notons dans <strong>quatre de nos cinq piliers</strong> :</p><ul><li><strong>Eau — le stress hydrique du territoire</strong> (pas la conso de la machine, mais la tension sur la ressource locale)</li><li><strong>Foncier &amp; biodiversité</strong> — sol artificialisé, zones protégées, continuités écologiques</li><li><strong>Impact local</strong> — capacité d'absorption de la commune, aléa Seveso, contestation observée, position des élus</li><li><strong>Transparence &amp; gouvernance</strong> — concertation, consentement, enquête publique</li></ul><p>La filière optimise la <strong>machine</strong>. Nous notons son <strong>acceptabilité dans le territoire</strong>.</p>",

  etatH2: "Ce que l'État examine, lui",
  etatIntro: "<p>Les KPI de la filière s'arrêtent à la machine — mais l'administration, elle, regarde déjà le territoire. En Île-de-France, où l'agrément de l'État est <strong>obligatoire au-delà de 5 000 m²</strong> de surface de plancher, la préfecture de région a publié le 1<sup>er</sup> juin 2026 une <a href=\"https://www.drieat.ile-de-france.developpement-durable.gouv.fr/IMG/pdf/fiche_repere_relative_aux_demandes_agrement_des_centres_de_donnees_juin_2026.pdf\">fiche repère</a> qui dit, noir sur blanc, ce qu'elle examine dans un dossier de centre de données. La liste recoupe nos piliers presque ligne pour ligne.</p>",
  etatCols: { theirs: "Ce que l'État francilien examine", ours: "Notre indicateur" },
  etatRows: [
    { theirs: "<strong>Implanter dans les sites d'activités existants</strong> et les friches — pas d'extension urbaine s'il existe une alternative déjà urbanisée <em>(SDRIF, orientations réglementaires 126, 102 et 85 ; trajectoire ZAN)</em>", ours: "Foncier · statut du sol (artificialisé / agricole / naturel)" },
    { theirs: "<strong>Au-delà de 40 MW de raccordement, attention renforcée</strong> dans les secteurs en forte tension électrique, afin de ne pas obérer la capacité du réseau à servir les autres besoins locaux", ours: "Énergie · capacité de raccordement et file d'attente du réseau" },
    { theirs: "<strong>20 % de l'électricité consommée récupérée en chaleur</strong> — niveau recommandé dans l'hyper-centre d'agglomération, à intégrer dès la conception du projet", ours: "Énergie · raccordabilité à un réseau de chaleur · récupération annoncée" },
    { theirs: "<strong>Vigilance particulière sur les zones de répartition des eaux</strong> — nappes de l'Albien, de Champigny et de Beauce, la Mauldre, une partie du Vexin, la Beuvronne, la Thérouanne et La Bassée — et limitation des prélèvements par le choix du refroidissement", ours: "Eau · stress hydrique du bassin · refroidissement et volume annoncé" },
    { theirs: "<strong>Avis des collectivités d'accueil</strong> — engagements attendus sur l'emploi, la formation et les équipements publics", ours: "Impact local · profil de la commune · position des élus" },
    { theirs: "<strong>PUE, WUE, ISO 14001 et ISO 50001</strong> — ainsi que le <em>European Code of Conduct for Data Centres</em> — pour justifier les performances annoncées", ours: "Énergie · PUE · Eau · WUE (voir le tableau ci-dessus)" },
  ],
  etatNote: "<p><strong>Ce que cela change pour nous — et ce que cela ne change pas.</strong> Ces critères ne sont ni des seuils de notation, ni du droit national : ce sont les points qu'une préfecture de région examine, dossier par dossier, pour <em>un</em> agrément. Ils ne produisent aucune lettre, aucune comparaison entre sites, et rien n'en est publié sous une forme que l'on puisse confronter.</p><p>C'est précisément la frontière. L'État instruit <strong>au cas par cas et à huis clos</strong> ; nous mesurons les mêmes dimensions <strong>de l'extérieur, selon la même grille, sur tout le corpus</strong> — et nous les publions. Nous notons ce que l'État regarde déjà : c'est le meilleur argument contre l'idée que ces dimensions seraient notre invention.</p>",

  // ── Les cadres ESG (finance durable, reporting de durabilité). Positionnement seulement :
  // la liste des cadres et les thèmes ESRS viennent d'esg.ts. 🔴 Vocabulaire : jamais
  // « notation ESG » / « score ESG » (règlement (UE) 2024/3005, 16-ESG/04).
  esgH2: "Les cadres ESG, et où nous nous situons",
  esgIntro: `<p>La finance durable et le reporting de durabilité regardent aussi les data centers : les critères ESG (environnement, social, gouvernance) des investisseurs, le rapport de durabilité que la directive CSRD impose aux grandes entreprises. Leurs lectures portent presque toujours sur l'<strong>opérateur</strong> — l'efficacité de ses installations, son électricité, ses engagements. Le risque, lui, tient aussi au <strong>lieu</strong>. Quatre de nos cinq piliers recoupent un thème des normes européennes de reporting (ESRS, simplifiées en 2026) : ${ESG.fr.normes.E1}, ${ESG.fr.normes.E3}, ${ESG.fr.normes.E4}, ${ESG.fr.normes.S3}. C'est une correspondance thématique, pas une conformité : nous publions des données ESG au niveau du site, et nous ne notons pas d'entreprise.</p>`,
  esgCadresIntro: "<p>Les cadres qui comptent, et ce que notre lecture par le lieu leur apporte :</p>",
  esgCadres: ESG.fr.methCadres,
  esgNote: "<p>La correspondance pilier par pilier, et les indicateurs territoriaux du Guide du Data Center Durable et Acceptable, sont détaillés dans <a href=\"/fr/methodologie/#esg\">la méthode</a>.</p>",

  closeP: "La filière écrit la règle dans ses livres blancs. Nous publions le score — en public, site par site — et nous citons ses normes pour être inattaquables, pas pour être adoubés.",

  ctaMethod: "Voir notre méthode →",
  backHref: "/fr/",
  backLabel: "← Retour à l'accueil",
};

const EN: typeof FR = {
  // Le chemin de la page « Méthode » dans cette langue : un SLUG localisé, pas un mot.
  // Il était choisi par un `lang === "fr" ?` dans le composant — l'endroit où une langue
  // nouvelle ne va pas le chercher.
  methHref: "/methodology/",
  title: "The standards — where we sit — ScoreMyDataCenter",
  metaDescription: "What the data center industry already measures (PUE, ISO/IEC 30134, Green Grid, ETSI), what ESG frameworks look at — and the empty seat we take: the first independent acceptability score, site by site.",
  tagline: "Independent observatory",
  h1: "The standards. Where we sit.",
  intro:
    "<p>We are not landing on empty ground. The data center industry has measured its performance for years, with a normalized vocabulary and authoritative bodies. This page maps <strong>what already exists</strong> — the official KPIs, the ISO standards — to situate, by contrast, what we add.</p><p class=\"meth-nerd\">🤓 More advanced than <a href=\"/understand/\">Understanding data centers</a>, upstream of our <a href=\"/methodology/\">Method</a>. It is the middle rung: the existing playing field, before our grade.</p>",

  mapH2: "The map of standards",
  mapIntro: "<p>Who sets authority, and over what. The global backbone is <strong>ISO/IEC 30134</strong> (via the SC39 committee); everything else orbits it.</p>",
  mapCols: { org: "Body", role: "Role", scope: "What it standardizes" },
  mapRows: [
    { org: "ISO/IEC JTC1 SC39", role: "the international committee", scope: "the <strong>ISO/IEC 30134</strong> series = the official data center KPIs" },
    { org: "The Green Grid", role: "industry consortium", scope: "<em>invented</em> the PUE (later adopted by ISO), plus CUE, WUE, and the <strong>PI</strong> index" },
    { org: "ETSI", role: "telecom standards (EU)", scope: "the <strong>DCp</strong> index (Data Center Performance), an A→I label" },
    { org: "Cenelec", role: "European adoption", scope: "transposes the ISO 30134 standards into Europe" },
    { org: "France Datacenter · Gimélec · AGIT", role: "French industry", scope: "the KPI white paper (2017): pedagogy, anti-greenwashing" },
    { org: "InfraNum", role: "infrastructure federation", scope: "2025 guide: proximity data centers, sovereignty" },
  ],

  kpiH2: "The official indicators",
  kpiIntro: "<p>The vocabulary the whole sector shares. Almost all of them measure one thing: <strong>the efficiency of the machine</strong>.</p>",
  kpiCols: { kpi: "Indicator", norm: "Standard", measure: "What it measures" },
  kpiRows: [
    { kpi: "PUE", norm: "ISO/IEC 30134-2", measure: "the overall energy efficiency of the infrastructure. <em>The flagship metric</em>: 2.0 = the French average, 1.28 = the most recent sites." },
    { kpi: "REF", norm: "ISO/IEC 30134-3", measure: "the share of renewable energy consumed" },
    { kpi: "ITEEsv", norm: "ISO/IEC 30134-4 <em>(in progress)</em>", measure: "the energy efficiency of the server fleet" },
    { kpi: "CUE", norm: "Green Grid", measure: "the carbon emitted per unit of IT energy" },
    { kpi: "WUE", norm: "Green Grid", measure: "the <strong>water</strong> consumed per unit of energy — but machine-side, not territory-side" },
    { kpi: "ERF · COP · CER", norm: "ISO SC39 <em>(in progress)</em>", measure: "waste-heat reuse, cooling efficiency" },
  ],

  lettersH2: "Letter grades already exist — but they don't measure the same thing",
  lettersP: [
    "<p>The industry <strong>already</strong> has letter grades. The <strong>PI</strong> (Performance Indicator, The Green Grid) rates a data center from <i class=\"gl gl-a\">A</i> to <strong>G</strong>; the <strong>DCp</strong> (ETSI RGS/OEU-0011) rates it from <strong>A to I</strong> — like the energy label on a fridge.</p>",
    "<p><strong>But</strong> those letters measure the <strong>energy efficiency of the infrastructure</strong> (PUE, waste-heat reuse, renewables); they are <strong>self-declared</strong> by the operator, on an <strong>anonymous</strong> machine. No one puts a letter on the <strong>acceptability</strong> — water, land, territory, governance — of a <strong>named, real</strong> site, from the <strong>outside</strong>.</p>",
    "<p>Same alphabet, radically different dimension. That is precisely the gap we fill.</p>",
  ],

  situateH2: "Where we sit",
  situateP: "<p>Our Energy pillar speaks <strong>exactly</strong> the sector's standardized language — we <em>lean on</em> the standards, we do not bypass them. The <a href=\"/methodology/\"><i class=\"gl gl-a\">A</i> is proven</a>, in fact, by an accredited <strong>ISO/IEC 30134</strong> audit.</p>",
  alignCols: { ours: "Our indicator", theirs: "Matching official KPI" },
  alignRows: [
    { ours: "Energy · <strong>PUE</strong> (declared, graded with caution)", theirs: "PUE — <strong>ISO/IEC 30134-2</strong>" },
    { ours: "Energy · real supply (PPA, % renewables)", theirs: "REF — <strong>ISO/IEC 30134-3</strong>" },
    { ours: "Energy · carbon intensity (RTE eCO2mix)", theirs: "close to <strong>CUE</strong> (Green Grid)" },
    { ours: "Water · WUE / real water source", theirs: "<strong>WUE</strong> (Green Grid)" },
    { ours: "Land · waste-heat reuse", theirs: "close to <strong>ERF</strong>" },
  ],
  beyondP: "<p>And here is the difference, by design. The official KPIs are <strong>all</strong> infrastructure-efficiency metrics. <strong>None</strong> measures what we grade across <strong>four of our five pillars</strong>:</p><ul><li><strong>Water — the water stress of the territory</strong> (not the machine's consumption, but the strain on the local resource)</li><li><strong>Land &amp; biodiversity</strong> — artificialized soil, protected areas, ecological corridors</li><li><strong>Local impact</strong> — the town's absorption capacity, Seveso hazard, observed opposition, elected officials' stance</li><li><strong>Transparency &amp; governance</strong> — consultation, consent, public inquiry</li></ul><p>The industry optimizes the <strong>machine</strong>. We grade its <strong>acceptability within the territory</strong>.</p>",

  etatH2: "What the state itself examines",
  etatIntro: "<p>Industry KPIs stop at the machine — but public authorities already look at the territory. In the Île-de-France region, where a state approval is <strong>mandatory above 5,000 m²</strong> of floor area, the regional prefecture published a <a href=\"https://www.drieat.ile-de-france.developpement-durable.gouv.fr/IMG/pdf/fiche_repere_relative_aux_demandes_agrement_des_centres_de_donnees_juin_2026.pdf\">guidance note</a> on 1 June 2026 setting out, in writing, what it examines in a data-center file. The list maps onto our pillars almost line for line.</p>",
  etatCols: { theirs: "What the Île-de-France authorities examine", ours: "Our indicator" },
  etatRows: [
    { theirs: "<strong>Build on existing business sites and brownfield land</strong> — no urban extension where an already-urbanised alternative exists <em>(regional plan, orientations 126, 102 and 85; net-zero-artificialisation trajectory)</em>", ours: "Land · soil status (artificialised / farmland / natural)" },
    { theirs: "<strong>Above 40 MW of grid connection, heightened scrutiny</strong> in areas under electrical strain, so the grid keeps capacity for other local needs", ours: "Energy · grid connection capacity and queue" },
    { theirs: "<strong>20% of the electricity consumed recovered as heat</strong> — the level recommended in the dense urban core, to be designed in from the start", ours: "Energy · district-heating connectability · announced heat recovery" },
    { theirs: "<strong>Particular vigilance over designated water-allocation zones</strong> — the Albien, Champigny and Beauce aquifers, la Mauldre, part of le Vexin, la Beuvronne, la Thérouanne and La Bassée — and abstraction limited through the cooling design", ours: "Water · basin water stress · cooling and announced volume" },
    { theirs: "<strong>Opinion of the host local authorities</strong> — commitments expected on jobs, training and public facilities", ours: "Local impact · municipality profile · position of elected officials" },
    { theirs: "<strong>PUE, WUE, ISO 14001 and ISO 50001</strong> — plus the <em>European Code of Conduct for Data Centres</em> — to evidence the performance claimed", ours: "Energy · PUE · Water · WUE (see the table above)" },
  ],
  etatNote: "<p><strong>What this changes for us — and what it does not.</strong> These criteria are neither scoring thresholds nor national law: they are the points one French regional prefecture examines, file by file, for <em>one</em> approval. They produce no letter, no comparison between sites, and nothing is published in a form anyone could check one site against another.</p><p>That is exactly the boundary. The state assesses <strong>case by case and behind closed doors</strong>; we measure the same dimensions <strong>from the outside, on one grid, across the whole corpus</strong> — and we publish them. We grade what the state already looks at: the best answer to anyone claiming these dimensions are our invention.</p>",

  esgH2: "ESG frameworks, and where we sit",
  esgIntro: `<p>Sustainable finance and sustainability reporting look at data centers too: investors' ESG criteria (environmental, social, governance), and the sustainability report the CSRD requires of large companies. Their readings almost always cover the <strong>operator</strong> — how efficient its facilities are, its electricity, its commitments. Risk, though, also lies in the <strong>place</strong>. Four of our five pillars overlap a topic of the European Sustainability Reporting Standards (ESRS, simplified in 2026): ${ESG.en.normes.E1}, ${ESG.en.normes.E3}, ${ESG.en.normes.E4}, ${ESG.en.normes.S3}. It is a topic mapping, not compliance: we publish site-level ESG data, and we do not grade companies.</p>`,
  esgCadresIntro: "<p>The frameworks that matter, and what our place-based reading brings to them:</p>",
  esgCadres: ESG.en.methCadres,
  esgNote: "<p>The pillar-by-pillar mapping, and the territorial indicators of the French Guide du Data Center Durable et Acceptable, are detailed in <a href=\"/methodology/#esg\">the method</a>.</p>",

  closeP: "The industry writes the rule in its white papers. We publish the score — in public, site by site — and we cite its standards to be unassailable, not to be endorsed.",

  ctaMethod: "See our method →",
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
  // Slug localisé : reste /nl/ tant que les pages NL n'existent pas (remap harnais).
  methHref: "/nl/methodologie/",
  title: "De normen — waar wij staan — ScoreMyDataCenter",
  metaDescription: "Wat de datacentersector al meet (PUE, ISO/IEC 30134, Green Grid, ETSI), waar de ESG-kaders naar kijken — en de lege stoel die wij innemen: het eerste onafhankelijke cijfer voor maatschappelijke acceptatie, site per site.",
  tagline: "Onafhankelijk observatorium",
  h1: "De normen. Waar wij staan.",
  intro:
    "<p>We betreden geen onontgonnen terrein. De datacentersector meet zijn prestaties al jaren, met een genormeerd vocabulaire en gezaghebbende instanties. Deze pagina brengt <strong>het bestaande</strong> in kaart — de officiële KPI's, de ISO-normen — om daartegen af te zetten wat wij toevoegen.</p><p class=\"meth-nerd\">🤓 Verder dan <a href=\"/nl/datacenters-begrijpen/\">Datacenters begrijpen</a>, vóór onze <a href=\"/nl/methodologie/\">Methode</a>. Dit is de middelste trede: het bestaande speelveld, vóór ons cijfer.</p>",

  mapH2: "De kaart van de normen",
  mapIntro: "<p>Wie gezag heeft, en waarover. De wereldwijde ruggengraat is <strong>ISO/IEC 30134</strong> (via comité SC39); de rest draait eromheen.</p>",
  mapCols: { org: "Instantie", role: "Rol", scope: "Wat ze normeert" },
  mapRows: [
    { org: "ISO/IEC JTC1 SC39", role: "het internationale comité", scope: "de reeks <strong>ISO/IEC 30134</strong> = de officiële KPI's van het datacenter" },
    { org: "The Green Grid", role: "industrieel consortium", scope: "heeft de PUE <em>uitgevonden</em> (overgenomen door ISO), plus CUE, WUE en de index <strong>PI</strong>" },
    { org: "ETSI", role: "telecomnormalisatie (EU)", scope: "de index <strong>DCp</strong> (Data Center Performance), label A→I" },
    { org: "Cenelec", role: "Europese omzetting", scope: "zet de ISO 30134-normen om voor Europa" },
    { org: "France Datacenter · Gimélec · AGIT", role: "de Franse sector", scope: "het witboek van de KPI's (2017): voorlichting, anti-greenwashing" },
    { org: "InfraNum", role: "federatie van infrastructuren", scope: "gids 2025: regionale datacenters, soevereiniteit" },
  ],

  kpiH2: "De officiële indicatoren",
  kpiIntro: "<p>Het vocabulaire dat de hele sector deelt. Bijna allemaal meten ze één ding: <strong>de efficiëntie van de machine</strong>.</p>",
  kpiCols: { kpi: "Indicator", norm: "Norm", measure: "Wat hij meet" },
  kpiRows: [
    { kpi: "PUE", norm: "ISO/IEC 30134-2", measure: "het totale energierendement van de infrastructuur. <em>De koning onder de indicatoren</em>: 2,0 = gemiddelde van het Franse datacenterpark, 1,28 = de nieuwste sites." },
    { kpi: "REF", norm: "ISO/IEC 30134-3", measure: "het aandeel verbruikte hernieuwbare energie" },
    { kpi: "ITEEsv", norm: "ISO/IEC 30134-4 <em>(in voorbereiding)</em>", measure: "de energie-efficiëntie van het serverpark" },
    { kpi: "CUE", norm: "Green Grid", measure: "de uitgestoten koolstof per eenheid IT-energie" },
    { kpi: "WUE", norm: "Green Grid", measure: "het <strong>water</strong> per eenheid energie — maar aan de machinekant, niet aan de gebiedskant" },
    { kpi: "ERF · COP · CER", norm: "ISO SC39 <em>(in voorbereiding)</em>", measure: "hergebruik van warmte, rendement van de koeling" },
  ],

  lettersH2: "Letterscores bestaan al — maar ze meten niet hetzelfde",
  lettersP: [
    "<p>De sector heeft <strong>al</strong> letters. De <strong>PI</strong> (Performance Indicator, The Green Grid) deelt een datacenter in van <i class=\"gl gl-a\">A</i> tot <strong>G</strong>; de <strong>DCp</strong> (ETSI RGS/OEU-0011) van <strong>A tot I</strong> — zoals het energielabel van een koelkast.</p>",
    "<p><strong>Maar</strong> die letters meten de <strong>energie-efficiëntie van de infrastructuur</strong> (PUE, restwarmte, hernieuwbaar); ze zijn <strong>zelfgerapporteerd</strong> door de exploitant, voor een <strong>anonieme</strong> machine. Niemand geeft een letter aan de <strong>maatschappelijke acceptatie</strong> — water, bodem, gebied, governance — van een <strong>met naam en toenaam genoemde, echte</strong> site, <strong>van buitenaf</strong>.</p>",
    "<p>Zelfde alfabet, radicaal andere dimensie. Precies dat gat vullen wij.</p>",
  ],

  situateH2: "Waar wij staan",
  situateP: "<p>Onze pijler Energie spreekt <strong>exact</strong> de genormeerde taal van de sector — we <em>leunen op</em> de normen, we omzeilen ze niet. De <a href=\"/nl/methodologie/\"><i class=\"gl gl-a\">A</i> bewijs je</a> trouwens met een geaccrediteerde <strong>ISO/IEC 30134</strong>-audit.</p>",
  alignCols: { ours: "Onze indicator", theirs: "Bijbehorende officiële KPI" },
  alignRows: [
    { ours: "Energie · <strong>PUE</strong> (declaratief, met voorzichtigheid beoordeeld)", theirs: "PUE — <strong>ISO/IEC 30134-2</strong>" },
    { ours: "Energie · reële levering (PPA, % hernieuwbaar)", theirs: "REF — <strong>ISO/IEC 30134-3</strong>" },
    { ours: "Energie · koolstofintensiteit (RTE eCO2mix)", theirs: "dicht bij <strong>CUE</strong> (Green Grid)" },
    { ours: "Water · WUE / reële waterbron", theirs: "<strong>WUE</strong> (Green Grid)" },
    { ours: "Bodem · warmteterugwinning", theirs: "dicht bij <strong>ERF</strong>" },
  ],
  beyondP: "<p>En hier zit het verschil, door constructie. De officiële KPI's zijn <strong>allemaal</strong> efficiëntie-indicatoren van de infrastructuur. <strong>Geen enkele</strong> meet wat wij in <strong>vier van onze vijf pijlers</strong> beoordelen:</p><ul><li><strong>Water — de waterstress van het gebied</strong> (niet het verbruik van de machine, maar de druk op de lokale voorraad)</li><li><strong>Bodem &amp; biodiversiteit</strong> — verharde grond, beschermde gebieden, ecologische verbindingen</li><li><strong>Lokale impact</strong> — absorptievermogen van de gemeente, Seveso-risico in de buurt, waargenomen verzet, standpunt van de bestuurders</li><li><strong>Transparantie &amp; governance</strong> — overleg, instemming, inspraak</li></ul><p>De sector optimaliseert de <strong>machine</strong>. Wij beoordelen zijn <strong>acceptatie in het gebied</strong>.</p>",

  etatH2: "Wat de Franse staat zelf bekijkt",
  etatIntro: "<p>De KPI's van de sector stoppen bij de machine — maar de Franse administratie kijkt al naar het gebied. In Île-de-France, waar boven <strong>5.000 m²</strong> vloeroppervlak de goedkeuring van de staat <strong>verplicht</strong> is, publiceerde de regionale prefectuur op 1 juni 2026 een <a href=\"https://www.drieat.ile-de-france.developpement-durable.gouv.fr/IMG/pdf/fiche_repere_relative_aux_demandes_agrement_des_centres_de_donnees_juin_2026.pdf\">referentiefiche</a> die zwart op wit zegt wat ze in een datacenterdossier onderzoekt. De lijst valt bijna regel voor regel samen met onze pijlers.</p>",
  etatCols: { theirs: "Wat de staat in Île-de-France onderzoekt", ours: "Onze indicator" },
  etatRows: [
    { theirs: "<strong>Vestigen op bestaande bedrijventerreinen</strong> en brownfields — geen stadsuitbreiding zolang er een al verhard alternatief bestaat <em>(SDRIF, reglementaire oriëntaties 126, 102 en 85; ZAN-traject)</em>", ours: "Bodem · status van de grond (verhard / landbouw / natuur)" },
    { theirs: "<strong>Boven 40 MW aansluitvermogen verscherpte aandacht</strong> in gebieden waar het net al zwaar onder druk staat, om de capaciteit van het net voor de andere lokale behoeften niet op het spel te zetten", ours: "Energie · aansluitcapaciteit en wachtrij van het net" },
    { theirs: "<strong>20% van de verbruikte elektriciteit teruggewonnen als warmte</strong> — aanbevolen niveau in het hart van de agglomeratie, mee te nemen vanaf het ontwerp van het project", ours: "Energie · aansluitbaarheid op een warmtenet · aangekondigde terugwinning" },
    { theirs: "<strong>Bijzondere waakzaamheid in waterverdelingszones (ZRE)</strong> — de grondwaterlagen van Albien, Champigny en Beauce, de Mauldre, een deel van de Vexin, de Beuvronne, de Thérouanne en La Bassée — en beperking van de onttrekkingen via de keuze van de koeling", ours: "Water · waterstress van het stroomgebied · koeling en aangekondigd volume" },
    { theirs: "<strong>Advies van de betrokken gemeenten</strong> — verwachte toezeggingen over werkgelegenheid, opleiding en publieke voorzieningen", ours: "Lokale impact · profiel van de gemeente · standpunt van de bestuurders" },
    { theirs: "<strong>PUE, WUE, ISO 14001 en ISO 50001</strong> — plus de <em>European Code of Conduct for Data Centres</em> — om de aangekondigde prestaties te onderbouwen", ours: "Energie · PUE · Water · WUE (zie de tabel hierboven)" },
  ],
  etatNote: "<p><strong>Wat dit voor ons verandert — en wat niet.</strong> Deze criteria zijn geen beoordelingsdrempels en geen nationaal recht: het zijn de punten die een regionale prefectuur, dossier per dossier, onderzoekt voor <em>één</em> goedkeuring. Ze leveren geen letter op, geen vergelijking tussen sites, en niets ervan wordt gepubliceerd in een vorm die zich laat toetsen.</p><p>Precies daar ligt de grens. De staat behandelt <strong>van geval tot geval en achter gesloten deuren</strong>; wij meten dezelfde dimensies <strong>van buitenaf, met dezelfde meetlat, over het hele corpus</strong> — en we publiceren ze. Wij beoordelen wat de staat al bekijkt: het beste argument tegen het idee dat deze dimensies onze uitvinding zouden zijn.</p>",

  esgH2: "ESG-kaders, en waar wij staan",
  esgIntro: `<p>Duurzame financiering en duurzaamheidsverslaggeving kijken ook naar datacenters: de ESG-criteria (milieu, sociaal, governance) van beleggers, en het duurzaamheidsverslag dat de CSRD grote ondernemingen oplegt. Hun analyses gaan bijna altijd over de <strong>exploitant</strong> — hoe efficiënt zijn installaties zijn, zijn elektriciteit, zijn toezeggingen. Het risico zit echter ook in de <strong>plek</strong>. Vier van onze vijf pijlers raken een thema van de Europese standaarden voor duurzaamheidsrapportage (ESRS, vereenvoudigd in 2026): ${ESG.nl.normes.E1}, ${ESG.nl.normes.E3}, ${ESG.nl.normes.E4}, ${ESG.nl.normes.S3}. Het is een thematische aansluiting, geen conformiteit: wij publiceren ESG-gegevens per site, en wij beoordelen geen ondernemingen.</p>`,
  esgCadresIntro: "<p>De kaders die tellen, en wat onze benadering vanuit de plek eraan toevoegt:</p>",
  esgCadres: ESG.nl.methCadres,
  esgNote: "<p>De aansluiting per pijler, en de territoriale indicatoren van de Franse Guide du Data Center Durable et Acceptable, staan uitgewerkt in <a href=\"/nl/methodologie/#esg\">de methode</a>.</p>",

  closeP: "De sector schrijft de regel in zijn witboeken. Wij publiceren het cijfer — openbaar, site per site — en we citeren zijn normen om onaantastbaar te zijn, niet om een ridderslag te krijgen.",

  ctaMethod: "Bekijk onze methode →",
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
  methHref: `${cheminDePage("de", "methodologie")}`,
  title: "Die Normen – wo wir stehen – ScoreMyDataCenter",
  metaDescription: "Was die Rechenzentrumsbranche bereits misst (PUE, ISO/IEC 30134, Green Grid, ETSI), was die ESG-Rahmenwerke betrachten – und das leere Feld, das wir besetzen: die erste unabhängige Bewertung der gesellschaftlichen Akzeptanz, Standort für Standort.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Die Normen. Wo wir stehen.",
  intro:
    `<p>Wir betreten kein Neuland. Die Rechenzentrumsbranche misst ihre Leistung seit Jahren, mit einem genormten Vokabular und maßgeblichen Organisationen. Diese Seite kartiert <strong>das Bestehende</strong> – die offiziellen KPI, die ISO-Normen –, um im Kontrast dazu zu verorten, was wir beitragen.</p><p class="meth-nerd">🤓 Vertiefend zu <a href="${cheminDePage("de", "comprendre")}">„Rechenzentren verstehen“</a> und als Vorstufe zu unserer <a href="${cheminDePage("de", "methodologie")}">Methode</a>. Das ist die mittlere Stufe: das bestehende Spielfeld, vor unserer Bewertung.</p>`,

  mapH2: "Die Landkarte der Normen",
  mapIntro: "<p>Wer maßgeblich ist, und wofür. Das weltweite Gerüst ist <strong>ISO/IEC 30134</strong> (über den Ausschuss SC39); alles andere kreist darum.</p>",
  mapCols: { org: "Organisation", role: "Rolle", scope: "Was sie normt" },
  mapRows: [
    { org: "ISO/IEC JTC1 SC39", role: "der internationale Ausschuss", scope: "die Reihe <strong>ISO/IEC 30134</strong> = die offiziellen KPI des Rechenzentrums" },
    { org: "The Green Grid", role: "Industriekonsortium", scope: "hat den PUE <em>erfunden</em> (von der ISO übernommen), dazu CUE, WUE und den Index <strong>PI</strong>" },
    { org: "ETSI", role: "Telekommunikationsnormung (EU)", scope: "der Index <strong>DCp</strong> (Data Center Performance), Label A→I" },
    { org: "Cenelec", role: "europäische Übernahme", scope: "überträgt die Normen ISO 30134 nach Europa" },
    { org: "France Datacenter · Gimélec · AGIT", role: "französische Branche", scope: "das Weißbuch der KPI (2017): Vermittlung, gegen Greenwashing" },
    { org: "InfraNum", role: "Infrastrukturverband", scope: "Leitfaden 2025: lokale Rechenzentren, Souveränität" },
  ],

  kpiH2: "Die offiziellen Kennzahlen",
  kpiIntro: "<p>Das Vokabular, das die ganze Branche teilt. Fast alle messen nur eine Sache: <strong>die Effizienz der Maschine</strong>.</p>",
  kpiCols: { kpi: "Kennzahl", norm: "Norm", measure: "Was sie misst" },
  kpiRows: [
    { kpi: "PUE", norm: "ISO/IEC 30134-2", measure: "die gesamte Energieeffizienz der Infrastruktur. <em>Die Leitkennzahl</em>: 2,0 = Durchschnitt des französischen Bestands, 1,28 = die neuesten." },
    { kpi: "REF", norm: "ISO/IEC 30134-3", measure: "der Anteil verbrauchter erneuerbarer Energie" },
    { kpi: "ITEEsv", norm: "ISO/IEC 30134-4 <em>(in Arbeit)</em>", measure: "die Energieeffizienz des Serverbestands" },
    { kpi: "CUE", norm: "Green Grid", measure: "der CO₂-Ausstoß pro Einheit IT-Energie" },
    { kpi: "WUE", norm: "Green Grid", measure: "das verbrauchte <strong>Wasser</strong> pro Energieeinheit – aber auf Seiten der Maschine, nicht der Region" },
    { kpi: "ERF · COP · CER", norm: "ISO SC39 <em>(in Arbeit)</em>", measure: "Wärmerückgewinnung, Kühleffizienz" },
  ],

  lettersH2: "Bewertungen mit Buchstaben gibt es bereits – aber sie messen nicht dasselbe",
  lettersP: [
    "<p>Die Branche hat <strong>bereits</strong> Bewertungen mit Buchstaben. Der <strong>PI</strong> (Performance Indicator, The Green Grid) stuft ein Rechenzentrum von <i class=\"gl gl-a\">A</i> bis <strong>G</strong> ein; der <strong>DCp</strong> (ETSI RGS/OEU-0011) von <strong>A bis I</strong> – wie das Energielabel eines Kühlschranks.</p>",
    "<p><strong>Aber</strong> diese Buchstaben messen die <strong>Energieeffizienz der Infrastruktur</strong> (PUE, Abwärme, Erneuerbare); sie beruhen auf <strong>Eigenangaben</strong> des Betreibers, für eine <strong>anonyme</strong> Maschine. Niemand vergibt einen Buchstaben für die <strong>gesellschaftliche Akzeptanz</strong> – Wasser, Boden, Region, Governance – eines <strong>benannten, realen</strong> Standorts, von <strong>außen</strong>.</p>",
    "<p>Dasselbe Alphabet, eine grundlegend andere Dimension. Genau diese Lücke füllen wir.</p>",
  ],

  situateH2: "Wo wir stehen",
  situateP: `<p>Unsere Säule Energie spricht <strong>genau</strong> die genormte Sprache der Branche – wir <em>stützen</em> uns auf die Normen, wir umgehen sie nicht. Das <a href="${cheminDePage("de", "methodologie")}"><i class="gl gl-a">A</i> wird</a> im Übrigen durch ein akkreditiertes Audit nach <strong>ISO/IEC 30134</strong> belegt.</p>`,
  alignCols: { ours: "Unser Indikator", theirs: "Entsprechende offizielle KPI" },
  alignRows: [
    { ours: "Energie · <strong>PUE</strong> (Eigenangabe, vorsichtig bewertet)", theirs: "PUE – <strong>ISO/IEC 30134-2</strong>" },
    { ours: "Energie · tatsächlicher Bezug (PPA, % EE)", theirs: "REF – <strong>ISO/IEC 30134-3</strong>" },
    { ours: "Energie · CO₂-Intensität (RTE eCO2mix)", theirs: "nahe <strong>CUE</strong> (Green Grid)" },
    { ours: "Wasser · WUE / tatsächliche Wasserquelle", theirs: "<strong>WUE</strong> (Green Grid)" },
    { ours: "Fläche · Wärmerückgewinnung", theirs: "nahe <strong>ERF</strong>" },
  ],
  beyondP: "<p>Und hier liegt der Unterschied, konstruktionsbedingt. Die offiziellen KPI sind <strong>alle</strong> Effizienzkennzahlen der Infrastruktur. <strong>Keine</strong> misst, was wir in <strong>vier unserer fünf Säulen</strong> bewerten:</p><ul><li><strong>Wasser – der Wasserstress der Region</strong> (nicht der Verbrauch der Maschine, sondern der Druck auf die lokale Ressource)</li><li><strong>Fläche &amp; Biodiversität</strong> – baulich genutzter Boden, Schutzgebiete, ökologische Verbundachsen</li><li><strong>Lokale Auswirkungen</strong> – Aufnahmefähigkeit der Gemeinde, Seveso-Gefahr, beobachteter Widerstand, Haltung der Mandatsträger</li><li><strong>Transparenz &amp; Governance</strong> – Öffentlichkeitsbeteiligung, Zustimmung, öffentliches Beteiligungsverfahren</li></ul><p>Die Branche optimiert die <strong>Maschine</strong>. Wir bewerten ihre <strong>gesellschaftliche Akzeptanz in der Region</strong>.</p>",

  etatH2: "Was der Staat seinerseits prüft",
  etatIntro: "<p>Die KPI der Branche enden an der Maschine – die Verwaltung dagegen betrachtet bereits die Region. In der Île-de-France, wo die staatliche Zulassung (agrément) <strong>ab 5.000 m²</strong> Geschossfläche <strong>verpflichtend</strong> ist, hat die Regionalpräfektur am 1. Juni 2026 ein <a href=\"https://www.drieat.ile-de-france.developpement-durable.gouv.fr/IMG/pdf/fiche_repere_relative_aux_demandes_agrement_des_centres_de_donnees_juin_2026.pdf\">Merkblatt (fiche repère)</a> veröffentlicht, das schwarz auf weiß sagt, was sie in einem Antrag für ein Rechenzentrum prüft. Die Liste deckt sich fast Zeile für Zeile mit unseren Säulen.</p>",
  etatCols: { theirs: "Was der Staat in der Île-de-France prüft", ours: "Unser Indikator" },
  etatRows: [
    { theirs: "<strong>Ansiedlung in bestehenden Gewerbegebieten</strong> und auf Brachen – keine Stadterweiterung, wenn es eine bereits urbanisierte Alternative gibt <em>(SDRIF, regulatorische Leitlinien 126, 102 und 85; ZAN-Pfad)</em>", ours: "Fläche · Bodenstatus (baulich genutzt / landwirtschaftlich / natürlich)" },
    { theirs: "<strong>Ab 40 MW Anschlussleistung erhöhte Aufmerksamkeit</strong> in Gebieten mit hoher Netzauslastung, um die Fähigkeit des Netzes, andere lokale Bedarfe zu decken, nicht zu beeinträchtigen", ours: "Energie · Anschlusskapazität und Warteschlange des Netzes" },
    { theirs: "<strong>20 % des verbrauchten Stroms als Wärme zurückgewonnen</strong> – empfohlenes Niveau im Kern des Ballungsraums, von der Projektplanung an zu berücksichtigen", ours: "Energie · Anschließbarkeit an ein Wärmenetz · angekündigte Rückgewinnung" },
    { theirs: "<strong>Besondere Wachsamkeit in den ZRE (französische Wassermangelgebiete mit verschärften Entnahmeregeln)</strong> – Grundwasserleiter Albien, Champigny und Beauce, die Mauldre, ein Teil des Vexin, die Beuvronne, die Thérouanne und La Bassée – und Begrenzung der Entnahmen durch die Wahl der Kühlung", ours: "Wasser · Wasserstress des Einzugsgebiets · Kühlung und angekündigte Menge" },
    { theirs: "<strong>Stellungnahme der aufnehmenden Gebietskörperschaften</strong> – erwartete Zusagen zu Beschäftigung, Ausbildung und öffentlichen Einrichtungen", ours: "Lokale Auswirkungen · Profil der Gemeinde · Haltung der Mandatsträger" },
    { theirs: "<strong>PUE, WUE, ISO 14001 und ISO 50001</strong> – sowie der <em>European Code of Conduct for Data Centres</em> – zur Begründung der angekündigten Leistungswerte", ours: "Energie · PUE · Wasser · WUE (siehe Tabelle oben)" },
  ],
  etatNote: "<p><strong>Was das für uns ändert – und was nicht.</strong> Diese Kriterien sind weder Bewertungsschwellen noch nationales Recht: Es sind die Punkte, die eine Regionalpräfektur Antrag für Antrag für <em>eine</em> Zulassung prüft. Sie ergeben keinen Buchstaben, keinen Vergleich zwischen Standorten, und nichts davon wird in einer Form veröffentlicht, die man gegenüberstellen könnte.</p><p>Genau dort verläuft die Grenze. Der Staat prüft <strong>im Einzelfall und hinter verschlossenen Türen</strong>; wir messen dieselben Dimensionen <strong>von außen, nach demselben Raster, für den gesamten Korpus</strong> – und veröffentlichen sie. Wir bewerten, was der Staat bereits betrachtet: Das ist das beste Argument gegen die Vorstellung, diese Dimensionen seien unsere Erfindung.</p>",

  esgH2: "Die ESG-Rahmenwerke und wo wir stehen",
  esgIntro: `<p>Nachhaltige Finanzwirtschaft und Nachhaltigkeitsberichterstattung betrachten auch Rechenzentren: die ESG-Kriterien (Umwelt, Soziales, Unternehmensführung) der Investoren, den Nachhaltigkeitsbericht, den die CSRD-Richtlinie großen Unternehmen vorschreibt. Ihre Betrachtungen beziehen sich fast immer auf den <strong>Betreiber</strong> – die Effizienz seiner Anlagen, seinen Strom, seine Zusagen. Das Risiko hängt aber auch am <strong>Ort</strong>. Vier unserer fünf Säulen überschneiden sich mit einem Thema der europäischen Berichtsstandards (ESRS, 2026 vereinfacht): ${ESG.de.normes.E1}, ${ESG.de.normes.E3}, ${ESG.de.normes.E4}, ${ESG.de.normes.S3}. Es ist eine thematische Zuordnung, keine Konformität: Wir veröffentlichen ESG-Daten auf Standortebene, und wir bewerten keine Unternehmen.</p>`,
  esgCadresIntro: "<p>Die maßgeblichen Rahmenwerke und was unsere ortsbezogene Lesart ihnen beiträgt:</p>",
  esgCadres: ESG.de.methCadres,
  esgNote: `<p>Die Zuordnung Säule für Säule und die räumlichen Indikatoren des Guide du Data Center Durable et Acceptable werden in <a href="${cheminDePage("de", "methodologie")}#esg">der Methode</a> erläutert.</p>`,

  closeP: "Die Branche schreibt die Regeln in ihre Weißbücher. Wir veröffentlichen die Bewertung – öffentlich, Standort für Standort – und wir zitieren ihre Normen, um unangreifbar zu sein, nicht um uns adeln zu lassen.",

  ctaMethod: "Unsere Methode ansehen →",
  backHref: `${cheminDePage("de", "accueil")}`,
  backLabel: "← Zurück zur Startseite",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  methHref: `${cheminDePage("es", "methodologie")}`,
  title: "Las normas — dónde nos situamos — ScoreMyDataCenter",
  metaDescription: "Lo que el sector de los centros de datos ya mide (PUE, ISO/IEC 30134, Green Grid, ETSI), lo que miran los marcos ESG — y la casilla vacía que ocupamos: la primera calificación de aceptación social independiente, emplazamiento a emplazamiento.",
  tagline: "Observatorio independiente",
  h1: "Las normas. Dónde nos situamos.",
  intro:
    `<p>No desembarcamos en terreno virgen. El sector de los centros de datos mide su rendimiento desde hace años, con un vocabulario normado y organismos de referencia. Esta página cartografía <strong>lo existente</strong> — los KPI oficiales, las normas ISO — para situar, por contraste, lo que nosotros aportamos.</p><p class="meth-nerd">🤓 Más avanzado que <a href="${cheminDePage("es", "comprendre")}">Entender los centros de datos</a>, previo a nuestro <a href="${cheminDePage("es", "methodologie")}">Método</a>. Es el peldaño intermedio: el terreno de juego existente, antes de nuestra calificación.</p>`,
  mapH2: "El mapa de las normas",
  mapIntro: "<p>Quién es la referencia, y en qué. La osamenta mundial es <strong>ISO/IEC 30134</strong> (vía el comité SC39); todo lo demás gravita alrededor.</p>",
  mapCols: { org: "Organismo", role: "Papel", scope: "Lo que norma" },
  mapRows: [
    { org: "ISO/IEC JTC1 SC39", role: "el comité internacional", scope: "la serie <strong>ISO/IEC 30134</strong> = los KPI oficiales del centro de datos" },
    { org: "The Green Grid", role: "consorcio industrial", scope: "<em>inventó</em> el PUE (retomado por la ISO), más CUE, WUE y el índice <strong>PI</strong>" },
    { org: "ETSI", role: "normalización de telecomunicaciones (UE)", scope: "el índice <strong>DCp</strong> (Data Center Performance), etiqueta A→I" },
    { org: "Cenelec", role: "adopción europea", scope: "traspone las normas ISO 30134 a Europa" },
    { org: "France Datacenter · Gimélec · AGIT", role: "sector francés", scope: "el libro blanco de los KPI (2017): pedagogía, anti-greenwashing" },
    { org: "InfraNum", role: "federación de infraestructuras", scope: "guía 2025: centros de datos de proximidad, soberanía" },
  ],
  kpiH2: "Los indicadores oficiales",
  kpiIntro: "<p>El vocabulario que todo el sector comparte. Casi todos miden una sola cosa: <strong>la eficiencia de la máquina</strong>.</p>",
  kpiCols: { kpi: "Indicador", norm: "Norma", measure: "Lo que mide" },
  kpiRows: [
    { kpi: "PUE", norm: "ISO/IEC 30134-2", measure: "el rendimiento energético global de la infraestructura. <em>El indicador rey</em>: 2,0 = media del parque francés, 1,28 = los más recientes." },
    { kpi: "REF", norm: "ISO/IEC 30134-3", measure: "la parte de energía renovable consumida" },
    { kpi: "ITEEsv", norm: "ISO/IEC 30134-4 <em>(en curso)</em>", measure: "la eficiencia energética del parque de servidores" },
    { kpi: "CUE", norm: "Green Grid", measure: "el carbono emitido por unidad de energía informática" },
    { kpi: "WUE", norm: "Green Grid", measure: "el <strong>agua</strong> consumida por unidad de energía — pero del lado de la máquina, no del territorio" },
    { kpi: "ERF · COP · CER", norm: "ISO SC39 <em>(en curso)</em>", measure: "reutilización del calor, rendimiento de la refrigeración" },
  ],
  lettersH2: "Las calificaciones con letras ya existen — pero no miden lo mismo",
  lettersP: [
    "<p>El sector ya tiene <strong>calificaciones con letras</strong>. El <strong>PI</strong> (Performance Indicator, The Green Grid) clasifica un centro de datos de la <i class=\"gl gl-a\">A</i> a la <strong>G</strong>; el <strong>DCp</strong> (ETSI RGS/OEU-0011) lo clasifica de la <strong>A a la I</strong> — como la etiqueta energética de un frigorífico.</p>",
    "<p><strong>Pero</strong> esas letras miden la <strong>eficiencia energética de la infraestructura</strong> (PUE, calor residual, renovables); son <strong>autodeclaradas</strong> por el operador, sobre una máquina <strong>anónima</strong>. Nadie atribuye una letra a la <strong>aceptación social</strong> — agua, suelo, territorio, gobernanza — de un emplazamiento <strong>nombrado y real</strong>, desde <strong>fuera</strong>.</p>",
    "<p>El mismo alfabeto, una dimensión radicalmente distinta. Ese es exactamente el vacío que ocupamos.</p>",
  ],
  situateH2: "Dónde nos situamos",
  situateP: `<p>Nuestro pilar de Energía habla <strong>exactamente</strong> el lenguaje normado del sector — nos <em>apoyamos</em> en las normas, no las sorteamos. La <a href="${cheminDePage("es", "methodologie")}"><i class="gl gl-a">A</i> se demuestra</a>, de hecho, con una auditoría <strong>ISO/IEC 30134</strong> acreditada.</p>`,
  alignCols: { ours: "Nuestro indicador", theirs: "KPI oficial correspondiente" },
  alignRows: [
    { ours: "Energía · <strong>PUE</strong> (declarativo, calificado con prudencia)", theirs: "PUE — <strong>ISO/IEC 30134-2</strong>" },
    { ours: "Energía · suministro real (PPA, % renovables)", theirs: "REF — <strong>ISO/IEC 30134-3</strong>" },
    { ours: "Energía · intensidad de carbono (RTE eCO2mix)", theirs: "próximo al <strong>CUE</strong> (Green Grid)" },
    { ours: "Agua · WUE / origen real del agua", theirs: "<strong>WUE</strong> (Green Grid)" },
    { ours: "Suelo · recuperación de calor", theirs: "próximo al <strong>ERF</strong>" },
  ],
  beyondP: "<p>Y aquí está la diferencia, por construcción. Los KPI oficiales son <strong>todos</strong> indicadores de eficiencia de la infraestructura. <strong>Ninguno</strong> mide lo que calificamos en <strong>cuatro de nuestros cinco pilares</strong>:</p><ul><li><strong>Agua — el estrés hídrico del territorio</strong> (no el consumo de la máquina, sino la presión sobre el recurso local)</li><li><strong>Suelo y biodiversidad</strong> — suelo artificializado, zonas protegidas, corredores ecológicos</li><li><strong>Impacto local</strong> — capacidad de absorción del municipio, riesgo Seveso, oposición observada, posición de los cargos electos</li><li><strong>Transparencia y gobernanza</strong> — participación pública, consentimiento, información pública</li></ul><p>El sector optimiza la <strong>máquina</strong>. Nosotros calificamos su <strong>aceptación social en el territorio</strong>.</p>",
  etatH2: "Lo que el Estado examina, por su parte",
  etatIntro: "<p>Los KPI del sector se detienen en la máquina — pero la administración, ella, ya mira el territorio. En Île-de-France, donde la homologación del Estado francés (agrément) es <strong>obligatoria por encima de 5.000 m²</strong> de superficie construida, la prefectura de región publicó el 1 de junio de 2026 una <a href=\"https://www.drieat.ile-de-france.developpement-durable.gouv.fr/IMG/pdf/fiche_repere_relative_aux_demandes_agrement_des_centres_de_donnees_juin_2026.pdf\">ficha de referencia (fiche repère)</a> que dice, negro sobre blanco, lo que examina en un expediente de centro de datos. La lista se cruza con nuestros pilares casi línea a línea.</p>",
  etatCols: { theirs: "Lo que el Estado examina en Île-de-France", ours: "Nuestro indicador" },
  etatRows: [
    { theirs: "<strong>Implantar en las zonas de actividad existentes</strong> y los baldíos — sin extensión urbana si existe una alternativa ya urbanizada <em>(SDRIF, orientaciones reglamentarias 126, 102 y 85; senda ZAN)</em>", ours: "Suelo · estatus del suelo (artificializado / agrícola / natural)" },
    { theirs: "<strong>Por encima de 40 MW de conexión, atención reforzada</strong> en los sectores con fuerte tensión eléctrica, para no hipotecar la capacidad de la red de servir las demás necesidades locales", ours: "Energía · capacidad de conexión y cola de espera de la red" },
    { theirs: "<strong>20 % de la electricidad consumida recuperada en calor</strong> — nivel recomendado en el hipercentro de la aglomeración, a integrar desde el diseño del proyecto", ours: "Energía · posibilidad de conexión a una red de calefacción urbana · recuperación anunciada" },
    { theirs: "<strong>Vigilancia particular en las ZRE (zonas francesas de déficit hídrico con normas reforzadas de extracción)</strong> — acuíferos del Albiense, de Champigny y de Beauce, el Mauldre, una parte del Vexin, el Beuvronne, el Thérouanne y La Bassée — y limitación de las extracciones mediante la elección de la refrigeración", ours: "Agua · estrés hídrico de la cuenca · refrigeración y volumen anunciado" },
    { theirs: "<strong>Opinión de las entidades locales de acogida</strong> — compromisos esperados sobre el empleo, la formación y los equipamientos públicos", ours: "Impacto local · perfil del municipio · posición de los cargos electos" },
    { theirs: "<strong>PUE, WUE, ISO 14001 e ISO 50001</strong> — así como el <em>European Code of Conduct for Data Centres</em> — para justificar los rendimientos anunciados", ours: "Energía · PUE · Agua · WUE (véase la tabla de arriba)" },
  ],
  etatNote: "<p><strong>Lo que eso cambia para nosotros — y lo que no cambia.</strong> Estos criterios no son ni umbrales de calificación ni derecho nacional: son los puntos que una prefectura de región examina, expediente a expediente, para <em>una</em> homologación. No producen ninguna letra, ninguna comparación entre emplazamientos, y nada de ello se publica en una forma que pueda confrontarse.</p><p>Esa es precisamente la frontera. El Estado instruye <strong>caso por caso y a puerta cerrada</strong>; nosotros medimos las mismas dimensiones <strong>desde fuera, con el mismo baremo, sobre todo el corpus</strong> — y las publicamos. Calificamos lo que el Estado ya mira: es el mejor argumento contra la idea de que estas dimensiones serían invención nuestra.</p>",
  esgH2: "Los marcos ESG, y dónde nos situamos",
  esgIntro: `<p>Las finanzas sostenibles y la información de sostenibilidad también miran los centros de datos: los criterios ESG (ambiental, social, gobernanza) de los inversores, el informe de sostenibilidad que la directiva CSRD impone a las grandes empresas. Sus lecturas se refieren casi siempre al <strong>operador</strong> — la eficiencia de sus instalaciones, su electricidad, sus compromisos. El riesgo, en cambio, depende también del <strong>lugar</strong>. Cuatro de nuestros cinco pilares se cruzan con un tema de las normas europeas de información (ESRS, simplificadas en 2026): ${ESG.es.normes.E1}, ${ESG.es.normes.E3}, ${ESG.es.normes.E4}, ${ESG.es.normes.S3}. Es una correspondencia temática, no una conformidad: publicamos datos ESG a nivel de emplazamiento, y no calificamos empresas.</p>`,
  esgCadresIntro: "<p>Los marcos que cuentan, y lo que nuestra lectura por el lugar les aporta:</p>",
  esgCadres: ESG.es.methCadres,
  esgNote: `<p>La correspondencia pilar a pilar, y los indicadores territoriales de la Guide du Data Center Durable et Acceptable, se detallan en <a href="${cheminDePage("es", "methodologie")}#esg">el método</a>.</p>`,
  closeP: "El sector escribe la regla en sus libros blancos. Nosotros publicamos la calificación — en público, emplazamiento a emplazamiento — y citamos sus normas para ser inatacables, no para que nos den su bendición.",
  ctaMethod: "Ver nuestro método →",
  backHref: `${cheminDePage("es", "accueil")}`,
  backLabel: "← Volver a la portada",
};

/** La table servie au gabarit : `NORMES[lang]`. */
export const NORMES: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
