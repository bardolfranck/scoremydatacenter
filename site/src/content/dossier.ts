// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Le bloc « ce que déclare le dossier environnemental », servi sur la fiche — un bloc par
// langue (i18n §13).
//
// 🔴 Cette copie vivait dans un TERNAIRE du composant (`lang === "fr" ? {…} : {…}`) : deux
// langues en dur dans l'expression, donc une troisième à insérer dans une expression plutôt
// qu'à déclarer dans une table. C'est la forme qui a laissé l'anglais décrocher deux fois.
//
// ⚠️ L'ATTRIBUTION EST LE BOUCLIER, et elle est dans ces mots : les rubriques DÉCRIVENT
// (« Groupes électrogènes et fioul »), elles ne qualifient pas (« nuisances » serait notre
// verdict). Traduire ce bloc, c'est garder cette règle : l'autorité écrit, nous rapportons.
//
// 🔴 Le type ne garde RIEN au build (`astro build` sans `astro check`) : une clé absente
// rend `undefined` en silence. Le garde qui mord est `engine/tests/test_i18n_parity.py`.

import type { Langue, LangueDeclaree } from "./langues";

const FR = {
  kicker: "Ce que déclare le dossier environnemental",
  lire: "lire l'avis (PDF)", pages: "p.", petitionnaire: "pétitionnaire",
  // Les rubriques DÉCRIVENT, elles ne qualifient pas. « Groupes électrogènes et fioul »
  // plutôt que « nuisances » : nommer une nuisance serait notre verdict, et c'est exactement
  // ce que ce bloc s'interdit. Le lecteur conclut, l'autorité écrit, nous rapportons.
  secours: "Groupes électrogènes et fioul", bruit: "Bruit relevé", voisinage: "Voisinage",
  energie: "Énergie et chaleur", eau: "Eau et refroidissement", emissions: "Émissions",
  emploi: "Emploi", emprise: "Emprise et bâti", icpe: "Classement ICPE",
  reserves: "Réserves de l'autorité", autresNiv: "Autres niveaux cités dans l'avis",
  periode: "", jour: "Jour", nuit: "Nuit", mesure: "Mesure", autres: "Les autres dans l'avis",
  caveatGroupes: "puissance de secours — ce n'est pas la puissance consommée par le site",
  bruitNote: "État relevé dans l'étude d'impact, avant exploitation.",
  pasUneNote: "Ces chiffres ne sont pas une note.",
  pasUneNoteSuite: " Ils proviennent du dossier déposé par le pétitionnaire et de l'avis de l'autorité environnementale ; nous les rapportons avec leur phrase et leur page, nous ne les évaluons pas.",
  bloc: "Ce bloc n'existe que pour les projets soumis à évaluation environnementale — une minorité des sites.",
  absence: "Son absence ne signifie pas l'absence d'impact",
  absenceSuite: " : elle indique qu'aucun document public exploitable n'a été identifié dans notre corpus à ce jour.",
  niveauxLabel: "Niveaux relevés", emergenceLabel: "Émergence",
  avisPluriel: "avis d'autorité environnementale rendus sur ce site",
  sansDate: "date non confirmée",
  explication: "Explication",
  differe: "diffère d'un dossier à l'autre",
  differeNote: "Ce site a fait l'objet de plusieurs dossiers. Les valeurs qui ne sont pas les mêmes de l'un à l'autre sont signalées, et affichées côte à côte avec leur date. Un écart peut venir d'un projet redimensionné, d'une tranche différente, ou d'une donnée corrigée : l'avis ne dit pas laquelle, et nous ne le devinons pas.",
  icpeTip: "Installation classée pour la protection de l'environnement : le régime qui encadre, autorise et contrôle une activité pouvant présenter un risque ou une gêne. Chaque numéro désigne l'activité visée dans la nomenclature nationale. Être classé ne veut pas dire être dangereux : cela veut dire être encadré, et donc contrôlé.",
  // Le mot est dans la table comme les autres : il était en ternaire au point d'affichage,
  // là où on le lit — l'endroit où une langue nouvelle ne le trouve jamais.
  valeursMultiples: "{n} valeurs",
  // 🔴 LE FORMAT EST UNE PROPRIÉTÉ DE LA LANGUE, pas une branche de code. Les deux sources
  // ne datent pas pareil (le registre régional donne « 30/03/2022 », l'index national
  // « 2022-04-01 ») : la date est donc toujours recomposée dans le motif de la langue.
  // Un néerlandais écrira `{j}-{m}-{a}` sans toucher au composant.
  datePattern: "{j}/{m}/{a}",
  locale: "fr-FR",
};

const EN: typeof FR = {
  kicker: "What the environmental case file states",
  lire: "read the opinion (PDF)", pages: "p.", petitionnaire: "applicant",
  secours: "Generators and fuel", bruit: "Measured noise", voisinage: "Neighbourhood",
  energie: "Energy and heat", eau: "Water and cooling", emissions: "Emissions",
  emploi: "Employment", emprise: "Footprint and buildings", icpe: "ICPE classification",
  reserves: "Authority's reservations", autresNiv: "Other levels cited in the opinion",
  periode: "", jour: "Day", nuit: "Night", mesure: "Measure", autres: "The others in the opinion",
  caveatGroupes: "backup power — this is not the power the site draws",
  bruitNote: "State recorded in the impact assessment, before operation.",
  pasUneNote: "These figures are not a grade.",
  pasUneNoteSuite: " They come from the file submitted by the applicant and from the environmental authority's opinion; we report them with their sentence and page, we do not assess them.",
  bloc: "This block exists only for projects subject to environmental assessment — a minority of sites.",
  absence: "Its absence does not mean an absence of impact",
  absenceSuite: ": it means no usable public document has been identified in our corpus to date.",
  niveauxLabel: "Recorded levels", emergenceLabel: "Emergence",
  avisPluriel: "environmental authority opinions issued on this site",
  sansDate: "date not confirmed",
  explication: "Explanation",
  differe: "differs between filings",
  differeNote: "This site has been the subject of several filings. Values that are not the same from one to the next are flagged, and shown side by side with their date. A gap may come from a resized project, a different phase, or a corrected figure: the opinion does not say which, and we do not guess.",
  icpeTip: "ICPE — the French regime that authorises, frames and inspects an activity liable to create a risk or a nuisance. Each number designates the activity concerned in the national nomenclature. Being classified does not mean being dangerous: it means being regulated, and therefore inspected.",
  valeursMultiples: "{n} values",
  datePattern: "{a}-{m}-{j}",
  locale: "en-GB",
};


// ── NÉERLANDAIS — EN PRÉPARATION, PAS ENCORE SERVI (voir `content/langues.ts`).
// ⚠️ Les valeurs ci-dessous sont encore LE TEXTE FRANÇAIS, copié tel quel. Elles sont là
// pour qu'un traducteur natif ait la source sous les yeux, à sa place dans la structure.
// Elles NE DOIVENT PAS partir en ligne : `nl` n'est pas dans `LANGUES_VIVANTES`, et
// `test_une_langue_ne_devient_vivante_que_traduite` refuse de l'y faire entrer tant que
// ses valeurs sont celles du français.
const NL: typeof FR = {
  kicker: "Wat het milieudossier opgeeft",
  lire: "lees het advies (PDF)", pages: "p.", petitionnaire: "aanvrager",
  // De rubrieken BESCHRIJVEN, ze kwalificeren niet (zelfde règle que le FR) :
  // « Noodaggregaten en stookolie » plutôt que « hinder » — le lecteur conclut.
  secours: "Noodaggregaten en stookolie", bruit: "Gemeten geluid", voisinage: "Omgeving",
  energie: "Energie en warmte", eau: "Water en koeling", emissions: "Emissies",
  emploi: "Werkgelegenheid", emprise: "Terrein en bebouwing", icpe: "ICPE-classificatie",
  reserves: "Voorbehouden van de autoriteit", autresNiv: "Andere niveaus genoemd in het advies",
  periode: "", jour: "Dag", nuit: "Nacht", mesure: "Meting", autres: "De andere in het advies",
  caveatGroupes: "noodvermogen — niet het vermogen dat de site verbruikt",
  bruitNote: "Toestand opgenomen in het milieueffectrapport (MER), vóór exploitatie.",
  pasUneNote: "Deze getallen zijn geen cijfer.",
  pasUneNoteSuite: " Ze komen uit het dossier van de aanvrager en uit het advies van de milieuautoriteit; we rapporteren ze met hun zin en hun pagina, we beoordelen ze niet.",
  bloc: "Dit blok bestaat alleen voor projecten met een milieubeoordeling — een minderheid van de sites.",
  absence: "Zijn afwezigheid betekent niet dat er geen impact is",
  absenceSuite: ": ze betekent dat we tot op heden geen bruikbaar publiek document in ons corpus hebben gevonden.",
  niveauxLabel: "Gemeten niveaus", emergenceLabel: "Geluidstoename (émergence)",
  avisPluriel: "adviezen van de milieuautoriteit over deze site",
  sansDate: "datum niet bevestigd",
  explication: "Toelichting",
  differe: "verschilt van dossier tot dossier",
  differeNote: "Deze site kent meerdere dossiers. Waarden die niet in elk dossier gelijk zijn, worden gesignaleerd en naast elkaar getoond met hun datum. Een verschil kan komen van een geherdimensioneerd project, een andere fase of een gecorrigeerd gegeven: het advies zegt niet welke, en wij raden niet.",
  icpeTip: "Installation classée pour la protection de l'environnement: het Franse regime dat een activiteit met mogelijk risico of hinder omkadert, vergunt en controleert. Elk nummer verwijst naar de activiteit in de nationale nomenclatuur. Geklasseerd zijn betekent niet gevaarlijk zijn: het betekent omkaderd — en dus gecontroleerd — zijn.",
  valeursMultiples: "{n} waarden",
  // Format = propriété de la LANGUE : date néerlandaise 30-03-2022.
  datePattern: "{j}-{m}-{a}",
  locale: "nl-NL",
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par un agent natif (livraison
// `_held-de-site*-2026-12-01`), câblé ici dans la structure du néerlandais. AUCUNE page ne
// le sert : `de` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la décision de
// Franck.
const DE: typeof FR = {
  kicker: "Was die Umweltunterlagen angeben",
  lire: "Stellungnahme lesen (PDF)", pages: "S.", petitionnaire: "Antragsteller",
  secours: "Notstromaggregate und Kraftstoff", bruit: "Erfasster Lärm", voisinage: "Nachbarschaft",
  energie: "Energie und Wärme", eau: "Wasser und Kühlung", emissions: "Emissionen",
  emploi: "Arbeitsplätze", emprise: "Flächeninanspruchnahme und Bebauung", icpe: "ICPE-Einstufung",
  reserves: "Vorbehalte der Behörde", autresNiv: "Weitere in der Stellungnahme genannte Pegel",
  periode: "", jour: "Tag", nuit: "Nacht", mesure: "Messung", autres: "Weitere in der Stellungnahme",
  caveatGroupes: "Notstromleistung – nicht die vom Standort verbrauchte Leistung",
  bruitNote: "Im UVP-Bericht erfasster Zustand, vor Inbetriebnahme.",
  pasUneNote: "Diese Zahlen sind keine Bewertung.",
  pasUneNoteSuite: " Sie stammen aus den vom Antragsteller eingereichten Unterlagen und aus der Stellungnahme der Umweltbehörde (autorité environnementale); wir geben sie mit ihrem Wortlaut und ihrer Seitenangabe wieder, wir bewerten sie nicht.",
  bloc: "Dieser Block existiert nur für Projekte, die einer Umweltprüfung unterliegen – eine Minderheit der Standorte.",
  absence: "Sein Fehlen bedeutet nicht, dass es keine Auswirkungen gibt",
  absenceSuite: ": Es zeigt an, dass in unserem Korpus bisher kein verwertbares öffentliches Dokument ermittelt wurde.",
  niveauxLabel: "Erfasste Pegel", emergenceLabel: "Pegelerhöhung (Emergenz)",
  avisPluriel: "Stellungnahmen der Umweltbehörde zu diesem Standort",
  sansDate: "Datum nicht bestätigt",
  explication: "Erläuterung",
  differe: "unterscheidet sich zwischen den Unterlagen",
  differeNote: "Zu diesem Standort gibt es mehrere Antragsunterlagen. Werte, die sich zwischen ihnen unterscheiden, werden gekennzeichnet und mit ihrem Datum nebeneinander angezeigt. Eine Abweichung kann von einem neu dimensionierten Projekt, einem anderen Bauabschnitt oder einem korrigierten Wert herrühren: Die Stellungnahme sagt nicht, welche Ursache zutrifft, und wir raten nicht.",
  icpeTip: "Installation classée pour la protection de l'environnement (ICPE): die französische Regelung, die eine Tätigkeit mit möglichem Risiko oder möglicher Belästigung rahmt, genehmigt und überwacht. Jede Nummer bezeichnet die betreffende Tätigkeit in der nationalen Nomenklatur. Eingestuft zu sein heißt nicht, gefährlich zu sein: Es heißt, reguliert und damit kontrolliert zu werden.",
  valeursMultiples: "{n} Werte",
  datePattern: "{j}.{m}.{a}",
  locale: "de-DE",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  kicker: "Lo que declara el expediente ambiental",
  lire: "leer el dictamen (PDF)", pages: "p.", petitionnaire: "solicitante",
  secours: "Grupos electrógenos y gasóleo", bruit: "Ruido registrado", voisinage: "Vecindario",
  energie: "Energía y calor", eau: "Agua y refrigeración", emissions: "Emisiones",
  emploi: "Empleo", emprise: "Superficie ocupada y edificación", icpe: "Clasificación ICPE",
  reserves: "Reservas de la autoridad", autresNiv: "Otros niveles citados en el dictamen",
  periode: "", jour: "Día", nuit: "Noche", mesure: "Medición", autres: "Los demás en el dictamen",
  caveatGroupes: "potencia de emergencia — no es la potencia consumida por el emplazamiento",
  bruitNote: "Estado registrado en el estudio de impacto ambiental, antes de la explotación.",
  pasUneNote: "Estas cifras no son una calificación.",
  pasUneNoteSuite: " Proceden del expediente presentado por el solicitante y del dictamen de la autoridad ambiental francesa (autorité environnementale); los reproducimos con su frase y su página, no los evaluamos.",
  bloc: "Este bloque solo existe para los proyectos sometidos a evaluación ambiental — una minoría de los emplazamientos.",
  absence: "Su ausencia no significa ausencia de impacto",
  absenceSuite: ": indica que hasta la fecha no se ha identificado en nuestro corpus ningún documento público aprovechable.",
  niveauxLabel: "Niveles registrados", emergenceLabel: "Emergencia (incremento sobre el ruido de fondo)",
  avisPluriel: "dictámenes de la autoridad ambiental emitidos sobre este emplazamiento",
  sansDate: "fecha no confirmada",
  explication: "Explicación",
  differe: "difiere de un expediente a otro",
  differeNote: "Este emplazamiento ha sido objeto de varios expedientes. Los valores que no coinciden entre uno y otro se señalan y se muestran lado a lado con su fecha. Una diferencia puede deberse a un proyecto redimensionado, a una fase distinta o a un dato corregido: el dictamen no dice cuál, y nosotros no lo adivinamos.",
  icpeTip: "Installation classée pour la protection de l'environnement (ICPE): el régimen francés que regula, autoriza y controla una actividad que puede presentar un riesgo o una molestia. Cada número designa la actividad correspondiente en la nomenclatura nacional. Estar clasificado no significa ser peligroso: significa estar regulado y, por tanto, controlado.",
  valeursMultiples: "{n} valores",
  datePattern: "{j}/{m}/{a}",
  locale: "es-ES",
};

/** La copie du bloc dossier : `DOSSIER[lang]`. */
export const DOSSIER: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
