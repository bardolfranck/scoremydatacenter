// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Volet « Électoral » du portrait (spec R&D 2026-11-29 ; GO Franck 2026-11-29 FR, 2026-11-30 NL/US).
//
// 🔴 TEXTE FIXE, LE MÊME SUR TOUTES LES FICHES. Il constate ; il ne commente pas. Interdit
// ici : un mot qui commente un vote, un rapprochement avec la note, la contestation ou un
// autre site. Les libellés de colonnes, de listes et de nuances restent ceux de la source
// officielle, dans sa langue : les traduire serait déjà les interpréter.

import type { LangueDeclaree } from "./langues";

const FR = {
  locale: "fr-FR",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: true,
  title: "Électoral",
  // Le texte d'en-tête dépend du PAYS de la fiche (sa source officielle), pas de la langue seule.
  pays: {
    FR: {
      lead: "Résultats officiels des derniers scrutins dans la commune du site, recopiés du ministère de l'Intérieur. Ils décrivent le territoire : ils n'entrent ni dans la note ni dans aucun indicateur.",
      officialLabels: "",
    },
    NL: {
      lead: "Résultats officiels des derniers scrutins dans la commune (gemeente) du site, recopiés des fichiers de la Kiesraad, le conseil électoral néerlandais. Ils décrivent le territoire : ils n'entrent ni dans la note ni dans aucun indicateur.",
      officialLabels: "Les intitulés de colonnes et les noms de listes sont ceux des fichiers officiels, en néerlandais.",
    },
    US: {
      lead: "Résultats officiels certifiés des derniers scrutins dans le comté (county) du site, recopiés des autorités électorales de l'État ou du comté. Ils décrivent le territoire : ils n'entrent ni dans la note ni dans aucun indicateur.",
      officialLabels: "Les noms de candidats et de partis sont ceux des fichiers officiels, en anglais. Une élection sans chiffres porte la raison de leur absence.",
      limite: "Le point du site est approximatif et proche d'une limite de comté : chaque comté concerné est publié, sans addition.",
    },
  } as Record<string, { lead: string; officialLabels: string; limite?: string }>,
  plusieurs: {
    document: "Un document officiel situe le site sur plusieurs communes : un bloc par commune, sans addition.",
    limite: "Le point du site est approximatif et proche d'une limite communale : chaque commune concernée est publiée, sans addition.",
  },
  type: {
    municipales: "Municipales", legislatives: "Législatives", europeennes: "Européennes",
    presidentielle: "Présidentielle", regionales: "Régionales", departementales: "Départementales",
    tweede_kamer: "Seconde Chambre (Tweede Kamer)", europees_parlement: "Européennes",
    provinciale_staten: "États provinciaux (Provinciale Staten)", waterschap: "Offices de l'eau (waterschappen)",
    gemeenteraad: "Conseil municipal (gemeenteraad)",
    senat: "Sénat", chambre: "Chambre des représentants", gouverneur: "Gouverneur",
  } as Record<string, string>,
  tour: {
    T1: "1er tour", T2: "2nd tour", unique: "tour unique",
    general: "Élection générale", special: "Élection partielle", runoff: "Second tour (runoff)",
    "primaire ouverte (tour 1)": "Primaire ouverte (1er tour)", "second tour": "Second tour",
  } as Record<string, string>,
  statut: {
    elus_au_premier_tour: "Élu(e)s au 1er tour : pas de second tour.",
    pas_de_scrutin: "Pas de scrutin dans cette commune.",
    pas_de_second_tour: "Pas de second tour dans cette commune.",
    scrutin_non_encore_publie: "Résultats officiels pas encore publiés : aucun chiffre affiché.",
    a_verifier: "Résultats en cours de vérification : aucun chiffre affiché.",
    non_certifie: "Résultats pas encore certifiés : aucun chiffre affiché.",
    certification_non_etablie: "Certification des résultats non établie : aucun chiffre affiché.",
    source_bloquee: "Le site officiel refuse la lecture automatique : aucun chiffre affiché.",
    pas_de_total_par_county_publie: "La source officielle ne publie pas de total pour ce comté : aucun chiffre affiché.",
    pas_de_fichier_par_unite: "Pas de fichier officiel par comté : aucun chiffre affiché.",
    source_non_lisible: "Document officiel non lisible sans ressaisie : aucun chiffre affiché.",
    fichier_non_ventile: "Le fichier officiel ne ventile pas les résultats par comté : aucun chiffre affiché.",
    fichier_inaccessible: "Fichier officiel inaccessible : aucun chiffre affiché.",
    collecte_a_venir: "Collecte à venir.",
  } as Record<string, string>,
  variante: {
    herindelingsverkiezing: "Élection tenue en raison d'une fusion de communes (herindelingsverkiezing).",
  } as Record<string, string>,
  plusieursWaterschappen: "La commune vote dans plusieurs offices de l'eau : un bloc par office, sans addition.",
  participation: "Participation",
  resultats: "Résultats",
  source: "Source",
  updated: "mis à jour le",
  accessed: "consulté le",
  dateSource: "Date du scrutin :",
};

const EN: typeof FR = {
  locale: "en-GB",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: false,
  title: "Elections",
  pays: {
    FR: {
      lead: "Official results of the latest elections in the site's municipality, copied from the French Ministry of the Interior. They describe the area: they enter neither the grade nor any indicator.",
      officialLabels: "Column headings, lists and political labels are the Ministry's own, in French.",
    },
    NL: {
      lead: "Official results of the latest elections in the site's municipality (gemeente), copied from the files of the Kiesraad, the Dutch Electoral Council. They describe the area: they enter neither the grade nor any indicator.",
      officialLabels: "Column headings and list names are those of the official files, in Dutch.",
    },
    US: {
      lead: "Certified official results of the latest elections in the site's county, copied from the state or county election authorities. They describe the area: they enter neither the grade nor any indicator.",
      officialLabels: "An election without figures states why they are missing.",
      limite: "The site's location is approximate and close to a county line: each county concerned is published, never added up.",
    },
  },
  plusieurs: {
    document: "An official document places the site in several municipalities: one block per municipality, never added up.",
    limite: "The site's location is approximate and close to a municipal boundary: each municipality concerned is published, never added up.",
  },
  type: {
    municipales: "Municipal", legislatives: "Legislative", europeennes: "European",
    presidentielle: "Presidential", regionales: "Regional", departementales: "Departmental",
    tweede_kamer: "House of Representatives (Tweede Kamer)", europees_parlement: "European",
    provinciale_staten: "Provincial (Provinciale Staten)", waterschap: "Water boards (waterschappen)",
    gemeenteraad: "Municipal council (gemeenteraad)",
    senat: "Senate", chambre: "House of Representatives", gouverneur: "Governor",
  },
  tour: {
    T1: "1st round", T2: "2nd round", unique: "single round",
    general: "General election", special: "Special election", runoff: "Runoff",
    "primaire ouverte (tour 1)": "Open primary (1st round)", "second tour": "Second round",
  },
  statut: {
    elus_au_premier_tour: "Elected in the 1st round: no second round.",
    pas_de_scrutin: "No election held in this municipality.",
    pas_de_second_tour: "No second round in this municipality.",
    scrutin_non_encore_publie: "Official results not yet published: no figures shown.",
    a_verifier: "Results under verification: no figures shown.",
    non_certifie: "Results not yet certified: no figures shown.",
    certification_non_etablie: "Certification of the results not established: no figures shown.",
    source_bloquee: "The official website refuses automated reading: no figures shown.",
    pas_de_total_par_county_publie: "The official source publishes no total for this county: no figures shown.",
    pas_de_fichier_par_unite: "No official file per county: no figures shown.",
    source_non_lisible: "Official document not readable without re-typing: no figures shown.",
    fichier_non_ventile: "The official file does not break results down by county: no figures shown.",
    fichier_inaccessible: "Official file unreachable: no figures shown.",
    collecte_a_venir: "Collection to come.",
  },
  variante: {
    herindelingsverkiezing: "Election held because of a municipal merger (herindelingsverkiezing).",
  },
  plusieursWaterschappen: "The municipality votes in several water boards: one block per board, never added up.",
  participation: "Turnout",
  resultats: "Results",
  source: "Source",
  updated: "updated",
  accessed: "accessed",
  dateSource: "Election date:",
};

const NL: typeof FR = {
  locale: "nl-NL",
  // La raison d'un tour vide vient du pipeline, en français : affichée là seulement.
  raisonDonnee: false,
  title: "Verkiezingen",
  pays: {
    FR: {
      lead: "Officiële uitslagen van de laatste verkiezingen in de gemeente van de site, overgenomen van het Franse ministerie van Binnenlandse Zaken. Ze beschrijven het gebied: ze tellen niet mee in het cijfer en in geen enkele indicator.",
      officialLabels: "Kolomkoppen, lijsten en politieke labels zijn die van het ministerie, in het Frans.",
    },
    NL: {
      lead: "Officiële uitslagen van de laatste verkiezingen in de gemeente van de site, overgenomen uit de bestanden van de Kiesraad. Ze beschrijven het gebied: ze tellen niet mee in het cijfer en in geen enkele indicator.",
      officialLabels: "",
    },
    US: {
      lead: "Gecertificeerde officiële uitslagen van de laatste verkiezingen in de county van de site, overgenomen van de verkiezingsautoriteiten van de staat of de county. Ze beschrijven het gebied: ze tellen niet mee in het cijfer en in geen enkele indicator.",
      officialLabels: "Namen van kandidaten en partijen zijn die van de officiële bestanden, in het Engels. Bij een verkiezing zonder cijfers staat waarom ze ontbreken.",
      limite: "De locatie van de site is bij benadering en ligt dicht bij een countygrens: elke betrokken county wordt gepubliceerd, nooit opgeteld.",
    },
  },
  plusieurs: {
    document: "Een officieel document plaatst de site in meerdere gemeenten: één blok per gemeente, nooit opgeteld.",
    limite: "De locatie van de site is bij benadering en ligt dicht bij een gemeentegrens: elke betrokken gemeente wordt gepubliceerd, nooit opgeteld.",
  },
  type: {
    municipales: "Gemeenteraad", legislatives: "Parlement", europeennes: "Europees",
    presidentielle: "Presidentieel", regionales: "Regionaal", departementales: "Departementaal",
    tweede_kamer: "Tweede Kamer", europees_parlement: "Europees Parlement",
    provinciale_staten: "Provinciale Staten", waterschap: "Waterschappen",
    gemeenteraad: "Gemeenteraad",
    senat: "Senaat", chambre: "Huis van Afgevaardigden", gouverneur: "Gouverneur",
  },
  tour: {
    T1: "1e ronde", T2: "2e ronde", unique: "enkele ronde",
    general: "Algemene verkiezing", special: "Tussentijdse verkiezing", runoff: "Tweede ronde (runoff)",
    "primaire ouverte (tour 1)": "Open voorverkiezing (1e ronde)", "second tour": "Tweede ronde",
  },
  statut: {
    elus_au_premier_tour: "Gekozen in de 1e ronde: geen tweede ronde.",
    pas_de_scrutin: "Geen verkiezing in deze gemeente.",
    pas_de_second_tour: "Geen tweede ronde in deze gemeente.",
    scrutin_non_encore_publie: "Officiële uitslag nog niet gepubliceerd: geen cijfers getoond.",
    a_verifier: "Uitslag wordt gecontroleerd: geen cijfers getoond.",
    non_certifie: "Uitslag nog niet gecertificeerd: geen cijfers getoond.",
    certification_non_etablie: "Certificering van de uitslag niet vastgesteld: geen cijfers getoond.",
    source_bloquee: "De officiële website weigert geautomatiseerd lezen: geen cijfers getoond.",
    pas_de_total_par_county_publie: "De officiële bron publiceert geen totaal voor deze county: geen cijfers getoond.",
    pas_de_fichier_par_unite: "Geen officieel bestand per county: geen cijfers getoond.",
    source_non_lisible: "Officieel document niet leesbaar zonder overtypen: geen cijfers getoond.",
    fichier_non_ventile: "Het officiële bestand splitst de uitslag niet per county: geen cijfers getoond.",
    fichier_inaccessible: "Officieel bestand onbereikbaar: geen cijfers getoond.",
    collecte_a_venir: "Verzameling volgt.",
  },
  variante: {
    herindelingsverkiezing: "Herindelingsverkiezing: verkiezing vanwege een gemeentelijke herindeling.",
  },
  plusieursWaterschappen: "De gemeente stemt in meerdere waterschappen: één blok per waterschap, nooit opgeteld.",
  participation: "Opkomst",
  resultats: "Uitslagen",
  source: "Bron",
  updated: "bijgewerkt op",
  accessed: "geraadpleegd op",
  dateSource: "Datum van de verkiezing:",
};

// ── ALLEMAND — EN PRÉPARATION (2026-12-01). Rédigé par un agent natif (livraison
// `_held-de-site*-2026-12-01`), câblé ici dans la structure du néerlandais. AUCUNE page ne
// le sert : `de` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la décision de
// Franck.
const DE: typeof FR = {
  locale: "de-DE",
  raisonDonnee: false,
  title: "Wahlen",
  pays: {
    FR: {
      lead: "Amtliche Ergebnisse der letzten Wahlen in der Gemeinde des Standorts, übernommen vom französischen Innenministerium. Sie beschreiben das Gebiet: Sie fließen weder in die Bewertung noch in einen Indikator ein.",
      officialLabels: "",
    },
    NL: {
      lead: "Amtliche Ergebnisse der letzten Wahlen in der Gemeinde (gemeente) des Standorts, übernommen aus den Dateien des Kiesraad, des niederländischen Wahlrats. Sie beschreiben das Gebiet: Sie fließen weder in die Bewertung noch in einen Indikator ein.",
      officialLabels: "Spaltenüberschriften und Listennamen sind die der amtlichen Dateien, auf Niederländisch.",
    },
    US: {
      lead: "Amtlich beglaubigte Ergebnisse der letzten Wahlen im County des Standorts, übernommen von den Wahlbehörden des Bundesstaats oder des Countys. Sie beschreiben das Gebiet: Sie fließen weder in die Bewertung noch in einen Indikator ein.",
      officialLabels: "Namen von Kandidaten und Parteien sind die der amtlichen Dateien, auf Englisch. Bei einer Wahl ohne Zahlen ist der Grund für deren Fehlen angegeben.",
      limite: "Der Punkt des Standorts ist ungefähr und liegt nahe einer County-Grenze: Jedes betroffene County wird veröffentlicht, ohne Addition.",
    },
  },
  plusieurs: {
    document: "Ein amtliches Dokument verortet den Standort in mehreren Gemeinden: ein Block pro Gemeinde, ohne Addition.",
    limite: "Der Punkt des Standorts ist ungefähr und liegt nahe einer Gemeindegrenze: Jede betroffene Gemeinde wird veröffentlicht, ohne Addition.",
  },
  type: {
    municipales: "Kommunalwahlen", legislatives: "Parlamentswahlen", europeennes: "Europawahlen",
    presidentielle: "Präsidentschaftswahl", regionales: "Regionalwahlen", departementales: "Departementswahlen",
    tweede_kamer: "Zweite Kammer (Tweede Kamer)", europees_parlement: "Europawahlen",
    provinciale_staten: "Provinzparlamente (Provinciale Staten)", waterschap: "Wasserverbände (waterschappen)",
    gemeenteraad: "Gemeinderat (gemeenteraad)",
    senat: "Senat", chambre: "Repräsentantenhaus", gouverneur: "Gouverneur",
  },
  tour: {
    T1: "1. Wahlgang", T2: "2. Wahlgang", unique: "einziger Wahlgang",
    general: "Hauptwahl", special: "Nachwahl", runoff: "Stichwahl (runoff)",
    "primaire ouverte (tour 1)": "Offene Vorwahl (1. Wahlgang)", "second tour": "Zweiter Wahlgang",
  },
  statut: {
    elus_au_premier_tour: "Im 1. Wahlgang gewählt: kein zweiter Wahlgang.",
    pas_de_scrutin: "Keine Wahl in dieser Gemeinde.",
    pas_de_second_tour: "Kein zweiter Wahlgang in dieser Gemeinde.",
    scrutin_non_encore_publie: "Amtliche Ergebnisse noch nicht veröffentlicht: keine Zahlen angezeigt.",
    a_verifier: "Ergebnisse in Prüfung: keine Zahlen angezeigt.",
    non_certifie: "Ergebnisse noch nicht beglaubigt: keine Zahlen angezeigt.",
    certification_non_etablie: "Beglaubigung der Ergebnisse nicht festgestellt: keine Zahlen angezeigt.",
    source_bloquee: "Die amtliche Website verweigert das automatische Auslesen: keine Zahlen angezeigt.",
    pas_de_total_par_county_publie: "Die amtliche Quelle veröffentlicht keine Summe für dieses County: keine Zahlen angezeigt.",
    pas_de_fichier_par_unite: "Keine amtliche Datei pro County: keine Zahlen angezeigt.",
    source_non_lisible: "Amtliches Dokument ohne erneute Erfassung nicht lesbar: keine Zahlen angezeigt.",
    fichier_non_ventile: "Die amtliche Datei schlüsselt die Ergebnisse nicht nach County auf: keine Zahlen angezeigt.",
    fichier_inaccessible: "Amtliche Datei nicht zugänglich: keine Zahlen angezeigt.",
    collecte_a_venir: "Erhebung folgt.",
  },
  variante: {
    herindelingsverkiezing: "Wahl aufgrund einer Gemeindefusion (herindelingsverkiezing).",
  },
  plusieursWaterschappen: "Die Gemeinde wählt in mehreren Wasserverbänden: ein Block pro Verband, ohne Addition.",
  participation: "Wahlbeteiligung",
  resultats: "Ergebnisse",
  source: "Quelle",
  updated: "aktualisiert am",
  accessed: "abgerufen am",
  dateSource: "Wahltag:",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  locale: "es-ES",
  raisonDonnee: false,
  title: "Elecciones",
  pays: {
    FR: {
      lead: "Resultados oficiales de las últimas elecciones en el municipio del emplazamiento, copiados del Ministerio del Interior francés. Describen el territorio: no entran ni en la calificación ni en ningún indicador.",
      officialLabels: "",
    },
    NL: {
      lead: "Resultados oficiales de las últimas elecciones en el municipio (gemeente) del emplazamiento, copiados de los ficheros del Kiesraad, el consejo electoral neerlandés. Describen el territorio: no entran ni en la calificación ni en ningún indicador.",
      officialLabels: "Los encabezados de columna y los nombres de las listas son los de los ficheros oficiales, en neerlandés.",
    },
    US: {
      lead: "Resultados oficiales certificados de las últimas elecciones en el condado (county) del emplazamiento, copiados de las autoridades electorales del estado o del condado. Describen el territorio: no entran ni en la calificación ni en ningún indicador.",
      officialLabels: "Los nombres de candidatos y de partidos son los de los ficheros oficiales, en inglés. Una elección sin cifras lleva la razón de su ausencia.",
      limite: "El punto del emplazamiento es aproximado y está cerca de un límite de condado: se publica cada condado afectado, sin sumar.",
    },
  },
  plusieurs: {
    document: "Un documento oficial sitúa el emplazamiento en varios municipios: un bloque por municipio, sin sumar.",
    limite: "El punto del emplazamiento es aproximado y está cerca de un límite municipal: se publica cada municipio afectado, sin sumar.",
  },
  type: {
    municipales: "Municipales", legislatives: "Legislativas", europeennes: "Europeas",
    presidentielle: "Presidencial", regionales: "Regionales", departementales: "Departamentales",
    tweede_kamer: "Segunda Cámara (Tweede Kamer)", europees_parlement: "Europeas",
    provinciale_staten: "Estados provinciales (Provinciale Staten)", waterschap: "Juntas de aguas (waterschappen)",
    gemeenteraad: "Pleno municipal (gemeenteraad)",
    senat: "Senado", chambre: "Cámara de Representantes", gouverneur: "Gobernador",
  },
  tour: {
    T1: "1.ª vuelta", T2: "2.ª vuelta", unique: "vuelta única",
    general: "Elección general", special: "Elección parcial", runoff: "Segunda vuelta (runoff)",
    "primaire ouverte (tour 1)": "Primaria abierta (1.ª vuelta)", "second tour": "Segunda vuelta",
  },
  statut: {
    elus_au_premier_tour: "Electos en la 1.ª vuelta: no hay segunda vuelta.",
    pas_de_scrutin: "No hubo votación en este municipio.",
    pas_de_second_tour: "No hubo segunda vuelta en este municipio.",
    scrutin_non_encore_publie: "Resultados oficiales aún no publicados: no se muestra ninguna cifra.",
    a_verifier: "Resultados en proceso de verificación: no se muestra ninguna cifra.",
    non_certifie: "Resultados aún no certificados: no se muestra ninguna cifra.",
    certification_non_etablie: "Certificación de los resultados no establecida: no se muestra ninguna cifra.",
    source_bloquee: "El sitio oficial rechaza la lectura automática: no se muestra ninguna cifra.",
    pas_de_total_par_county_publie: "La fuente oficial no publica un total para este condado: no se muestra ninguna cifra.",
    pas_de_fichier_par_unite: "No hay fichero oficial por condado: no se muestra ninguna cifra.",
    source_non_lisible: "Documento oficial no legible sin reintroducir los datos: no se muestra ninguna cifra.",
    fichier_non_ventile: "El fichero oficial no desglosa los resultados por condado: no se muestra ninguna cifra.",
    fichier_inaccessible: "Fichero oficial inaccesible: no se muestra ninguna cifra.",
    collecte_a_venir: "Recogida pendiente.",
  },
  variante: {
    herindelingsverkiezing: "Elección celebrada por una fusión de municipios (herindelingsverkiezing).",
  },
  plusieursWaterschappen: "El municipio vota en varias juntas de aguas: un bloque por junta, sin sumar.",
  participation: "Participación",
  resultats: "Resultados",
  source: "Fuente",
  updated: "actualizado el",
  accessed: "consultado el",
  dateSource: "Fecha de la votación:",
};

export const ELECTORAL: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
