// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// "Qui sommes-nous" texts — single source for the home #about section AND the
// dedicated /fr/qui-sommes-nous page (i18n §13: one block per language, no drift).
import { cheminDePage } from "./routes";

export const FR_ABOUT = {
  // Le chemin de la page « Méthode » dans cette langue : un slug localisé, pas un mot.
  // Il était choisi par un ternaire dans `AboutSection.astro`, qui sert DEUX surfaces
  // (l'accueil et qui-sommes-nous) — donc un endroit où aucune des deux ne le voyait.
  methodePath: "/fr/methodologie/",
  aboutTitle: "Qui sommes-nous ?",
  aboutPhotoAlt: "Franck Bardol, fondateur de ScoreMyDataCenter",
  aboutPhotoCaption: "Franck Bardol, fondateur de ScoreMyDataCenter",
  aboutLinkedinUrl: "https://www.linkedin.com/in/franckbardol/",
  ia: {
    heading: "L'IA au service de la méthode, pas à la place de l'humain.",
    sub: "Parce que <strong class=\"hero-red\">calculer un nutri-score pour tous les data centers d'Europe ne s'improvise pas</strong>. Une architecture d'agents spécialisés pour traiter des dizaines de milliers de sources afin de noter chaque data center avec rigueur — sous contrôle humain.",
    steps: [
      { icon: "collect", title: "Collecter", body: "Les agents repèrent les sources publiques utiles : dossiers réglementaires, données institutionnelles, documents opérateurs, cartes, décisions locales et articles de presse." },
      { icon: "structure", title: "Structurer", body: "Ils transforment ces sources hétérogènes en données comparables : puissance, eau, foncier, réseau, concertation, transparence, statut du projet." },
      { icon: "verify", title: "Vérifier", body: "Ils croisent les informations, signalent les contradictions, identifient les données manquantes et conservent la source de chaque fait." },
      { icon: "compute", title: "Calculer", body: "Ils appliquent la même méthode à chaque projet, recalculent les notes et vérifient que les seuils, règles et garde-fous sont respectés." },
      { icon: "watch", title: "Surveiller", body: "Ils détectent les changements : nouvelle autorisation, recours, modification du projet, publication d'un chiffre, évolution du réseau ou du contexte local." },
      { icon: "publish", title: "Préparer la publication", body: "Ils produisent une première synthèse factuelle et signalent les formulations fragiles. La validation finale, les arbitrages et la publication restent sous ma responsabilité." },
    ],
    humanTitle: "Responsabilité humaine",
    humanBody: "Je définis la stratégie, les méthodes et leurs pondérations, et les règles de publication. J'arbitre les cas complexes, tranche les désaccords, orchestre les agents IA spécialisés et assume chaque note publiée. Les agents proposent, l'humain tranche.",
    closing: "<strong>L'IA permet de travailler à l'échelle du corpus. La méthode, les arbitrages et la responsabilité restent humains.</strong>",
    closingCta: "Comprendre notre méthode",
  },
  teamCta: "Envie d'en être ? Contribuez sur GitHub ↗",
  teamCtaUrl: "https://github.com/bardolfranck/scoremydatacenter",
  aboutHeadline: "Un observatoire indépendant.",
  // Le POURQUOI (Franck, 2026-11-27), sous le titre de la section.
  aboutWhy: "Nous mesurons l'impact de chaque data center, site par site, pour que chacun connaisse les vrais risques avant de décider.",
  founderLine: "ScoreMyDataCenter est l'œuvre de <strong>Franck Bardol</strong>. À l'intersection de l'infrastructure IA, de l'éthique et de la décision publique.",
  founderHeading: "Le fondateur",
  aboutPledges: [
    { icon: "verify", text: "<strong>Indépendant</strong> : aucun financement opérateur, aucun conflit d'intérêt." },
    { icon: "publish", text: "<strong>Public</strong> : méthode, sources et notes accessibles à tous." },
    { icon: "human", text: "<strong>Ouvert</strong> : corrections et réponses possibles pour chaque projet noté." },
  ],
  founderFacts: [
    { icon: "gradcap", text: "Professeur associé (Université de Genève, entre autres) · expert indépendant en IA auprès de la <strong>Commission européenne</strong>" },
    { icon: "users", text: "Distingué parmi les <a href=\"https://www.usinenouvelle.com/article/portraits-les-mediateurs-de-l-ia.N650229\" target=\"_blank\" rel=\"noopener\">100 experts français de l'IA</a> · participation à la rédaction du <strong>rapport Villani</strong> sur la stratégie IA de la France" },
    { icon: "chartup", text: "Première carrière en banque d'investissement, responsable de la recherche quantitative : <strong>construire des scores rigoureux et opposables est son métier d'origine</strong>" },
    { icon: "book", text: "Auteur de <a href=\"https://www.lgdj.fr/concevoir-une-ia-responsable-9782297287678.html\" target=\"_blank\" rel=\"noopener\">« Concevoir une IA responsable — Pourquoi ce n'est jamais “juste un outil” ? Manuel d'éthique de terrain »</a> (LGDJ), <a href=\"https://www.amazon.fr/High-performance-Algorithmic-Trading-Machine-Learning/dp/9365893895\" target=\"_blank\" rel=\"noopener\">« High-Performance Algorithmic Trading using AI »</a> et <a href=\"https://www.amazon.fr/Baby-Sitters-lIA-syndrome-Reprenez-attention-ebook/dp/B0GX34RW3P\" target=\"_blank\" rel=\"noopener\">« Les Baby-Sitters de l'IA »</a>" },
    { icon: "bank", text: "Fondateur du <a href=\"https://www.meetup.com/paris-machine-learning-applications-group/\" target=\"_blank\" rel=\"noopener\">Paris Machine Learning</a> (8 500 experts en IA) · plus de 50 000 professionnels formés sur LinkedIn Learning" },
  ],
  founderProfile: { url: "https://bardol.org", label: "Profil complet" },
  expertiseKicker: "Une expertise au service du débat public",
  expertise: [
    { icon: "users", title: "10+ ans", body: "en IA, données et modélisation quantitative" },
    { icon: "bank", title: "Entreprises & institutions", body: "Projets IA pour la Banque de France, Thales, Airbus, General Electric, Bouygues Colas, SNCF, Saint-Gobain, STMicroelectronics, le projet de fusion nucléaire ITER/CEA, Vinci, GlaxoSmithKline, le Centre National d'Études Spatiales, des PME-PMI…" },
    { icon: "book", title: "Formation & transmission", body: "cours, conférences, keynotes, MOOCs LinkedIn Learning (50 000+ professionnels formés à l'IA)" },
    { icon: "certificate", title: "Éthique & responsabilité", body: "Master IA et machine learning (Université Paris 6 – CNAM), Management (Université de Genève), Modélisation statistique (Université Paris Nanterre) et Certificat en Éthique Philosophique (Université de Genève)" },
  ],
  strengthsTitle: "Ce qui fait la force de ScoreMyDataCenter",
  strengths: [
    "Un corpus exhaustif et actualisé en continu",
    "Une méthode unique, publique et versionnée",
    "Des notes expliquées, sourcées et contestables",
    "Un observatoire construit pour durer",
  ],
};

export const EN_ABOUT = {
  // Le chemin de la page « Méthode » dans cette langue : un slug localisé, pas un mot.
  // Il était choisi par un ternaire dans `AboutSection.astro`, qui sert DEUX surfaces
  // (l'accueil et qui-sommes-nous) — donc un endroit où aucune des deux ne le voyait.
  methodePath: "/methodology/",
  aboutTitle: "Who we are",
  aboutPhotoAlt: "Franck Bardol, founder of ScoreMyDataCenter",
  aboutPhotoCaption: "Franck Bardol, founder of ScoreMyDataCenter",
  aboutLinkedinUrl: "https://www.linkedin.com/in/franckbardol/",
  ia: {
    heading: "AI in service of the method, not in place of the human.",
    sub: "Because <strong class=\"hero-red\">computing a Nutri-Score for every data center in Europe is not something you improvise</strong>. An architecture of specialised agents processes tens of thousands of sources to grade each data center rigorously — under human control.",
    steps: [
      { icon: "collect", title: "Collect", body: "The agents locate the useful public sources: regulatory files, institutional data, operator documents, maps, local decisions and press articles." },
      { icon: "structure", title: "Structure", body: "They turn these heterogeneous sources into comparable data: power, water, land, grid, consultation, transparency, project status." },
      { icon: "verify", title: "Verify", body: "They cross-check information, flag contradictions, identify missing data and keep the source of every fact." },
      { icon: "compute", title: "Compute", body: "They apply the same method to every project, recompute the grades and check that thresholds, rules and guardrails are respected." },
      { icon: "watch", title: "Monitor", body: "They detect changes: a new authorisation, an appeal, a project modification, a published figure, an evolution of the grid or the local context." },
      { icon: "publish", title: "Prepare publication", body: "They produce a first factual synthesis and flag fragile wording. Final validation, arbitration and publication remain my responsibility." },
    ],
    humanTitle: "Human responsibility",
    humanBody: "I define the strategy, the methods and their weightings, and the publication rules. I arbitrate complex cases, settle disagreements, orchestrate the specialised AI agents and stand behind every published grade. Agents propose, the human decides.",
    closing: "<strong>AI makes it possible to work at the scale of the corpus. The method, the arbitration and the responsibility remain human.</strong>",
    closingCta: "Understand our method",
  },
  teamCta: "Want in? Contribute on GitHub ↗",
  teamCtaUrl: "https://github.com/bardolfranck/scoremydatacenter",
  aboutHeadline: "An independent observatory.",
  // Le POURQUOI (Franck, 2026-11-27), sous le titre de la section.
  aboutWhy: "We measure the impact of every data center, site by site, so that everyone knows the real risks before deciding.",
  founderLine: "ScoreMyDataCenter is the work of <strong>Franck Bardol</strong>. At the intersection of AI infrastructure, ethics and public decision-making.",
  founderHeading: "The founder",
  aboutPledges: [
    { icon: "verify", text: "<strong>Independent</strong>: no operator funding, no conflict of interest." },
    { icon: "publish", text: "<strong>Public</strong>: method, sources and grades accessible to all." },
    { icon: "human", text: "<strong>Open</strong>: corrections and responses possible for every scored project." },
  ],
  founderFacts: [
    { icon: "gradcap", text: "Associate professor (University of Geneva, among others) · independent AI expert advising the <strong>European Commission</strong>" },
    { icon: "users", text: "Recognized among <a href=\"https://www.usinenouvelle.com/article/portraits-les-mediateurs-de-l-ia.N650229\" target=\"_blank\" rel=\"noopener\">France's top 100 AI experts</a> · contributor to the <strong>Villani report</strong> on France's national AI strategy" },
    { icon: "chartup", text: "First career in investment banking as head of quantitative research: <strong>building rigorous, defensible scores is his original trade</strong>" },
    { icon: "book", text: "Author of <a href=\"https://www.lgdj.fr/concevoir-une-ia-responsable-9782297287678.html\" target=\"_blank\" rel=\"noopener\">“Concevoir une IA responsable — Pourquoi ce n'est jamais ‘juste un outil’ ? Manuel d'éthique de terrain”</a> (LGDJ), <a href=\"https://www.amazon.fr/High-performance-Algorithmic-Trading-Machine-Learning/dp/9365893895\" target=\"_blank\" rel=\"noopener\">“High-Performance Algorithmic Trading using AI”</a> and <a href=\"https://www.amazon.fr/Baby-Sitters-lIA-syndrome-Reprenez-attention-ebook/dp/B0GX34RW3P\" target=\"_blank\" rel=\"noopener\">“Les Baby-Sitters de l'IA”</a>" },
    { icon: "bank", text: "Founder of <a href=\"https://www.meetup.com/paris-machine-learning-applications-group/\" target=\"_blank\" rel=\"noopener\">Paris Machine Learning</a> (8,500 AI experts) · 50,000+ professionals trained on LinkedIn Learning" },
  ],
  founderProfile: { url: "https://bardol.org", label: "Full profile" },
  expertiseKicker: "Expertise in service of the public debate",
  expertise: [
    { icon: "users", title: "10+ years", body: "in AI, data and quantitative modelling" },
    { icon: "bank", title: "Companies & institutions", body: "AI projects for Banque de France, Thales, Airbus, General Electric, Bouygues Colas, SNCF, Saint-Gobain, STMicroelectronics, the ITER/CEA nuclear-fusion project, Vinci, GlaxoSmithKline, the French space agency CNES, SMEs…" },
    { icon: "book", title: "Teaching & transmission", body: "courses, conferences, keynotes, LinkedIn Learning MOOCs (50,000+ professionals trained in AI)" },
    { icon: "certificate", title: "Ethics & responsibility", body: "MSc in AI and machine learning (Université Paris 6 – CNAM), Management (University of Geneva), statistical modelling (Université Paris Nanterre) and a Certificate in Philosophical Ethics (University of Geneva)" },
  ],
  strengthsTitle: "What makes ScoreMyDataCenter strong",
  strengths: [
    "An exhaustive corpus, continuously updated",
    "A single method, public and versioned",
    "Grades that are explained, sourced and contestable",
    "An observatory built to last",
  ],
};

// ── NÉERLANDAIS — rédigé par agent-rapports (NL temps 3) ; le câblage (spread dans
// l'accueil NL + page over-ons) est au harnais. Même forme que FR/EN, 13 clés.
export const NL_ABOUT = {
  methodePath: "/nl/methodologie/",
  aboutTitle: "Over ons",
  aboutPhotoAlt: "Franck Bardol, oprichter van ScoreMyDataCenter",
  aboutPhotoCaption: "Franck Bardol, oprichter van ScoreMyDataCenter",
  aboutLinkedinUrl: "https://www.linkedin.com/in/franckbardol/",
  ia: {
    heading: "AI in dienst van de methode, niet in de plaats van de mens.",
    sub: "Omdat <strong class=\"hero-red\">een Nutri-Score berekenen voor alle datacenters van Europa zich niet laat improviseren</strong>. Een architectuur van gespecialiseerde agenten verwerkt tienduizenden bronnen om elk datacenter rigoureus te beoordelen — onder menselijke controle.",
    steps: [
      { icon: "collect", title: "Verzamelen", body: "De agenten sporen de nuttige publieke bronnen op: reglementaire dossiers, institutionele data, documenten van exploitanten, kaarten, lokale besluiten en persartikelen." },
      { icon: "structure", title: "Structureren", body: "Ze zetten die heterogene bronnen om in vergelijkbare gegevens: vermogen, water, grond, net, overleg, transparantie, projectstatus." },
      { icon: "verify", title: "Verifiëren", body: "Ze kruisen de informatie, signaleren tegenstrijdigheden, benoemen ontbrekende gegevens en bewaren de bron van elk feit." },
      { icon: "compute", title: "Berekenen", body: "Ze passen op elk project dezelfde methode toe, herberekenen de cijfers en controleren of drempels, regels en waarborgen worden nageleefd." },
      { icon: "watch", title: "Bewaken", body: "Ze detecteren veranderingen: een nieuwe vergunning, een beroep, een projectwijziging, een gepubliceerd getal, een evolutie van het net of van de lokale context." },
      { icon: "publish", title: "De publicatie voorbereiden", body: "Ze maken een eerste feitelijke synthese en markeren fragiele formuleringen. De eindvalidatie, de arbitrages en de publicatie blijven mijn verantwoordelijkheid." },
    ],
    humanTitle: "Menselijke verantwoordelijkheid",
    humanBody: "Ik bepaal de strategie, de methodes en hun wegingen, en de publicatieregels. Ik arbitreer complexe gevallen, beslecht meningsverschillen, orkestreer de gespecialiseerde AI-agenten en sta achter elk gepubliceerd cijfer. Agenten stellen voor, de mens beslist.",
    closing: "<strong>AI maakt het mogelijk om op de schaal van het corpus te werken. De methode, de arbitrages en de verantwoordelijkheid blijven menselijk.</strong>",
    closingCta: "Begrijp onze methode",
  },
  teamCta: "Zin om mee te doen? Draag bij op GitHub ↗",
  teamCtaUrl: "https://github.com/bardolfranck/scoremydatacenter",
  aboutHeadline: "Een onafhankelijk observatorium.",
  // Le POURQUOI (Franck, 2026-11-27), sous le titre de la section.
  aboutWhy: "Wij meten de impact van elk datacenter, site per site, zodat iedereen de werkelijke risico's kent voordat er wordt beslist.",
  founderLine: "ScoreMyDataCenter is het werk van <strong>Franck Bardol</strong>. Op het snijpunt van AI-infrastructuur, ethiek en publieke besluitvorming.",
  founderHeading: "De oprichter",
  aboutPledges: [
    { icon: "verify", text: "<strong>Onafhankelijk</strong>: geen financiering door exploitanten, geen belangenconflict." },
    { icon: "publish", text: "<strong>Publiek</strong>: methode, bronnen en cijfers voor iedereen toegankelijk." },
    { icon: "human", text: "<strong>Open</strong>: correcties en weerwoord mogelijk voor elk beoordeeld project." },
  ],
  founderFacts: [
    { icon: "gradcap", text: "Geassocieerd hoogleraar (Universiteit van Genève, onder meer) · onafhankelijk AI-expert voor de <strong>Europese Commissie</strong>" },
    { icon: "users", text: "Erkend als een van <a href=\"https://www.usinenouvelle.com/article/portraits-les-mediateurs-de-l-ia.N650229\" target=\"_blank\" rel=\"noopener\">de 100 Franse AI-experts</a> · medewerker aan het <strong>rapport-Villani</strong> over de Franse AI-strategie" },
    { icon: "chartup", text: "Eerste loopbaan in de zakenbank als hoofd kwantitatief onderzoek: <strong>rigoureuze, verdedigbare scoringsmodellen bouwen is zijn oorspronkelijke vak</strong>" },
    { icon: "book", text: "Auteur van <a href=\"https://www.lgdj.fr/concevoir-une-ia-responsable-9782297287678.html\" target=\"_blank\" rel=\"noopener\">‘Concevoir une IA responsable — Pourquoi ce n'est jamais “juste un outil” ? Manuel d'éthique de terrain’</a> (LGDJ), <a href=\"https://www.amazon.fr/High-performance-Algorithmic-Trading-Machine-Learning/dp/9365893895\" target=\"_blank\" rel=\"noopener\">‘High-Performance Algorithmic Trading using AI’</a> en <a href=\"https://www.amazon.fr/Baby-Sitters-lIA-syndrome-Reprenez-attention-ebook/dp/B0GX34RW3P\" target=\"_blank\" rel=\"noopener\">‘Les Baby-Sitters de l'IA’</a>" },
    { icon: "bank", text: "Oprichter van <a href=\"https://www.meetup.com/paris-machine-learning-applications-group/\" target=\"_blank\" rel=\"noopener\">Paris Machine Learning</a> (8.500 AI-experts) · ruim 50.000 professionals opgeleid via LinkedIn Learning" },
  ],
  founderProfile: { url: "https://bardol.org", label: "Volledig profiel" },
  expertiseKicker: "Expertise in dienst van het publieke debat",
  expertise: [
    { icon: "users", title: "10+ jaar", body: "in AI, data en kwantitatieve modellering" },
    { icon: "bank", title: "Bedrijven & instellingen", body: "AI-projecten voor de Banque de France, Thales, Airbus, General Electric, Bouygues Colas, SNCF, Saint-Gobain, STMicroelectronics, het kernfusieproject ITER/CEA, Vinci, GlaxoSmithKline, het Franse ruimteagentschap CNES, het mkb…" },
    { icon: "book", title: "Opleiding & overdracht", body: "colleges, conferenties, keynotes, LinkedIn Learning-MOOC's (50.000+ professionals opgeleid in AI)" },
    { icon: "certificate", title: "Ethiek & verantwoordelijkheid", body: "Master AI en machine learning (Université Paris 6 – CNAM), Management (Universiteit van Genève), statistische modellering (Université Paris Nanterre) en een certificaat Filosofische Ethiek (Universiteit van Genève)" },
  ],
  strengthsTitle: "Wat ScoreMyDataCenter sterk maakt",
  strengths: [
    "Een uitputtend corpus, doorlopend bijgewerkt",
    "Eén methode, publiek en geversioneerd",
    "Cijfers die worden uitgelegd, gedocumenteerd en betwistbaar zijn",
    "Een observatorium gebouwd om te blijven",
  ],
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par l'agent natif (livraison
// `_held-de-site-2026-12-01`, clés de l'accueil) ; même forme que FR/EN/NL. Aucune page ne
// le sert. 🔴 En attendant les routes /de/, `methodePath` mène à la méthode ANGLAISE
// (`cheminDePage("de", …)` retombe sur `EDITION_DE_REPLI`).
export const DE_ABOUT = {
  methodePath: `${cheminDePage("de", "methodologie")}`,
  aboutTitle: "Wer wir sind",
  aboutPhotoAlt: "Franck Bardol, Gründer von ScoreMyDataCenter",
  aboutPhotoCaption: "Franck Bardol, Gründer von ScoreMyDataCenter",
  aboutLinkedinUrl: "https://www.linkedin.com/in/franckbardol/",
  ia: {
    heading: "KI im Dienst der Methode, nicht anstelle des Menschen.",
    sub: "Denn <strong class=\"hero-red\">einen Nutri-Score für alle Rechenzentren Europas zu berechnen, lässt sich nicht improvisieren</strong>. Eine Architektur spezialisierter Agenten verarbeitet Zehntausende von Quellen, um jedes Rechenzentrum sorgfältig zu bewerten – unter menschlicher Kontrolle.",
    steps: [
      { icon: "collect", title: "Sammeln", body: "Die Agenten spüren nützliche öffentliche Quellen auf: Genehmigungsunterlagen, institutionelle Daten, Dokumente der Betreiber, Karten, kommunale Entscheidungen und Presseartikel." },
      { icon: "structure", title: "Strukturieren", body: "Sie überführen diese heterogenen Quellen in vergleichbare Daten: Leistung, Wasser, Fläche, Netz, Öffentlichkeitsbeteiligung, Transparenz, Projektstatus." },
      { icon: "verify", title: "Prüfen", body: "Sie gleichen Informationen ab, melden Widersprüche, erkennen fehlende Daten und bewahren die Quelle jeder Tatsache." },
      { icon: "compute", title: "Berechnen", body: "Sie wenden auf jedes Projekt dieselbe Methode an, berechnen die Bewertungen neu und prüfen, ob Schwellen, Regeln und Sicherungen eingehalten werden." },
      { icon: "watch", title: "Beobachten", body: "Sie erkennen Veränderungen: neue Genehmigung, Rechtsbehelf, Projektänderung, Veröffentlichung einer Zahl, Entwicklung des Netzes oder des lokalen Kontexts." },
      { icon: "publish", title: "Veröffentlichung vorbereiten", body: "Sie erstellen eine erste sachliche Zusammenfassung und melden heikle Formulierungen. Die endgültige Freigabe, die Abwägungen und die Veröffentlichung liegen in meiner Verantwortung." },
    ],
    humanTitle: "Menschliche Verantwortung",
    humanBody: "Ich lege die Strategie, die Methoden und ihre Gewichtungen sowie die Veröffentlichungsregeln fest. Ich entscheide komplexe Fälle, kläre Meinungsverschiedenheiten, steuere die spezialisierten KI-Agenten und stehe für jede veröffentlichte Bewertung ein. Die Agenten schlagen vor, der Mensch entscheidet.",
    closing: "<strong>KI ermöglicht die Arbeit im Maßstab des gesamten Korpus. Methode, Abwägungen und Verantwortung bleiben menschlich.</strong>",
    closingCta: "Unsere Methode verstehen",
  },
  teamCta: "Lust mitzumachen? Beitragen auf GitHub ↗",
  teamCtaUrl: "https://github.com/bardolfranck/scoremydatacenter",
  aboutHeadline: "Eine unabhängige Beobachtungsstelle.",
  aboutWhy: "Wir messen die Auswirkungen jedes Rechenzentrums, Standort für Standort, damit alle die tatsächlichen Risiken kennen, bevor sie entscheiden.",
  founderLine: "ScoreMyDataCenter ist das Werk von <strong>Franck Bardol</strong>. An der Schnittstelle von KI-Infrastruktur, Ethik und öffentlicher Entscheidung.",
  founderHeading: "Der Gründer",
  aboutPledges: [
    { icon: "verify", text: "<strong>Unabhängig</strong>: keine Finanzierung durch Betreiber, keine Interessenkonflikte." },
    { icon: "publish", text: "<strong>Öffentlich</strong>: Methode, Quellen und Bewertungen für alle zugänglich." },
    { icon: "human", text: "<strong>Offen</strong>: Korrekturen und Stellungnahmen für jedes bewertete Projekt möglich." },
  ],
  founderFacts: [
    { icon: "gradcap", text: "Assoziierter Professor (u. a. Universität Genf) · unabhängiger KI-Experte für die <strong>Europäische Kommission</strong>" },
    { icon: "users", text: "Ausgezeichnet als einer der <a href=\"https://www.usinenouvelle.com/article/portraits-les-mediateurs-de-l-ia.N650229\" target=\"_blank\" rel=\"noopener\">100 französischen KI-Experten</a> · Mitwirkung am <strong>Villani-Bericht</strong> zur KI-Strategie Frankreichs" },
    { icon: "chartup", text: "Erste Laufbahn im Investmentbanking, Leiter der quantitativen Forschung: <strong>belastbare und nachprüfbare Bewertungsmodelle zu bauen, ist sein ursprünglicher Beruf</strong>" },
    { icon: "book", text: "Autor von <a href=\"https://www.lgdj.fr/concevoir-une-ia-responsable-9782297287678.html\" target=\"_blank\" rel=\"noopener\">„Concevoir une IA responsable — Pourquoi ce n'est jamais ‚juste un outil‘ ? Manuel d'éthique de terrain“</a> (LGDJ), <a href=\"https://www.amazon.fr/High-performance-Algorithmic-Trading-Machine-Learning/dp/9365893895\" target=\"_blank\" rel=\"noopener\">„High-Performance Algorithmic Trading using AI“</a> und <a href=\"https://www.amazon.fr/Baby-Sitters-lIA-syndrome-Reprenez-attention-ebook/dp/B0GX34RW3P\" target=\"_blank\" rel=\"noopener\">„Les Baby-Sitters de l'IA“</a>" },
    { icon: "bank", text: "Gründer von <a href=\"https://www.meetup.com/paris-machine-learning-applications-group/\" target=\"_blank\" rel=\"noopener\">Paris Machine Learning</a> (8.500 KI-Fachleute) · mehr als 50.000 auf LinkedIn Learning geschulte Fachkräfte" },
  ],
  founderProfile: { url: "https://bardol.org", label: "Vollständiges Profil" },
  expertiseKicker: "Fachwissen im Dienst der öffentlichen Debatte",
  expertise: [
    { icon: "users", title: "10+ Jahre", body: "in KI, Daten und quantitativer Modellierung" },
    { icon: "bank", title: "Unternehmen & Institutionen", body: "KI-Projekte für die Banque de France, Thales, Airbus, General Electric, Bouygues Colas, SNCF, Saint-Gobain, STMicroelectronics, das Kernfusionsprojekt ITER/CEA, Vinci, GlaxoSmithKline, das Centre National d'Études Spatiales, kleine und mittlere Unternehmen …" },
    { icon: "book", title: "Lehre & Wissensvermittlung", body: "Kurse, Vorträge, Keynotes, MOOCs auf LinkedIn Learning (50 000+ in KI geschulte Fachkräfte)" },
    { icon: "certificate", title: "Ethik & Verantwortung", body: "Master KI und Machine Learning (Université Paris 6 – CNAM), Management (Universität Genf), Statistische Modellierung (Université Paris Nanterre) und Zertifikat in Philosophischer Ethik (Universität Genf)" },
  ],
  strengthsTitle: "Was ScoreMyDataCenter auszeichnet",
  strengths: [
    "Ein umfassender, laufend aktualisierter Korpus",
    "Eine einheitliche, öffentliche und versionierte Methode",
    "Erklärte, belegte und anfechtbare Bewertungen",
    "Eine auf Dauer angelegte Beobachtungsstelle",
  ],
};

// « Qui sommes-nous » en ESPAGNOL — EN PRÉPARATION (2027-01-01), agent natif (livraison
// `echange-es`, accueil). Structure de DE_ABOUT ; `methodePath` passe par `cheminDePage("es", …)`
// et mène à la page anglaise tant que les routes /es/ n'existent pas.
export const ES_ABOUT = {
  methodePath: `${cheminDePage("es", "methodologie")}`,
  aboutTitle: "Quiénes somos",
  aboutPhotoAlt: "Franck Bardol, fundador de ScoreMyDataCenter",
  aboutPhotoCaption: "Franck Bardol, fundador de ScoreMyDataCenter",
  aboutLinkedinUrl: "https://www.linkedin.com/in/franckbardol/",
  ia: {
    heading: "La IA al servicio del método, no en lugar del humano.",
    sub: "Porque <strong class=\"hero-red\">calcular un nutri-score para todos los centros de datos de Europa no se improvisa</strong>. Una arquitectura de agentes especializados para tratar decenas de miles de fuentes y calificar cada centro de datos con rigor — bajo control humano.",
    steps: [
      { icon: "collect", title: "Recoger", body: "Los agentes localizan las fuentes públicas útiles: expedientes reglamentarios, datos institucionales, documentos de operadores, mapas, decisiones locales y artículos de prensa." },
      { icon: "structure", title: "Estructurar", body: "Transforman esas fuentes heterogéneas en datos comparables: potencia, agua, suelo, red, participación pública, transparencia, estado del proyecto." },
      { icon: "verify", title: "Verificar", body: "Cruzan la información, señalan las contradicciones, identifican los datos que faltan y conservan la fuente de cada hecho." },
      { icon: "compute", title: "Calcular", body: "Aplican el mismo método a cada proyecto, recalculan las calificaciones y comprueban que los umbrales, las reglas y las salvaguardas se respetan." },
      { icon: "watch", title: "Vigilar", body: "Detectan los cambios: nueva autorización, recurso, modificación del proyecto, publicación de una cifra, evolución de la red o del contexto local." },
      { icon: "publish", title: "Preparar la publicación", body: "Producen una primera síntesis factual y señalan las formulaciones frágiles. La validación final, los arbitrajes y la publicación quedan bajo mi responsabilidad." },
    ],
    humanTitle: "Responsabilidad humana",
    humanBody: "Yo defino la estrategia, los métodos y sus ponderaciones, y las reglas de publicación. Arbitro los casos complejos, zanjo los desacuerdos, orquesto los agentes de IA especializados y asumo cada calificación publicada. Los agentes proponen, el humano decide.",
    closing: "<strong>La IA permite trabajar a la escala del corpus. El método, los arbitrajes y la responsabilidad siguen siendo humanos.</strong>",
    closingCta: "Entender nuestro método",
  },
  teamCta: "¿Quiere formar parte? Contribuya en GitHub ↗",
  teamCtaUrl: "https://github.com/bardolfranck/scoremydatacenter",
  aboutHeadline: "Un observatorio independiente.",
  aboutWhy: "Medimos el impacto de cada centro de datos, emplazamiento a emplazamiento, para que cada cual conozca los riesgos reales antes de decidir.",
  founderLine: "ScoreMyDataCenter es la obra de <strong>Franck Bardol</strong>. En la intersección de la infraestructura de IA, la ética y la decisión pública.",
  founderHeading: "El fundador",
  aboutPledges: [
    { icon: "verify", text: "<strong>Independiente</strong>: ninguna financiación de operadores, ningún conflicto de intereses." },
    { icon: "publish", text: "<strong>Público</strong>: método, fuentes y calificaciones accesibles para todos." },
    { icon: "human", text: "<strong>Abierto</strong>: correcciones y respuestas posibles para cada proyecto calificado." },
  ],
  founderFacts: [
    { icon: "gradcap", text: "Profesor asociado (Universidad de Ginebra, entre otras) · experto independiente en IA ante la <strong>Comisión Europea</strong>" },
    { icon: "users", text: "Distinguido entre los <a href=\"https://www.usinenouvelle.com/article/portraits-les-mediateurs-de-l-ia.N650229\" target=\"_blank\" rel=\"noopener\">100 expertos franceses de la IA</a> · participación en la redacción del <strong>informe Villani</strong> sobre la estrategia de IA de Francia" },
    { icon: "chartup", text: "Primera carrera en banca de inversión, responsable de la investigación cuantitativa: <strong>construir calificaciones rigurosas y defendibles es su oficio de origen</strong>" },
    { icon: "book", text: "Autor de <a href=\"https://www.lgdj.fr/concevoir-une-ia-responsable-9782297287678.html\" target=\"_blank\" rel=\"noopener\">«Concevoir une IA responsable — Pourquoi ce n'est jamais “juste un outil” ? Manuel d'éthique de terrain»</a> (LGDJ), <a href=\"https://www.amazon.fr/High-performance-Algorithmic-Trading-Machine-Learning/dp/9365893895\" target=\"_blank\" rel=\"noopener\">«High-Performance Algorithmic Trading using AI»</a> y <a href=\"https://www.amazon.fr/Baby-Sitters-lIA-syndrome-Reprenez-attention-ebook/dp/B0GX34RW3P\" target=\"_blank\" rel=\"noopener\">«Les Baby-Sitters de l'IA»</a>" },
    { icon: "bank", text: "Fundador del <a href=\"https://www.meetup.com/paris-machine-learning-applications-group/\" target=\"_blank\" rel=\"noopener\">Paris Machine Learning</a> (8.500 expertos en IA) · más de 50.000 profesionales formados en LinkedIn Learning" },
  ],
  founderProfile: { url: "https://bardol.org", label: "Perfil completo" },
  expertiseKicker: "Una pericia al servicio del debate público",
  expertise: [
    { icon: "users", title: "10+ años", body: "en IA, datos y modelización cuantitativa" },
    { icon: "bank", title: "Empresas e instituciones", body: "Proyectos de IA para el Banque de France, Thales, Airbus, General Electric, Bouygues Colas, SNCF, Saint-Gobain, STMicroelectronics, el proyecto de fusión nuclear ITER/CEA, Vinci, GlaxoSmithKline, el Centre National d'Études Spatiales, pymes…" },
    { icon: "book", title: "Formación y transmisión", body: "cursos, conferencias, keynotes, MOOC en LinkedIn Learning (50.000+ profesionales formados en IA)" },
    { icon: "certificate", title: "Ética y responsabilidad", body: "Máster en IA y machine learning (Université Paris 6 – CNAM), Management (Universidad de Ginebra), Modelización estadística (Université Paris Nanterre) y Certificado en Ética Filosófica (Universidad de Ginebra)" },
  ],
  strengthsTitle: "Lo que hace la fuerza de ScoreMyDataCenter",
  strengths: [
    "Un corpus exhaustivo y actualizado en continuo",
    "Un método único, público y versionado",
    "Calificaciones explicadas, con fuentes y contestables",
    "Un observatorio construido para durar",
  ],
};
