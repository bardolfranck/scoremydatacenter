// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// SOCLE EUROPÉEN — ce qui est vrai dans les quinze pays de l'Union que nous notons, sans
// avoir à le réécrire quinze fois.
//
// Le droit de l'environnement européen pose trois garanties minimales que chaque État doit
// transposer, et qu'aucune transposition ne peut rogner. Les écrire une fois ici, vérifiées
// sur EUR-Lex, évite le piège de la liste parallèle : un fichier national n'a plus à dire
// que ce que sa transposition AJOUTE — et c'est là que vivent les vrais délais nationaux,
// comme les deux mois français, qui ne figurent dans aucune directive.
//
// ⚠️ Un socle est un PLANCHER, jamais un plafond. Une transposition nationale plus
// protectrice prime ; un fichier national qui dit mieux doit être lu en premier.
// Textes lus sur EUR-Lex le 2026-10-23 (versions consolidées en vigueur).
import type { ProcedureJurisdiction } from "./types";

export const EU: ProcedureJurisdiction = {
  authority: {
    fr: "l'autorité compétente désignée par l'État membre",
    en: "the competent authority designated by the Member State",
    nl: "de door de lidstaat aangewezen bevoegde autoriteit",
    de: "die vom Mitgliedstaat benannte zuständige Behörde",
    es: "la autoridad competente designada por el Estado miembro",
  },
  windows: {
    permitting: {
      text: {
        fr: "Quand une évaluation environnementale est requise, le public concerné dispose d'au moins trente jours pour se prononcer sur le rapport d'évaluation. Ce plancher vaut dans toute l'Union.",
        en: "Where an environmental assessment is required, the public concerned has at least thirty days to comment on the assessment report. That floor applies across the Union.",
        nl: "Wanneer een milieubeoordeling vereist is, heeft het betrokken publiek ten minste dertig dagen om zich over het beoordelingsrapport uit te spreken. Die ondergrens geldt in de hele Unie.",
        de: "Ist eine Umweltverträglichkeitsprüfung erforderlich, hat die betroffene Öffentlichkeit mindestens dreißig Tage Zeit, um zum UVP-Bericht Stellung zu nehmen. Dieser Mindeststandard gilt in der gesamten Union.",
        es: "Cuando se exige una evaluación ambiental, el público interesado dispone de al menos treinta días para pronunciarse sobre el informe de evaluación. Ese mínimo vale en toda la Unión.",
      },
      cite: "Directive 2011/92/UE, art. 6(7) (modifié par la directive 2014/52/UE)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02011L0092-20140515",
      verified: "2026-10-23",
    },
  },
  deadlines: [
    {
      text: {
        fr: "Pour les projets soumis à évaluation environnementale, une fois l'autorisation délivrée ou refusée, son contenu, ses prescriptions et les motifs qui la fondent doivent être rendus publics — y compris la façon dont les observations du public ont été prises en compte.",
        en: "For projects subject to environmental assessment, once consent is granted or refused, its content, its conditions and the reasons behind it must be made public — including how the public's comments were taken into account.",
        nl: "Voor projecten met een milieubeoordeling geldt: zodra de vergunning is verleend of geweigerd, moeten de inhoud, de voorschriften en de motivering openbaar worden gemaakt — met inbegrip van de manier waarop de opmerkingen van het publiek zijn meegewogen.",
        de: "Bei Projekten, die einer Umweltverträglichkeitsprüfung unterliegen, gilt: Sobald die Genehmigung erteilt oder versagt ist, müssen ihr Inhalt, ihre Auflagen und die Gründe, auf denen sie beruht, öffentlich bekannt gemacht werden – einschließlich der Art und Weise, wie die Stellungnahmen der Öffentlichkeit berücksichtigt wurden.",
        es: "Para los proyectos sometidos a evaluación ambiental, una vez concedida o denegada la autorización, su contenido, sus prescripciones y los motivos en que se funda deben hacerse públicos — incluida la manera en que se han tenido en cuenta las observaciones del público.",
      },
      cite: "Directive 2011/92/UE, art. 9(1)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02011L0092-20140515",
      verified: "2026-10-23",
    },
    {
      text: {
        fr: "Pour ces projets, le public concerné qui justifie d'un intérêt suffisant ou d'une atteinte à un droit peut former un recours devant un tribunal pour contester la légalité de la décision, sur le fond comme sur la procédure. Le délai, lui, est fixé par chaque État — c'est la ligne nationale qu'il faut lire.",
        en: "For these projects, members of the public concerned who have a sufficient interest or maintain the impairment of a right may seek review before a court to challenge the decision's legality, on substance and on procedure. The deadline itself is set by each State — that is the national line to read.",
        nl: "Voor deze projecten kan het betrokken publiek dat een voldoende belang heeft of een rechtsaantasting aanvoert, beroep instellen bij een rechter om de rechtmatigheid van het besluit aan te vechten, op de inhoud én op de procedure. De termijn wordt door elke staat zelf bepaald — dat is de nationale lijn die u moet lezen.",
        de: "Bei diesen Projekten können Mitglieder der betroffenen Öffentlichkeit, die ein ausreichendes Interesse haben oder eine Rechtsverletzung geltend machen, die Rechtmäßigkeit der Entscheidung in materieller wie in verfahrensrechtlicher Hinsicht vor Gericht anfechten. Die Frist dafür legt jedoch jeder Staat selbst fest – das ist die nationale Angabe, die man lesen muss.",
        es: "Para esos proyectos, el público interesado que acredite un interés suficiente o la lesión de un derecho puede interponer un recurso ante un tribunal para impugnar la legalidad de la decisión, tanto en el fondo como en el procedimiento. El plazo, en cambio, lo fija cada Estado — es la línea nacional la que hay que leer.",
      },
      cite: "Directive 2011/92/UE, art. 11(1)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02011L0092-20140515",
      verified: "2026-10-23",
    },
  ],
  documents: [
    {
      text: {
        fr: "Toute information environnementale détenue par une autorité publique s'obtient sur simple demande, sans avoir à justifier d'un intérêt, et doit être fournie dans un délai d'un mois — deux si le volume le justifie, l'autorité devant alors le dire avant l'échéance.",
        en: "Any environmental information held by a public authority is available on request, without having to state an interest, and must be supplied within one month — two if the volume warrants it, the authority having to say so before the deadline.",
        nl: "Alle milieu-informatie in handen van een overheidsinstantie is op eenvoudig verzoek te verkrijgen, zonder dat u een belang hoeft aan te tonen, en moet binnen een maand worden geleverd — twee als de omvang dat rechtvaardigt, en dan moet de autoriteit dat vóór de vervaldag zeggen.",
        de: "Jede Umweltinformation, die bei einer Behörde vorhanden ist, erhält man auf einfachen Antrag, ohne ein Interesse geltend machen zu müssen; sie muss innerhalb eines Monats bereitgestellt werden – innerhalb von zwei, wenn der Umfang es rechtfertigt, wobei die Behörde dies vor Fristablauf mitteilen muss.",
        es: "Toda información ambiental en poder de una autoridad pública se obtiene con una simple solicitud, sin tener que justificar un interés, y debe facilitarse en el plazo de un mes — dos si el volumen lo justifica, debiendo la autoridad decirlo antes del vencimiento.",
      },
      cite: "Directive 2003/4/CE, art. 3(1) et 3(2)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32003L0004",
      verified: "2026-10-23",
    },
  ],
};
