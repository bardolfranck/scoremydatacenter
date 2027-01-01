// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// La page « Portrait du site », qui EXPLIQUE le portrait (le portrait lui-même est dans portrait.ts) — UNE SEULE FOIS, un bloc par langue (i18n §13 : un gabarit, un objet `t` par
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
import { cheminDeFiche, cheminDePage, cheminDePortrait } from "../config/routes";

const FR = {
  title: "Le portrait du site — ScoreMyDataCenter",
  metaDescription: "Chaque data center a deux pages chez nous : la fiche technique et le portrait du site. Mêmes faits, deux lecteurs — l'analyste et le riverain.",
  tagline: "Observatoire indépendant",
  h1: "Le portrait du site",
  lead: "Chaque site noté a <strong>deux pages</strong> chez nous. Les mêmes faits, les mêmes sources — le portrait n'y ajoute que, en France, les résultats électoraux officiels de la commune — mais deux lecteurs qui n'ont ni le même temps, ni la même question. Confondre les deux, c'est en perdre un.",

  twoTitle: "Deux pages, deux lecteurs",
  portraitFor: "Le portrait du site",
  portraitWho: "Pour qui habite à côté, siège au conseil municipal, ou couvre le sujet.",
  portraitBullets: [
    "Ce qui <strong>pèse le plus</strong> sur la note, en trois points",
    "Où en est la procédure, et <strong>jusqu'à quand</strong> on peut encore agir",
    "Ce qu'il reste à demander, <strong>et à qui</strong>",
    "Fait pour être imprimé et posé sur une table",
  ],
  sheetFor: "La fiche technique",
  sheetWho: "Pour qui lit des indicateurs : exploitant, analyste, assureur, bureau d'études.",
  sheetBullets: [
    "Les <strong>vingt-deux indicateurs</strong> notés, un par un",
    "Chaque valeur avec <strong>sa source et sa date</strong>",
    "L'état de chaque mesure : mesurée, annoncée, absente du dossier",
    "Les sites comparables, notés sur la même grille",
  ],
  demoPortraitHref: cheminDePortrait("fr", "fr-campus-ia-fouju"),
  demoPortraitLabel: "Voir un portrait : Campus IA Fouju →",
  demoSheetHref: "/fr/dc/fr-campus-ia-fouju/",
  demoSheetLabel: "La fiche du même site →",
  notSimplified: "Le portrait n'est pas une version simplifiée de la fiche. Il ne retire rien : il range autrement, et il va jusqu'à la question que la fiche ne pose pas — « et maintenant, qu'est-ce que je fais ? ».",

  addsTitle: "Ce que le portrait ajoute",
  adds: [
    {
      icon: "measure",
      title: "Les points qui décideront",
      body: "Trois, pas vingt-deux. Choisis par le calcul, pas par nous : le facteur que le moteur désigne comme dominant d'abord, puis ce que le <strong>territoire impose</strong> avant ce que le <strong>porteur annonce</strong>. La distinction compte : l'un ne se négocie pas, l'autre si.",
    },
    {
      icon: "transparency",
      title: "Où en est la procédure, et jusqu'à quand",
      body: "Le délai de recours, la fenêtre d'observation, la voie de réclamation une fois le site en service — lus <strong>dans le texte de loi du pays ou de l'État concerné</strong>, jamais dans un commentaire. Quand nous ne l'avons pas lu, nous le disons et nous indiquons quoi demander à sa place.",
    },
    {
      icon: "local",
      title: "Ce qu'il reste à demander",
      body: "Chaque question sort d'un indicateur que le dossier ne renseigne pas, et elle se conjugue au temps de la procédure : « à demander avant le dépôt », « à verser à l'enquête », « à faire inscrire dans l'autorisation », « à réclamer au titre des prescriptions ». Une question sans son verbe est un vœu.",
    },
  ],

  refuseTitle: "Ce qu'il ne fait pas",
  refuse: [
    "<strong>Aucune affirmation sur la santé.</strong> Nous ne mesurons pas d'effet sanitaire et nous ne prétendons pas le faire. Nous publions ce qui figure au dossier, et ce qui n'y figure pas.",
    "<strong>Aucune phrase écrite à la main.</strong> Tout ce que vous lisez sur un portrait est dérivé des mêmes données que la fiche. Une phrase rédigée au cas par cas serait une affirmation que personne ne pourrait vérifier — et elle serait surlignée, donc crue.",
    "<strong>Aucune lettre que la fiche retient.</strong> Quand la note d'un site ou d'un pilier n'est pas publiable, elle n'apparaît pas davantage ici. Les deux pages disent la même chose, ou elles ne disent rien.",
  ],

  madeTitle: "Comment il est fabriqué",
  madeBody: "Le portrait et la fiche lisent <strong>le même artefact</strong>, produit par le même calcul. Rien n'est saisi deux fois, donc rien ne peut diverger. Les questions viennent d'une table « indicateur × état × stade » ; la procédure d'un dossier où chaque affirmation porte son article de loi, un lien vers le texte et la date à laquelle nous l'avons lu. Quand une juridiction n'est pas lue, le portrait ne l'invente pas : il dit ce qui reste vrai sans elle. <a href=\"/fr/methodologie/\">La méthode</a> et <a href=\"/fr/la-note-pas-a-pas/\">la note pas à pas</a> détaillent le calcul.",

  findTitle: "Trouver le portrait d'un site",
  findBody: "Il n'y a pas de liste des portraits : il y en a un par site noté, et on l'atteint par le site. Partez du lieu, ou de la note.",
  mapHref: "/fr/carte/",
  mapLabel: "Chercher sur la carte →",
  rankHref: "/fr/classement/",
  rankLabel: "Parcourir le classement →",
  examplesIntro: "Trois exemples, trois situations différentes :",
  examples: [
    { href: cheminDePortrait("fr", "fr-campus-ia-fouju"), name: "Campus IA Fouju", why: "projet en instruction en Seine-et-Marne : la fenêtre d'observation est ouverte, et la procédure française est lue en entier." },
    { href: cheminDePortrait("en", "us-stamp-data-center"), name: "STAMP Data Center (New York)", why: "projet annoncé aux États-Unis : audience obligatoire de l'agence de développement, examen SEQRA, recours à quatre mois." },
    { href: cheminDePortrait("en", "us-microsoft-hoffman-estates-campus"), name: "Hoffman Estates (Illinois)", why: "un État dont nous n'avons pas encore lu la loi : le portrait dit ce qui reste vrai, et quoi demander à la place." },
  ],
};

const EN: typeof FR = {
  title: "The site portrait — ScoreMyDataCenter",
  metaDescription: "Every data centre has two pages here: the technical sheet and the site portrait. Same facts, two readers — the analyst and the neighbour.",
  tagline: "Independent observatory",
  h1: "The site portrait",
  lead: "Every graded site has <strong>two pages</strong> here. The same facts, the same sources — the portrait adds only, in France, the official election results of the municipality — but two readers who share neither the time nor the question. Confuse them and you lose one.",

  twoTitle: "Two pages, two readers",
  portraitFor: "The site portrait",
  portraitWho: "For whoever lives next to it, sits on the council, or covers the story.",
  portraitBullets: [
    "What <strong>weighs most</strong> on the grade, in three points",
    "Where the procedure stands, and <strong>until when</strong> anything can still be done",
    "What is still worth asking for, <strong>and of whom</strong>",
    "Built to be printed and put on a table",
  ],
  sheetFor: "The technical sheet",
  sheetWho: "For whoever reads indicators: operator, analyst, insurer, consultancy.",
  sheetBullets: [
    "The <strong>twenty-two scored indicators</strong>, one by one",
    "Every value with <strong>its source and its date</strong>",
    "The state of each measure: measured, announced, absent from the file",
    "Comparable sites, graded on the same grid",
  ],
  demoPortraitHref: cheminDePortrait("en", "us-stamp-data-center"),
  demoPortraitLabel: "See a portrait: STAMP Data Center →",
  demoSheetHref: "/dc/us-stamp-data-center/",
  demoSheetLabel: "The same site's technical sheet →",
  notSimplified: "The portrait is not a simplified sheet. It removes nothing: it orders differently, and it goes as far as the question the sheet does not ask — “and now, what do I do?”.",

  addsTitle: "What the portrait adds",
  adds: [
    {
      icon: "measure",
      title: "The points that will decide",
      body: "Three, not twenty-two. Chosen by the calculation, not by us: the factor the engine names as dominant first, then what the <strong>territory imposes</strong> before what the <strong>developer announces</strong>. The distinction matters: one is not negotiable, the other is.",
    },
    {
      icon: "transparency",
      title: "Where the procedure stands, and until when",
      body: "The appeal deadline, the comment window, the complaint route once the site is running — read <strong>in the statute of the country or state concerned</strong>, never in a commentary. Where we have not read it, we say so and say what to ask for instead.",
    },
    {
      icon: "local",
      title: "What is still worth asking for",
      body: "Each question comes from a measure the file leaves blank, and it is conjugated to the stage of the procedure: “to ask before the application is filed”, “to put to the inquiry”, “to get written into the approval”, “to claim under the operating conditions”. A question without its verb is a wish.",
    },
  ],

  refuseTitle: "What it does not do",
  refuse: [
    "<strong>No claim about health.</strong> We measure no health effect and we do not claim to. We publish what is in the file, and what is not.",
    "<strong>No sentence written by hand.</strong> Everything on a portrait is derived from the same data as the sheet. A sentence written case by case would be a claim nobody could check — and it would be highlighted, therefore believed.",
    "<strong>No letter the sheet withholds.</strong> Where a site's or a pillar's grade is not publishable, it does not appear here either. The two pages say the same thing, or they say nothing.",
  ],

  madeTitle: "How it is built",
  madeBody: "The portrait and the sheet read <strong>the same artefact</strong>, produced by the same calculation. Nothing is entered twice, so nothing can diverge. The questions come from an “indicator × state × stage” table; the procedure from a registry where every claim carries its article, a link to the text, and the date we read it. Where a jurisdiction is unread, the portrait does not invent it: it says what remains true without it. <a href=\"/methodology/\">The method</a> and <a href=\"/the-grade-step-by-step/\">the grade step by step</a> set out the calculation.",

  findTitle: "Finding a site's portrait",
  findBody: "There is no list of portraits: there is one per graded site, and you reach it through the site. Start from the place, or from the grade.",
  mapHref: "/map/",
  mapLabel: "Search the map →",
  rankHref: "/ranking/",
  rankLabel: "Browse the ranking →",
  examplesIntro: "Three examples, three different situations:",
  examples: [
    { href: cheminDePortrait("fr", "fr-campus-ia-fouju"), name: "Campus IA Fouju (France)", why: "a project under review: the comment window is open, and the French procedure is read in full." },
    { href: cheminDePortrait("en", "us-stamp-data-center"), name: "STAMP Data Center (New York)", why: "an announced US project: a mandatory development-agency hearing, SEQRA review, a four-month challenge window." },
    { href: cheminDePortrait("en", "us-microsoft-hoffman-estates-campus"), name: "Hoffman Estates (Illinois)", why: "a state whose law we have not read yet: the portrait says what remains true, and what to ask for instead." },
  ],
};


// ── NÉERLANDAIS — EN PRÉPARATION, PAS ENCORE SERVI (voir `content/langues.ts`).
// ⚠️ Les valeurs ci-dessous sont encore LE TEXTE FRANÇAIS, copié tel quel. Elles sont là
// pour qu'un traducteur natif ait la source sous les yeux, à sa place dans la structure.
// Elles NE DOIVENT PAS partir en ligne : `nl` n'est pas dans `LANGUES_VIVANTES`, et
// `test_une_langue_ne_devient_vivante_que_traduite` refuse de l'y faire entrer tant que
// ses valeurs sont celles du français.
const NL: typeof FR = {
  title: "Het portret van de site — ScoreMyDataCenter",
  metaDescription: "Elk datacenter heeft bij ons twee pagina's: de technische fiche en het portret van de site. Dezelfde feiten, twee lezers — de analist en de omwonende.",
  tagline: "Onafhankelijk observatorium",
  h1: "Het portret van de site",
  lead: "Elke beoordeelde site heeft bij ons <strong>twee pagina's</strong>. Dezelfde feiten, dezelfde bronnen — het portret voegt alleen, in Frankrijk, de officiële verkiezingsuitslagen van de gemeente toe — maar twee lezers die niet dezelfde tijd en niet dezelfde vraag hebben. Wie ze verwart, raakt er één kwijt.",

  twoTitle: "Twee pagina's, twee lezers",
  portraitFor: "Het portret van de site",
  portraitWho: "Voor wie ernaast woont, in de gemeenteraad zit of over het onderwerp schrijft.",
  portraitBullets: [
    "Wat <strong>het zwaarst weegt</strong> op het cijfer, in drie punten",
    "Waar de procedure staat, en <strong>tot wanneer</strong> er nog iets te doen valt",
    "Wat er nog te vragen valt, <strong>en aan wie</strong>",
    "Gemaakt om af te drukken en op tafel te leggen",
  ],
  sheetFor: "De technische fiche",
  sheetWho: "Voor wie indicatoren leest: exploitant, analist, verzekeraar, adviesbureau.",
  sheetBullets: [
    "De <strong>tweeëntwintig beoordeelde indicatoren</strong>, één voor één",
    "Elke waarde met <strong>de bijbehorende bron en datum</strong>",
    "De status van elke meting: gemeten, aangekondigd, niet in het dossier",
    "Vergelijkbare sites, beoordeeld langs dezelfde meetlat",
  ],
  // 🔴 L'EXEMPLE DE L'ÉDITION NÉERLANDAISE EST UN SITE NÉERLANDAIS (Franck, 2026-11-06 :
  // « prends-en un, emblématique : le mieux noté »). C'était un projet FRANÇAIS, sous une
  // adresse néerlandaise qui n'existe plus depuis que l'édition couvre son pays. Eurofiber
  // Nedzone est la meilleure note SITE du corpus néerlandais (83,9 — B), et c'est un site EN
  // SERVICE : il montre la situation que les deux autres exemples ne montrent pas.
  demoPortraitHref: cheminDePortrait("nl", "nl-eurofiber-datacenter-nedzone"),
  demoPortraitLabel: "Bekijk een portret: Eurofiber Datacenter Nedzone →",
  demoSheetHref: "/nl/dc/nl-eurofiber-datacenter-nedzone/",
  demoSheetLabel: "De fiche van dezelfde site →",
  notSimplified: "Het portret is geen vereenvoudigde fiche. Het laat niets weg: het ordent anders, en het gaat door tot de vraag die de fiche niet stelt — ‘en wat doe ik nu?’.",

  addsTitle: "Wat het portret toevoegt",
  adds: [
    {
      icon: "measure",
      title: "De punten die de doorslag geven",
      body: "Drie, geen tweeëntwintig. Gekozen door de berekening, niet door ons: eerst de factor die de motor als dominant aanwijst, daarna wat het <strong>gebied oplegt</strong> vóór wat de <strong>initiatiefnemer aankondigt</strong>. Dat onderscheid telt: over het ene valt niet te onderhandelen, over het andere wel.",
    },
    {
      icon: "transparency",
      title: "Waar de procedure staat, en tot wanneer",
      body: "De beroepstermijn, de inspraakperiode, de klachtenweg zodra de site in bedrijf is — gelezen <strong>in de wettekst van het betrokken land of de betrokken staat</strong>, nooit in een commentaar. Waar we die tekst niet hebben gelezen, zeggen we dat, en zeggen we wat u in de plaats ervan kunt vragen.",
    },
    {
      icon: "local",
      title: "Wat er nog te vragen valt",
      body: "Elke vraag komt uit een indicator die het dossier niet invult, en ze wordt vervoegd naar het stadium van de procedure: ‘te vragen vóór de indiening’, ‘in te brengen tijdens de inspraak’, ‘te laten opnemen in de vergunning’, ‘af te dwingen via de voorschriften’. Een vraag zonder werkwoord is een wens.",
    },
  ],

  refuseTitle: "Wat het niet doet",
  refuse: [
    "<strong>Geen enkele uitspraak over gezondheid.</strong> We meten geen gezondheidseffecten en we beweren niet dat we dat doen. We publiceren wat in het dossier staat — en wat er niet in staat.",
    "<strong>Geen enkele zin uit de losse hand.</strong> Alles wat u op een portret leest, is afgeleid uit dezelfde gegevens als de fiche. Een zin die per geval wordt geschreven, zou een bewering zijn die niemand kan controleren — en ze zou gemarkeerd zijn, dus geloofd.",
    "<strong>Geen enkele letter die de fiche achterhoudt.</strong> Wanneer het cijfer van een site of een pijler niet publiceerbaar is, verschijnt het hier evenmin. De twee pagina's zeggen hetzelfde, of ze zeggen niets.",
  ],

  madeTitle: "Hoe het wordt gemaakt",
  madeBody: "Het portret en de fiche lezen <strong>hetzelfde artefact</strong>, geproduceerd door dezelfde berekening. Niets wordt twee keer ingevoerd, dus niets kan uiteenlopen. De vragen komen uit een tabel ‘indicator × status × stadium’; de procedure uit een register waarin elke bewering zijn wetsartikel draagt, met een link naar de tekst en de datum waarop we die hebben gelezen. Waar een rechtsgebied niet is gelezen, verzint het portret het niet: het zegt wat ook zonder dat rechtsgebied waar blijft. <a href=\"/nl/methodologie/\">De methode</a> en <a href=\"/the-grade-step-by-step/\">het cijfer stap voor stap</a> beschrijven de berekening.",

  findTitle: "Het portret van een site vinden",
  findBody: "Er is geen lijst van portretten: er is er één per beoordeelde site, en u bereikt het via de site. Vertrek vanaf de plek, of vanaf het cijfer.",
  mapHref: "/nl/kaart/",
  mapLabel: "Zoeken op de kaart →",
  rankHref: "/nl/ranglijst/",
  rankLabel: "Door de ranglijst bladeren →",
  examplesIntro: "Drie voorbeelden, drie verschillende situaties:",
  examples: [
    { href: cheminDePortrait("nl", "nl-eurofiber-datacenter-nedzone"), name: "Eurofiber Datacenter Nedzone (Nederland)", why: "een site in bedrijf, en het hoogste SITE-cijfer van het Nederlandse corpus: geen inspraakperiode meer — het portret zegt wat er dan nog te vragen valt." },
    { href: cheminDePortrait("en", "us-stamp-data-center"), name: "STAMP Data Center (New York)", why: "een aangekondigd project in de Verenigde Staten: verplichte hoorzitting van het ontwikkelingsagentschap, SEQRA-toetsing, beroep binnen vier maanden." },
    { href: cheminDePortrait("en", "us-microsoft-hoffman-estates-campus"), name: "Hoffman Estates (Illinois)", why: "een staat waarvan we de wet nog niet hebben gelezen: het portret zegt wat waar blijft, en wat u in de plaats kunt vragen." },
  ],
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par un agent natif (livraison
// `_held-de-site*-2026-12-01`), câblé ici dans la structure du néerlandais. AUCUNE page ne
// le sert : `de` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la décision de
// Franck.
// 🔴 LIENS — en attendant les routes /de/ : chaque lien interne part vers la page ANGLAISE
// de la même famille. `cheminDePage("de", …)` retombe sur `EDITION_DE_REPLI` tant que
// `FAMILLES` (config/routes.ts) n'a pas de colonne `de` ; le jour où elle existe, le lien la
// suit sans qu'on rouvre cette table. Un lecteur allemand n'atterrit jamais sur une page
// française.
const DE: typeof FR = {
  title: "Das Standortporträt – ScoreMyDataCenter",
  metaDescription: "Jedes Rechenzentrum hat bei uns zwei Seiten: das technische Profil und das Standortporträt. Dieselben Fakten, zwei Leserschaften – die Analystin und der Anwohner.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Das Standortporträt",
  lead: "Jeder bewertete Standort hat bei uns <strong>zwei Seiten</strong>. Dieselben Fakten, dieselben Quellen – das Porträt ergänzt nur, in Frankreich, die amtlichen Wahlergebnisse der Gemeinde –, aber zwei Leserschaften, die weder dieselbe Zeit noch dieselbe Frage haben. Wer beide vermengt, verliert eine davon.",

  twoTitle: "Zwei Seiten, zwei Leserschaften",
  portraitFor: "Das Standortporträt",
  portraitWho: "Für alle, die nebenan wohnen, im Gemeinderat sitzen oder über das Thema berichten.",
  portraitBullets: [
    "Was die Bewertung <strong>am stärksten beeinflusst</strong>, in drei Punkten",
    "Wo das Verfahren steht und <strong>bis wann</strong> man noch handeln kann",
    "Was noch einzufordern ist, <strong>und bei wem</strong>",
    "Gemacht, um ausgedruckt und auf den Tisch gelegt zu werden",
  ],
  sheetFor: "Das technische Profil",
  sheetWho: "Für alle, die Indikatoren lesen: Betreiber, Analysten, Versicherer, Ingenieurbüros.",
  sheetBullets: [
    "Die <strong>zweiundzwanzig bewerteten Indikatoren</strong>, einzeln",
    "Jeder Wert mit <strong>Quelle und Datum</strong>",
    "Der Status jeder Messung: gemessen, angekündigt, in den Unterlagen nicht enthalten",
    "Vergleichbare Standorte, nach demselben Raster bewertet",
  ],
  demoPortraitHref: `${cheminDePortrait("de", "fr-campus-ia-fouju")}`,
  demoPortraitLabel: "Ein Porträt ansehen: Campus IA Fouju →",
  demoSheetHref: `${cheminDeFiche("de", "fr-campus-ia-fouju")}`,
  demoSheetLabel: "Das Profil desselben Standorts →",
  notSimplified: "Das Porträt ist keine vereinfachte Fassung des Profils. Es lässt nichts weg: Es ordnet anders, und es geht bis zu der Frage, die das Profil nicht stellt – „Und was tue ich jetzt?“.",

  addsTitle: "Was das Porträt ergänzt",
  adds: [
    {
      icon: "measure",
      title: "Die entscheidenden Punkte",
      body: "Drei, nicht zweiundzwanzig. Ausgewählt durch die Berechnung, nicht durch uns: zuerst der Faktor, den das Rechenmodell als dominierend ausweist, dann das, was das <strong>Gebiet vorgibt</strong>, vor dem, was der <strong>Projektträger ankündigt</strong>. Der Unterschied zählt: Das eine ist nicht verhandelbar, das andere schon.",
    },
    {
      icon: "transparency",
      title: "Wo das Verfahren steht, und bis wann",
      body: "Die Rechtsbehelfsfrist, das Fenster für Stellungnahmen, der Beschwerdeweg nach Inbetriebnahme – gelesen <strong>im Gesetzestext des betreffenden Landes oder Bundesstaats</strong>, nie in einem Kommentar. Wenn wir ihn nicht gelesen haben, sagen wir es und geben an, was man stattdessen erfragen sollte.",
    },
    {
      icon: "local",
      title: "Was noch einzufordern ist",
      body: "Jede Frage ergibt sich aus einem Indikator, zu dem die Unterlagen keine Angabe machen, und sie richtet sich nach dem Stand des Verfahrens: „vor der Antragstellung zu erfragen“, „im Beteiligungsverfahren einzubringen“, „in die Genehmigung aufnehmen zu lassen“, „im Rahmen der Auflagen einzufordern“. Eine Frage ohne ihr Verb ist ein bloßer Wunsch.",
    },
  ],

  refuseTitle: "Was es nicht tut",
  refuse: [
    "<strong>Keine Aussage zur Gesundheit.</strong> Wir messen keine gesundheitlichen Auswirkungen und behaupten auch nicht, dies zu tun. Wir veröffentlichen, was in den Unterlagen steht – und was dort nicht steht.",
    "<strong>Kein von Hand geschriebener Satz.</strong> Alles, was Sie in einem Porträt lesen, ist aus denselben Daten abgeleitet wie das Profil. Ein Satz, der im Einzelfall formuliert wird, wäre eine Behauptung, die niemand überprüfen könnte – und sie wäre hervorgehoben, also würde man ihr glauben.",
    "<strong>Kein Buchstabe, den das Profil zurückhält.</strong> Wenn die Bewertung eines Standorts oder einer Säule nicht veröffentlichungsfähig ist, erscheint sie auch hier nicht. Beide Seiten sagen dasselbe – oder sie sagen nichts.",
  ],

  madeTitle: "Wie es entsteht",
  madeBody: `Porträt und Profil lesen <strong>dasselbe Artefakt</strong>, erzeugt durch dieselbe Berechnung. Nichts wird doppelt erfasst, also kann nichts auseinanderlaufen. Die Fragen stammen aus einer Tabelle „Indikator × Status × Verfahrensstand“; das Verfahren aus einem Dossier, in dem jede Aussage ihren Gesetzesartikel, einen Link zum Text und das Datum trägt, an dem wir ihn gelesen haben. Wenn eine Rechtsordnung noch nicht ausgewertet ist, erfindet das Porträt sie nicht: Es sagt, was ohne sie wahr bleibt. <a href="${cheminDePage("de", "methodologie")}">Die Methode</a> und <a href="${cheminDePage("de", "note-pas-a-pas")}">die Bewertung Schritt für Schritt</a> erläutern die Berechnung.`,

  findTitle: "Das Porträt eines Standorts finden",
  findBody: "Es gibt keine Liste der Porträts: Es gibt eines pro bewertetem Standort, und man erreicht es über den Standort. Gehen Sie vom Ort aus oder von der Bewertung.",
  mapHref: `${cheminDePage("de", "carte")}`,
  mapLabel: "Auf der Karte suchen →",
  rankHref: `${cheminDePage("de", "classement")}`,
  rankLabel: "Die Rangliste durchsehen →",
  examplesIntro: "Drei Beispiele, drei unterschiedliche Situationen:",
  examples: [
    { href: `${cheminDePortrait("de", "fr-campus-ia-fouju")}`, name: "Campus IA Fouju", why: "Projekt im Genehmigungsverfahren in Seine-et-Marne: Das Fenster für Stellungnahmen ist offen, und das französische Verfahren ist vollständig im Gesetzestext ausgewertet." },
    { href: cheminDePortrait("en", "us-stamp-data-center"), name: "STAMP Data Center (New York)", why: "angekündigtes Projekt in den Vereinigten Staaten: verpflichtende Anhörung der Wirtschaftsförderungsagentur, SEQRA-Prüfung, Rechtsbehelf innerhalb von vier Monaten." },
    { href: cheminDePortrait("en", "us-microsoft-hoffman-estates-campus"), name: "Hoffman Estates (Illinois)", why: "ein Bundesstaat, dessen Gesetz wir noch nicht ausgewertet haben: Das Porträt sagt, was wahr bleibt, und was man stattdessen erfragen sollte." },
  ],
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  title: "El retrato del emplazamiento — ScoreMyDataCenter",
  metaDescription: "Cada centro de datos tiene dos páginas en nuestra casa: la ficha técnica y el retrato del emplazamiento. Los mismos hechos, dos lectores — el analista y el vecino.",
  tagline: "Observatorio independiente",
  h1: "El retrato del emplazamiento",
  lead: "Cada emplazamiento calificado tiene <strong>dos páginas</strong> en nuestra casa. Los mismos hechos, las mismas fuentes — el retrato solo añade, en Francia, los resultados electorales oficiales del municipio —, pero dos lectores que no tienen ni el mismo tiempo ni la misma pregunta. Confundir las dos es perder una.",
  twoTitle: "Dos páginas, dos lectores",
  portraitFor: "El retrato del emplazamiento",
  portraitWho: "Para quien vive al lado, se sienta en el pleno municipal o cubre el tema.",
  portraitBullets: [
    "Lo que <strong>más pesa</strong> en la calificación, en tres puntos",
    "En qué punto está el procedimiento, y <strong>hasta cuándo</strong> se puede actuar todavía",
    "Lo que queda por pedir, <strong>y a quién</strong>",
    "Hecho para imprimirse y ponerse sobre una mesa",
  ],
  sheetFor: "La ficha técnica",
  sheetWho: "Para quien lee indicadores: operador, analista, asegurador, consultora de ingeniería.",
  sheetBullets: [
    "Los <strong>veintidós indicadores</strong> calificados, uno a uno",
    "Cada valor con <strong>su fuente y su fecha</strong>",
    "El estado de cada medición: medida, anunciada, ausente del expediente",
    "Los emplazamientos comparables, calificados con el mismo baremo",
  ],
  demoPortraitHref: `${cheminDePortrait("es", "fr-campus-ia-fouju")}`,
  demoPortraitLabel: "Ver un retrato: Campus IA Fouju →",
  demoSheetHref: `${cheminDeFiche("es", "fr-campus-ia-fouju")}`,
  demoSheetLabel: "La ficha del mismo emplazamiento →",
  notSimplified: "El retrato no es una versión simplificada de la ficha. No quita nada: ordena de otra manera, y llega hasta la pregunta que la ficha no plantea — «y ahora, ¿qué hago?».",
  addsTitle: "Lo que el retrato añade",
  adds: [
    {
      icon: "measure",
      title: "Los puntos que decidirán",
      body: "Tres, no veintidós. Elegidos por el cálculo, no por nosotros: primero el factor que el motor designa como dominante, luego lo que el <strong>territorio impone</strong> antes de lo que el <strong>promotor anuncia</strong>. La distinción cuenta: lo uno no se negocia, lo otro sí.",
    },
    {
      icon: "transparency",
      title: "En qué punto está el procedimiento, y hasta cuándo",
      body: "El plazo de recurso, la ventana de alegaciones, la vía de reclamación una vez el emplazamiento en servicio — leídos <strong>en el texto de ley del país o del estado en cuestión</strong>, nunca en un comentario. Cuando no lo hemos leído, lo decimos e indicamos qué pedir en su lugar.",
    },
    {
      icon: "local",
      title: "Lo que queda por pedir",
      body: "Cada pregunta sale de un indicador que el expediente no cumplimenta, y se conjuga en el tiempo del procedimiento: «por pedir antes de la presentación», «por presentar en la información pública», «por hacer constar en la autorización», «por reclamar a título de las prescripciones». Una pregunta sin su verbo es un deseo.",
    },
  ],
  refuseTitle: "Lo que no hace",
  refuse: [
    "<strong>Ninguna afirmación sobre la salud.</strong> No medimos efectos sanitarios y no pretendemos hacerlo. Publicamos lo que figura en el expediente, y lo que no figura.",
    "<strong>Ninguna frase escrita a mano.</strong> Todo lo que usted lee en un retrato se deriva de los mismos datos que la ficha. Una frase redactada caso por caso sería una afirmación que nadie podría verificar — y estaría destacada, luego creída.",
    "<strong>Ninguna letra que la ficha retiene.</strong> Cuando la calificación de un emplazamiento o de un pilar no es publicable, tampoco aparece aquí. Las dos páginas dicen lo mismo, o no dicen nada.",
  ],
  madeTitle: "Cómo se fabrica",
  madeBody: `El retrato y la ficha leen <strong>el mismo artefacto</strong>, producido por el mismo cálculo. Nada se introduce dos veces, luego nada puede divergir. Las preguntas vienen de una tabla «indicador × estado × fase»; el procedimiento, de un dosier donde cada afirmación lleva su artículo de ley, un enlace al texto y la fecha en que lo leímos. Cuando una jurisdicción no está leída, el retrato no la inventa: dice lo que sigue siendo verdad sin ella. <a href="${cheminDePage("es", "methodologie")}">El método</a> y <a href="${cheminDePage("es", "note-pas-a-pas")}">la calificación paso a paso</a> detallan el cálculo.`,
  findTitle: "Encontrar el retrato de un emplazamiento",
  findBody: "No hay una lista de retratos: hay uno por emplazamiento calificado, y se llega a él por el emplazamiento. Parta del lugar, o de la calificación.",
  mapHref: `${cheminDePage("es", "carte")}`,
  mapLabel: "Buscar en el mapa →",
  rankHref: `${cheminDePage("es", "classement")}`,
  rankLabel: "Recorrer la clasificación →",
  examplesIntro: "Tres ejemplos, tres situaciones distintas:",
  examples: [
    { href: `${cheminDePortrait("es", "fr-campus-ia-fouju")}`, name: "Campus IA Fouju", why: "proyecto en tramitación en Seine-et-Marne: la ventana de alegaciones está abierta, y el procedimiento francés está leído por entero." },
    { href: cheminDePortrait("en", "us-stamp-data-center"), name: "STAMP Data Center (Nueva York)", why: "proyecto anunciado en Estados Unidos: audiencia obligatoria de la agencia de desarrollo, examen SEQRA, recurso en cuatro meses." },
    { href: cheminDePortrait("en", "us-microsoft-hoffman-estates-campus"), name: "Hoffman Estates (Illinois)", why: "un estado cuya ley aún no hemos leído: el retrato dice lo que sigue siendo verdad, y qué pedir en su lugar." },
  ],
};

/** La table servie au gabarit : `PORTRAIT_EXPLAINER[lang]`. */
export const PORTRAIT_EXPLAINER: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
