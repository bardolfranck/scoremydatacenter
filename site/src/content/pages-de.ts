// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// LA COPIE ALLEMANDE DES SIX PAGES QUI PORTENT LEUR TEXTE DANS LE .astro (2026-12-03).
//
// En français, en anglais et en néerlandais, classement, carte, mentions légales, contact,
// bibliothèque et qui-sommes-nous gardent leur `t` dans la page elle-même. L'allemand n'a
// pas de fichier par page : ses routes passent par UN portillon (`pages/de/[...seite].astro`),
// fermé tant que `de` est en préparation. Sa copie vit donc ici, une constante par page, avec
// la même structure que la page néerlandaise. Les copies FR/EN/NL ne sont PAS déplacées :
// leur texte servi reste octet pour octet celui d'avant (condition de codeur-site).
//
// Rédigé par l'agent natif DE (lot `_held-de-l4-2026-12-03`), contrôlé par script : clés DE =
// clés NL, placeholders, nombres, termes bannis, chemins internes en /de/. Aucune traduction
// machine. `regles`, `dcwatch` et `nav` sont des EXPRESSIONS : elles restent du code.
import { DE_NAV } from "../config/nav";
import { reglesDeLien } from "../config/routes";
import { CHROME } from "./chrome";

export const CLASSEMENT_DE = {
  // Libellé de la fiche allemande : le classement retombait sur le français.
  locality: "Standort nur auf Ortsebene bekannt",
  // Titre et description portent une PROMESSE, pas un inventaire : un compte vieillit à
  // chaque collecte (« 1 400+ » affichait encore 1 400 pour 2 195 sites notés), et un
  // « tous les sites » promettrait une exhaustivité qu'on n'a pas. « Site par site » dit
  // l'unité sans la quantité — et c'est aussi le registre où le site est déjà trouvé.
  pageTitle: "Wo steht jedes Rechenzentrum in der Verteilung?",
  metaDescription: "Die Akzeptanzbewertung A–E, Standort für Standort: Energie, Wasser, Boden, lokale Auswirkungen. Belegt, öffentlich, kostenlos. Sortieren Sie nach Betreiber, Säule oder Land und finden Sie das Rechenzentrum in Ihrer Nähe.",
  tagline: "Unabhängige Beobachtungsstelle",
  title: "Rangliste der bewerteten Projekte",
  lede: "Sortieren Sie nach Bewertung, Säule oder Vertrauensniveau – jede Ansicht hat eine teilbare Adresse. Eine Bewertung wird nie ohne ihr Vertrauensniveau angezeigt.",
  mapCta: "Alle Projekte auf der Karte ansehen",
  searchSr: "Eine Gemeinde oder ein Projekt suchen",
  searchPlaceholder: "Gemeinde, Projekt suchen …",
  // Le troisième état du classement : ni des lignes, ni rien. « Aucun data center ici,
  // voici les plus proches » — l'absence devient une réponse (voir Ranking.astro).
  lieu: {
    none: "Kein Rechenzentrum in {lieu}.",
    nearest: "Die nächstgelegenen, nach Entfernung:",
    away: "in {km} km",
    ambiguous: "{n} weitere(r) Ort(e) tragen diesen Namen:",
    inhabitants: "Einw.",
    notMeasured: "nicht gemessen",
    docLevel: "Dokumentationsniveau der Bewertung",
    gradeDoc: "Bewertung · Dok.",
    onMap: "{lieu} auf der Karte ansehen",
    mapPath: "/de/karte/",
    source: "Gemeinden: GeoNames (CC BY 4.0). Die Suche läuft in Ihrem Browser – es wird nichts übermittelt.",
    decimal: ",",
  },
  sortBy: "Sortieren nach",
  sortSite: "Standortbewertung",
  sortOperator: "Projektbewertung",
  pillarPrefix: "Säule: ",
  sortConfidence: "Vertrauensniveau",
  sortPower: "Leistung (MW)",
  sortCountry: "Land",
  order: "Reihenfolge",
  orderBest: "Am besten bewertete zuerst",
  orderWorst: "Am schlechtesten bewertete zuerst",
  statusLabel: "Status",
  statusAll: "Alle",
  status: { announced: "Angekündigt", permitting: "Im Genehmigungsverfahren", under_construction: "Im Bau", operational: "In Betrieb", decommissioned: "Außer Betrieb", withdrawn: "Abgelehnt oder zurückgezogen", unknown: "Status nicht festgestellt" },
  statusHelpLabel: "Die Status",
  statusHelpTitre: "Was jeder Status bedeutet",
  statusHelp: {
    announced: "Projekt öffentlich bekannt gemacht, noch nicht genehmigt",
    permitting: "Unterlagen in Prüfung bei den Behörden (Genehmigung, öffentliches Beteiligungsverfahren)",
    under_construction: "die Bauarbeiten haben begonnen",
    operational: "der Standort ist in Betrieb",
    decommissioned: "Standort außer Betrieb genommen: Die Bewertung bleibt als Archiv erhalten",
    withdrawn: "Projekt abgelehnt oder zurückgezogen: Die Bewertung bleibt als Archiv erhalten",
    // 🔴 On ne dit pas « nous ne savons pas » : on dit ce qui MANQUE, et où le chercher.
    unknown: "Stand nicht festgestellt: Keine öffentliche Quelle gibt an, wie weit dieser Standort ist",
  },
  thProject: "Projekt",
  thCountry: "Land",
  thYear: "Inbetriebnahme",
  sortYear: "Inbetriebnahme",
  yearUnknown: "Jahr nicht mitgeteilt",
  thStatus: "Status",
  thPower: "Leistung",
  thSite: "Standort",
  thOperator: "Projekt & Verfahren",
  // « Situation dans la distribution » est du vocabulaire de statisticien. Un élu cherche
  // une note (Franck, 2026-10-21). Ce que la colonne montre EST la note, replacée parmi
  // les autres — le sous-titre de chaque rail le dit déjà en clair.
  thRails: "Bewertung",
  railSite: "STANDORT",
  railOperator: "PROJEKT & VERFAHREN",
  railUnproven: "nicht belegt – Projektdaten fehlen",
  reference: "Perzentile berechnet über {n} bewertete Projekte · Methodik v{version}",
  srSummary: "Jedes Projekt wird in der Verteilung der beobachteten Bewertungen verortet, nach Achse Standort und Projekt, mit seinem Vertrauensniveau. Die Perzentile beschreiben eine Position, nie ein Urteil.",
  pct: {
    top: "Top {p} %",
    bottom: "unter den {p} % am schlechtesten bewerteten",
    upperQuartile: "oberes Quartil",
    lowerQuartile: "unteres Quartil",
    median: "Median",
    belowMedian: "unter dem Median",
    aboveMedian: "über dem Median",
  },
  // Mid-range labels name the driving pillar (lowest-scored when low,
  // highest-scored when high) — descriptive states only, never judgments (A-27).
  driver: {
    low: {
      energy: "Stromnetz mit Engpässen",
      water: "Wasserressourcen unter Druck",
      land_biodiversity: "sensible Fläche",
      local_impact: "lokales Gefüge unter Druck",
      transparency_governance: "Unterlagen kaum zugänglich",
    },
    high: {
      energy: "günstiger Stromkontext",
      water: "günstiger Wasserkontext",
      land_biodiversity: "Fläche bereits baulich genutzt",
      local_impact: "belegte lokale Verankerung",
      transparency_governance: "Unterlagen öffentlich zugänglich",
    },
  },
  opBand: {
    proven: "im Betrieb geprüfte Zusagen",
    documented: "einige angekündigte Zusagen",
    partial: "teilweise Zusagen, kaum belegt",
  },
  thConfidence: "Vertrauensniveau",
  pillarShort: { energy: "Energie", water: "Wasser", land_biodiversity: "Fläche", local_impact: "Lokal", transparency_governance: "Transp." },
  confidence: { high: "Vertrauensniveau: hoch", medium: "Vertrauensniveau: mittel", low: "Vertrauensniveau: niedrig" },
  naLabel: "unzureichende Datenlage",
  // Une note RETENUE n'est pas une donnée manquante : « données insuffisantes » dirait
  // que nous n'avons pas cherché, alors que nous avons mesuré et choisi de ne pas publier.
  enAttenteLabel: "Bewertung ausstehend",
  probable: "voraussichtlich",
  range: "Spanne",
  reserved: "A nur mit Betriebsnachweis",
  fixture: "fiktive Testdaten",
  // DOUBLE ENTRÉE : le classement est la seule surface où les deux publics se croisent —
  // on y trie par note (analyste) et on y cherche sa commune (riverain). Le nom du site
  // mène à la fiche, ce second lien au portrait. Ailleurs, un lien de plus serait du bruit.
  viewPortrait: "Standortporträt",
  viewOnMap: "Auf der Karte ansehen",
  powerUnknown: "Leistung nicht mitgeteilt",
  note: "„–“ = unzureichende Datenlage: Wir bewerten nicht das Unbekannte.",
};

// carte : la page n'a pas d'objet `t`. Ses textes sont les props de <Base> (title,
// description, tagline) et les `labels` de <MapIsland>. Ils sont regroupés ici sous la même
// structure que la page NL (kaart.astro), qui a le bloc `watch` absent de la page FR.
// `regles` et `dcwatch` sont des EXPRESSIONS, pas des chaînes : elles restent du code,
// avec la langue "de".
export const CARTE_DE = {
  title: "Karte der Rechenzentren: Welches liegt in Ihrer Nähe?",
  description: "Jedes erfasste Rechenzentrum auf einer Karte: Zoomen Sie auf Ihre Gemeinde, öffnen Sie den Standort und lesen Sie seine Akzeptanzbewertung A–E – Energie, Wasser, Boden, lokale Auswirkungen, mit Quellen.",
  tagline: "Unabhängige Beobachtungsstelle",
  labels: {
    // Libellé de la fiche allemande : la bulle de carte retombait sur le français.
    locality: "Standort nur auf Ortsebene bekannt",
    site: "Standort",
    operator: "Projekt & Verfahren",
    confidence: { high: "Vertrauensniveau: hoch", medium: "Vertrauensniveau: mittel", low: "Vertrauensniveau: niedrig" },
    insufficient: "unzureichende Datenlage",
    fixture: "Fiktive Testdaten",
    reserved: "· A nur mit Betriebsnachweis",
    probable: "voraussichtlich",
    range: "Spanne",
    regles: reglesDeLien("de"),
    dcwatch: CHROME.de.dcwatch,
    mapPath: "/de/karte/",
    viewPortrait: "Porträt ansehen →",
    viewFiche: "Technisches Profil ansehen →",
    powerUnknown: "Leistung nicht mitgeteilt",
    search: {
      label: "Eine Gemeinde oder ein Projekt auf der Karte suchen",
      placeholder: "Gemeinde, Projekt, Betreiber …",
      project: "Projekt",
      town: "Gemeinde",
      none: "Keine Gemeinde und kein Projekt mit diesem Namen.",
    },
    legendGraded: "Standortbewertungen",
    legendDonut: "Ring = Verteilung der Bewertungen · Mitte = Anzahl der Standorte",
    legendPower: "Größe = Leistung (MW) · kleiner Punkt = nicht mitgeteilt",
    legendWatch: "Erfasst – beobachtet, noch nicht bewertet",
    legendWatchOpp: "Lokaler Widerstand aus der Bevölkerung",
    // Même règle que le NL : « official act » = « amtlicher Akt », pas « Beschluss » ni
    // « Bescheid » (qui affirmeraient une décision formelle non vérifiée au cas par cas).
    legendWatchMor: "Moratorium (amtlicher Akt 🏛️)",
    watch: {
      badge: "Erfasst",
      note: "Erfasstes Projekt; noch nicht bewertet.",
      source: "Quelle:",
      press: "Presse: ",
      selfReported: "Eigenangabe",
      aria: "Erfasstes Projekt – Widerstand",
      title: "Erfasstes Projekt; noch nicht bewertet",
      lang: "de",
      typeOpposition: "Lokaler Widerstand",
      typeMoratorium: "Moratorium",
      filterLabel: "Erfasst:",
      filterAll: "Alle",
      filterOppositions: "Widerstand",
      filterMoratoria: "Moratorien",
      filterAria: "Ebene der erfassten Projekte filtern",
      viewWorld: "🌍 Welt",
      viewEurope: "🇪🇺 Europa",
      watchlistNote: "„Erfasste“ Projekte werden nicht bewertet. Dieser Abschnitt beschreibt nur öffentliche Fakten aus identifizierten Quellen.",
      extSourceNote: "Externe Quelle, zur Dokumentation angeführt.",
      status: { announced: "Angekündigt", permitting: "Im Genehmigungsverfahren", under_construction: "Im Bau", operational: "In Betrieb", decommissioned: "Außer Betrieb", withdrawn: "Abgelehnt oder zurückgezogen", unknown: "Status nicht festgestellt" },
    },
  },
};

export const MENTIONS_DE = {
  title: "Rechtliche Hinweise – ScoreMyDataCenter",
  metaDescription: "Rechtliche Hinweise von ScoreMyDataCenter: Herausgeber, Hosting, Lizenzen, personenbezogene Daten, Hinweis zur Bewertung, Unabhängigkeit und Stellungnahme.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Rechtliche Hinweise",
  sections: [
    {
      h2: "Herausgeber",
      html: ["<p>ScoreMyDataCenter, unabhängige Beobachtungsstelle, gegründet von <strong>Franck Bardol</strong>. Kontakt: <a href=\"mailto:contact@scoremydatacenter.org\">contact@scoremydatacenter.org</a>. Die Rechtsform des Herausgebers und seine Anschrift werden bei der Veröffentlichung angegeben.</p>"],
    },
    {
      h2: "Hosting",
      html: ["<p>Statische Website, gehostet von Cloudflare, Inc. (Cloudflare Pages), 101 Townsend Street, San Francisco, CA 94107, Vereinigte Staaten.</p>"],
    },
    {
      h2: "Geistiges Eigentum und Lizenzen",
      html: [
        "<p>Das Projekt ist von Grund auf offen („wir legen alles offen“):</p>",
        "<ul><li>Rechenmodell und Parser: <strong>AGPL-3.0</strong>.</li><li>Daten: <strong>Lizenz je nach Quelle</strong> – OpenStreetMap und DCWatch (Hubblo) unter ODbL, institutionelle Daten unter Licence Ouverte oder eigener Lizenz; jeder angezeigte Wert nennt seine Quelle.</li><li>Methodik und redaktionelle Inhalte: <strong>CC BY-SA 4.0</strong>.</li></ul>",
        "<p>Code und Daten sind auf <a href=\"https://github.com/bardolfranck/scoremydatacenter\" target=\"_blank\" rel=\"noopener\">GitHub</a> öffentlich. Zitierte Presseartikel werden nie wiedergegeben: Veröffentlicht werden nur der Link, sein Datum und die entnommene Tatsache, dazu ein Link auf ein öffentliches Archiv, wenn die Seite verschwunden ist. Unsere eigene archivierte Kopie bleibt intern.</p>",
      ],
    },
    {
      h2: "Personenbezogene Daten",
      html: [
        "<p>Die Website verwendet keinerlei Werbe-Tracker. Die Reichweitenmessung (Google Analytics 4) wird nur mit Ihrer Einwilligung aktiviert: Es wird kein Mess-Cookie gesetzt, solange Sie im Banner nicht auf „Akzeptieren“ geklickt haben, und eine Ablehnung ändert nichts an Ihrer Nutzung der Website. Ihre Wahl wird höchstens 6 Monate gespeichert, danach wird die Frage erneut gestellt. Sie können sie jederzeit ändern: <button type=\"button\" class=\"linklike\" onclick=\"window.smdcConsentReset && window.smdcConsentReset()\">Einwilligungsbanner erneut anzeigen</button>. Die Bewertungen enthalten keine personenbezogenen Daten: Die Haltung der Mandatsträger wird nur in Form von Abstimmungsergebnissen (Ratsbeschlüsse) erfasst, nie mit dem Namen einer Person.</p>",
        "<p>Das Formular „Ihre Meinung“ übermittelt Ihre Antworten (Nachricht, Name und Funktion) an ein von uns verwaltetes Google-Forms-Formular. Ein Erfahrungsbericht wird nur veröffentlicht, wenn Sie das Kästchen für die ausdrückliche Zustimmung angekreuzt haben; ohne diese bleibt er privat. Um einen veröffentlichten Erfahrungsbericht zurückzuziehen: contact@scoremydatacenter.org.</p>",
        // Section données personnelles proportionnée — validée par Franck Bardol le 2026-07-16
        "<p>Wenn personenbezogene Daten in unseren Inhalten vorkommen, beschränken sie sich auf öffentliche und berufliche Fakten (Ratsbeschlüsse, Abstimmungen, öffentliche Stellungnahmen von Personen, die an einem Projekt beteiligt sind). Zweck: über die Akzeptanz von Rechenzentrumsprojekten informieren. Rechtsgrundlage: das berechtigte Interesse, abgewogen gegen die Rechte der betroffenen Personen. Wir erstellen keine Persönlichkeitsprofile und leiten keine Absichten ab. Zur Ausübung Ihrer Rechte (Auskunft, Berichtigung, Widerspruch): contact@scoremydatacenter.org.</p>",
      ],
    },
    {
      h2: "Hinweis – zur Bewertung",
      html: [
        "<p>ScoreMyDataCenter ist eine unabhängige Beobachtungsstelle, die das <strong>Akzeptanzrisiko</strong> von Rechenzentrumsprojekten bewertet. Die veröffentlichten Bewertungen sind eine <strong>methodische Einschätzung auf der Grundlage öffentlicher und belegter Fakten</strong>. Die Bewertung ist ein Ergebnis der Anwendung der veröffentlichten Methodik auf die verfügbaren Daten. Sie ist weder eine behördliche Zertifizierung noch ein Maß für die Rechtskonformität des Projekts, noch eine Anlage- oder Boykottempfehlung. Sie werden <strong>als Beitrag zur Debatte von allgemeinem Interesse</strong> veröffentlicht.</p>",
        "<p><strong>Offene Methode.</strong> Die Methodik (Indikatoren, Gewichte, Schwellen, Quellen) ist öffentlich, datiert und versioniert: Jede und jeder kann eine Bewertung überprüfen und nachrechnen. Eine Bewertung drückt die geschätzte Akzeptanz nach dem Stand der Technik zu ihrem Datum aus; sie kann sich mit dem Projekt oder mit der Überarbeitung der Methode ändern.</p>",
        "<p><strong>Fakten, keine Absichten.</strong> Informationen über Personen (insbesondere Mandatsträger) beschränken sich auf öffentliche Fakten (Abstimmungen, Ratsbeschlüsse, öffentliche Stellungnahmen); es wird keine Absicht unterstellt.</p>",
        "<p><strong>Neutralität.</strong> ScoreMyDataCenter ruft weder zum Boykott noch zu Maßnahmen gegen ein Unternehmen auf.</p>",
      ],
    },
    {
      h2: "Unabhängigkeit, Korrektur und Stellungnahme",
      html: [
        "<p><strong>Wir helfen dem Projekt, nie der Bewertung.</strong> Bewertete Einrichtungen bezahlen nie für ihre öffentliche Bewertung. Ein Betreiber kann sein Projekt analysieren lassen (Verbesserungshebel); die öffentliche Bewertung ändert sich jedoch nur, wenn sich das <strong>reale Projekt</strong> ändert – neue belegte Fakten, eine im Prüfprotokoll festgehaltene Neubewertung. „Er zahlt, die Bewertung steigt“ ist strukturell ausgeschlossen (das wäre die Vereinnahmung, die die Glaubwürdigkeit der Ratingagenturen zerstört hat).</p>",
        "<p><strong>Korrektur der Daten.</strong> ScoreMyDataCenter veröffentlicht seine Bewertungen auf der Grundlage der zum angegebenen Datum verfügbaren Informationen. Jede Person kann eine unzutreffende oder unvollständige Information melden und dabei eine überprüfbare Quelle oder einen Nachweis beifügen. Nach Prüfung werden die Korrekturen übernommen und datiert. Wirkt sich die Änderung auf die Berechnung aus, wird die Bewertung nach derselben Version der Methode neu berechnet.</p>",
        "<p><strong>Stellungnahme der Betreiber.</strong> Der betroffene Betreiber kann eine Stellungnahme zu einem Profil übermitteln. Diese Stellungnahme kann in einem eigenen Bereich veröffentlicht werden, klar zugeordnet und datiert. ScoreMyDataCenter kann Inhalte ablehnen oder kürzen, die keinen Bezug zum Profil haben, offensichtlich rechtswidrig, unnötig beleidigend oder werblich sind oder vertrauliche oder nicht erforderliche personenbezogene Informationen enthalten. Die Veröffentlichung einer Stellungnahme ändert die Bewertung nicht automatisch: Diese ändert sich nur, wenn neue oder korrigierte Fakten das mit der Methode erzielte Ergebnis verändern.</p>",
        "<p>Bei besonders sensiblen oder unsicheren Informationen kann ScoreMyDataCenter den Betreiber vor der Veröffentlichung anhören. Dieser freiwillige Bereich für Stellungnahmen ist von einem etwaigen förmlichen, gesetzlich vorgesehenen Gegendarstellungsverlangen zu unterscheiden, das als solches behandelt würde.</p>",
      ],
    },
  ],
  backHref: "/de/",
  backLabel: "← Zurück zur Startseite",
};

export const CONTACT_DE = {
  title: "Kontakt – ScoreMyDataCenter",
  metaDescription: "Die Beobachtungsstelle kontaktieren: ein Projekt zur Bewertung vorschlagen, eine Datenkorrektur melden, das Team erreichen.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Kontakt",
  sections: [
    {
      h2: "Schreiben Sie uns",
      html: [
        "<p>Eine Frage, ein Projekt, das wir verfolgen sollten, eine Angabe, die zu korrigieren ist? Schreiben Sie uns.</p>",
        "<p><a href=\"mailto:contact@scoremydatacenter.org\">contact@scoremydatacenter.org</a></p>",
      ],
    },
    {
      h2: "Ein Projekt zur Bewertung vorschlagen",
      html: ["<p>Nennen Sie das Projekt und, wenn möglich, seine Quellen. Wir bearbeiten vorrangig die am besten dokumentierten und am meisten diskutierten Vorhaben. Zur Unabhängigkeit: Wir bewerten nie im Auftrag einer Partei, weder dafür noch dagegen – die Bewertung folgt der Methode, nicht dem Auftraggeber.</p>"],
    },
    {
      h2: "Eine Korrektur melden",
      html: ["<p>Jede Angabe kann auf Nachweis korrigiert werden. Am wirksamsten ist es, ein <a href=\"https://github.com/bardolfranck/scoremydatacenter/issues\" target=\"_blank\" rel=\"noopener\">GitHub-Issue</a> zu eröffnen (Quelle verpflichtend, Interessenerklärung erbeten); die Prüfung übernimmt eine Person aus dem Projektteam. Andernfalls schreiben Sie uns per E-Mail.</p>"],
    },
  ],
  backHref: "/de/",
  backLabel: "← Zurück zur Startseite",
};

// Structure du NL (bibliotheek.astro) : pas d'altHref / altLabel (le sélecteur se dérive de
// routes.ts). `nav` est une expression (DE_NAV), pas une chaîne.
export const BIBLIOTHEQUE_DE = {
  title: "Die Berichte – ScoreMyDataCenter",
  description:
    "Die Berichte von ScoreMyDataCenter: Frankreich, die Cloud- und KI-Riesen, die Banken. Freie Vorschau, vollständiger Bericht kostenlos per E-Mail. Jede Ausgabe nennt das Datum ihrer Zahlen.",
  tagline: "Unabhängige Beobachtungsstelle",
  nav: DE_NAV,
  nameplateTitle: "Die Berichte",
  lead:
    "Jeder Bericht ist eine Momentaufnahme des Korpus zu seinem Stichtag. Die Website dagegen wird bei jeder Aktualisierung neu berechnet: Für die heutige Bewertung ist das Profil des Standorts maßgeblich.",
  freeLabel: "Kostenlos · frei zugänglich",
  withdrawnLabel: "Bericht zurückgezogen · die Bewertung ist öffentlich",
  readCta: "Lesen →",
  editionNote:
    "Eine Ausgabe wird sechs Monate nach ihrem Stichtag archiviert, oder früher, wenn sich der europäische Korpus seitdem verdoppelt hat. Sie bleibt herunterladbar: Ihre Zahlen sind die ihres Datums.",
  footLine: "Die Berichte · ScoreMyDataCenter · offene Methodik · Daten ODbL · scoremydatacenter.org",
};

// qui-sommes-nous : la page n'a pas d'objet `t`. Ses textes propres sont les props de
// <Base> (title, description, tagline) et quatre champs du JSON-LD. Le corps de la page
// vient de DE_ABOUT (config/about.ts, déjà présent) et du composant RaisonDetre, hors de
// ce lot. Au collage : reporter chaque valeur à sa place dans de/ueber-uns.astro.
// Les URL du JSON-LD suivent le slug /de/ueber-uns/.
export const QUI_SOMMES_NOUS_DE = {
  title: "Franck Bardol – Gründer von ScoreMyDataCenter",
  description: "Franck Bardol, Gründer von ScoreMyDataCenter, der unabhängigen Beobachtungsstelle für die gesellschaftliche Akzeptanz von Rechenzentren. An der Schnittstelle von KI-Infrastruktur, Ethik und öffentlicher Entscheidung.",
  tagline: "Unabhängige Beobachtungsstelle",
  jsonLd: {
    organizationDescription: "Unabhängige Beobachtungsstelle für das Akzeptanzrisiko von Rechenzentren: eine Bewertung A–E pro Standort, Quellen, Vertrauensniveau und offene Methode.",
    jobTitle: "Gründer",
    personUrl: "/de/ueber-uns/",
    pageId: "/de/ueber-uns/#page",
    pageUrl: "/de/ueber-uns/",
    pageName: "Über uns – ScoreMyDataCenter",
    inLanguage: "de",
  },
};

// Trois libellés que les pages néerlandaises écrivent en dur dans leur appel de composant
// (one-pager, vidéo). Agent natif, lot L4-bis (`divers.de.json`).
export const DIVERS_DE = {
  onePager: { printButton: "Drucken / PDF", backLabel: "Rechenzentren verstehen" },
  videoTagline: "Unabhängige Beobachtungsstelle",
};
