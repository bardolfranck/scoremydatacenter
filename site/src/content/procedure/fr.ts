// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// France — the authorisation is national in substance (code de l'environnement),
// instructed by the préfet de département. Not decentralised: the same articles
// apply in the Ain and in the Nord, so one national block covers all 70
// départements of the corpus. The régional agrément (Île-de-France, over
// 5 000 m²) is a filter ON TOP, not a different procedure.
//
// Every claim below was read on Légifrance in the version in force (2026-10-22)
// and is already served on /fr/comprendre — same text, one source.
import type { ProcedureCountry } from "./types";

export const FR: ProcedureCountry = {
  country: "FR",
  decentralised: false,
  national: {
    authority: {
      fr: "le préfet de département, après enquête publique",
      en: "the département préfet, after a public inquiry",
      nl: "de prefect van het departement, na de inspraak",
      de: "der Präfekt des Departements (Vertreter des französischen Staates im Departement), nach einer enquête publique (öffentliches Beteiligungsverfahren)",
    },
    windows: {
      announced: {
        text: {
          fr: "Rien n'est encore déposé : si le projet suppose de céder un terrain communal ou de modifier le plan local d'urbanisme, c'est à ce stade que le conseil municipal — ou, pour le PLU, souvent le conseil intercommunal — en délibère, avant tout dossier.",
          en: "Nothing is filed yet: if the project requires selling municipal land or amending the local land-use plan, this is when the municipal council — or, for the plan, often the intermunicipal council — votes on it, before any application.",
          nl: "Er is nog niets ingediend: als het project de verkoop van gemeentegrond of een wijziging van het lokale bestemmingsplan (PLU) vergt, beslist de gemeenteraad — of, voor het PLU, vaak de intergemeentelijke raad — daar nú over, vóór enig dossier.",
          de: "Noch ist nichts eingereicht: Setzt das Projekt die Veräußerung eines gemeindeeigenen Grundstücks oder eine Änderung des plan local d'urbanisme (PLU, Bebauungsplan) voraus, beschließt der Gemeinderat (conseil municipal) – beim PLU häufig der Rat des Gemeindeverbands (conseil intercommunal) – in diesem Stadium darüber, vor jedem Antrag.",
        },
        cite: "Code général des collectivités territoriales, art. L. 2241-1 ; Code de l'urbanisme, art. L. 153-43",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054141933",
        verified: "2026-12-03",
      },
      permitting: {
        text: {
          fr: "C'est la fenêtre utile : une observation écrite pendant l'enquête publique entre au dossier, et le commissaire enquêteur l'examine dans son rapport, avec les éventuelles réponses du responsable du projet.",
          en: "This is the useful window: a written observation during the public inquiry enters the file, and the inquiry commissioner examines it in the report, together with any responses from the party responsible for the project.",
          nl: "Dit is het nuttige venster: een schriftelijke opmerking tijdens de inspraak komt in het dossier, en de onderzoekscommissaris behandelt ze in zijn rapport, samen met de eventuele antwoorden van de projectverantwoordelijke.",
          de: "Das ist das nützliche Zeitfenster: Eine schriftliche Stellungnahme während der enquête publique (öffentliches Beteiligungsverfahren) wird Teil der Akte, und der commissaire enquêteur (Untersuchungsbeauftragter) prüft sie in seinem Bericht, zusammen mit etwaigen Antworten des Vorhabenträgers (responsable du projet).",
        },
        cite: "Code de l'environnement, art. R. 123-19",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413",
        verified: "2026-12-03",
      },
      operational: {
        text: {
          fr: "Le site fonctionne : reste la réclamation au préfet sur l'insuffisance des prescriptions — bruit, rejets, eau.",
          en: "The site is running: what remains is a claim to the préfet that the operating conditions are insufficient — noise, discharges, water.",
          nl: "De site draait: wat rest is de klacht bij de prefect over ontoereikende voorschriften — geluid, lozingen, water.",
          de: "Der Standort ist in Betrieb: Es bleibt die Beschwerde (réclamation) beim Präfekten wegen unzureichender Auflagen (prescriptions) – Lärm, Einleitungen, Wasser.",
        },
        cite: "Code de l'environnement, art. R. 181-52",
        url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087",
        verified: "2026-10-22",
      },
    },
    deadlines: [
      {
        text: {
          fr: "Après l'autorisation, le recours des tiers est de deux mois à compter de l'affichage et de la publication — et il ne se rattrape pas.",
          en: "Once authorised, third parties have two months from the posting and publication to appeal — and it does not come back.",
          nl: "Na de vergunning hebben derden twee maanden om in beroep te gaan, te rekenen vanaf de aanplakking en de publicatie — en die termijn is fataal.",
          de: "Nach der Genehmigung beträgt die Klagefrist für Dritte zwei Monate ab Aushang und Veröffentlichung – und sie lässt sich nicht nachholen.",
        },
        cite: "Code de l'environnement, art. R. 181-50 (décret n° 2024-423 du 10 mai 2024)",
        url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087",
        verified: "2026-10-22",
      },
      {
        text: {
          fr: "Le recours doit être notifié à l'auteur de la décision et au bénéficiaire dans les quinze jours, sous peine d'irrecevabilité.",
          en: "The appeal must be notified to the issuing authority and to the beneficiary within fifteen days, or it is inadmissible.",
          nl: "Het beroep moet binnen vijftien dagen worden gemeld aan de autoriteit die het besluit nam en aan de begunstigde, op straffe van niet-ontvankelijkheid.",
          de: "Die Klage muss dem Urheber der Entscheidung und dem Begünstigten innerhalb von fünfzehn Tagen mitgeteilt werden, sonst ist sie unzulässig.",
        },
        cite: "Code de l'environnement, art. R. 181-51",
        url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087",
        verified: "2026-10-22",
      },
      {
        text: {
          fr: "Qui achète ou loue après l'affichage de l'autorisation ne peut plus contester les inconvénients qu'elle autorise.",
          en: "Anyone who buys or rents after the authorisation is posted can no longer challenge the nuisances it allows.",
          nl: "Wie koopt of huurt nadat de vergunning is aangeplakt, kan de hinder die ze toestaat niet meer aanvechten.",
          de: "Wer nach dem Aushang der Genehmigung kauft oder mietet, kann die Beeinträchtigungen, die sie zulässt, nicht mehr anfechten.",
        },
        cite: "Code de l'environnement, art. L. 514-6, III",
        url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598",
        verified: "2026-10-22",
      },
    ],
    documents: [
      {
        text: {
          fr: "Le dossier d'enquête — dont l'étude d'impact et l'avis de l'autorité environnementale — est en ligne pendant toute l'enquête, et consultable sur papier dans les lieux fixés à son ouverture.",
          en: "The inquiry file — including the impact assessment and the environmental authority's opinion — is online throughout the inquiry, and can be consulted on paper at the places set when it opens.",
          nl: "Het inspraakdossier — waaronder het milieueffectrapport en het advies van de milieuautoriteit — staat zolang de inspraak loopt online, en is op papier in te zien op de plaatsen die bij de opening worden vastgesteld.",
          de: "Die Unterlagen der enquête publique (öffentliches Beteiligungsverfahren) – darunter der UVP-Bericht (étude d'impact) und die Stellungnahme der Umweltbehörde (autorité environnementale) – sind während der gesamten Dauer des Verfahrens online verfügbar und können in Papierform an den bei seiner Eröffnung festgelegten Orten eingesehen werden.",
        },
        cite: "Code de l'environnement, art. L. 123-12",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038526",
        verified: "2026-12-03",
      },
    ],
  },
};
