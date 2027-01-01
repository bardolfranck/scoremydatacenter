// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// États-Unis — 1 718 fiches, le plus gros corpus du site, sur 51 juridictions.
//
// IL N'EXISTE AUCUN PERMIS FÉDÉRAL pour un data center. C'est la commune ou le comté qui
// zone le terrain qui autorise, sous la loi d'examen environnemental de son État quand il
// en a une — et la plupart n'en ont pas. La procédure vit donc PAR ÉTAT, et un État non lu
// ne reçoit aucun bloc : servir une procédure « nationale » reviendrait à l'inventer.
//
// CE QUE CHAQUE ÉTAT PORTE ICI. La loi d'accès aux documents de l'État, et son délai de
// réponse. C'est le levier qui marche dans les deux cas de figure — avant l'autorisation
// pour obtenir le dossier, après la mise en service pour obtenir les prescriptions écrites
// et y confronter l'exploitation. New York porte en plus les trois autres axes (examen
// environnemental SEQRA, audience obligatoire de l'agence de développement, recours
// Article 78), lus au texte le 2026-10-23.
//
// 🔴 LE RÉSULTAT LE PLUS UTILE EST UN NÉGATIF. Dix des trente-huit juridictions lues — Texas,
// Floride, Minnesota, Arizona, Montana, Ohio, Caroline du Nord, Wisconsin, Oklahoma, Dakota du
// Nord — ne fixent AUCUN délai : la loi dit « promptement », ou « dès que possible en pratique »,
// et s'arrête là. Le Texas le définit même en toutes lettres, « aussi vite que possible selon les
// circonstances », ce qui ne se compte pas. Un lecteur de ces États n'attend rien de chiffrable,
// et c'est exactement ce qu'il faut lui dire plutôt que de le laisser croire à une horloge.
//
// L'ÉCART ENTRE LES VINGT-HUIT AUTRES EST D'UN FACTEUR DIX : trois jours ouvrés au Missouri, au
// Kansas et au Colorado ; quatre au Nebraska ; cinq dans huit États ; dix au Massachusetts, en
// Utah, au Dakota du Sud, en Caroline du Sud et au Rhode Island ; quinze au Delaware et à
// Washington DC ; trente au Maryland et au Wyoming.
//
// TROIS FORMES QU'AUCUN AUTRE PAYS DU CORPUS NE PORTE :
//   · Pennsylvanie — le SILENCE vaut décision : passé cinq jours ouvrés sans réponse, la demande
//     est réputée REFUSÉE, ce qui ouvre l'appel au lieu de laisser le demandeur attendre.
//   · Idaho — le délai dépend du DOMICILE du demandeur : trois jours ouvrés pour un résident de
//     l'Idaho, vingt et un jours pour tout le monde d'autre.
//   · Colorado — la prolongation doit être constatée PAR ÉCRIT dans les trois jours initiaux, et
//     ne peut porter le total au-delà de sept jours ouvrés.
// Et deux formes vues en Europe mais pas ailleurs aux États-Unis : le Maine n'impose que
// d'ACCUSER RÉCEPTION sous cinq jours ouvrés, le Connecticut ne chiffre que le REFUS.
//
// 🔴 LA GÉORGIE A DEMANDÉ UN DÉTOUR, ET IL EST NOMMÉ DANS LA CITATION. L'État n'a aucune
// source officielle libre de son code : l'Assemblée générale renvoie vers LexisNexis, qui le
// publie sous contrat et protège l'accès par un CAPTCHA. Mais le procureur général REPRODUIT
// le texte de § 50-18-71 en annexe de son guide officiel — ce n'est pas un commentaire qu'on
// cite, c'est le texte, reproduit par l'autorité qui l'applique. La citation le dit.
//
// 🔴 QUAND L'ÉTAT NE PUBLIE PAS SON CODE, L'AUTORITÉ QUI L'APPLIQUE LE REPRODUIT. Trois
// États n'ont aucune source officielle libre de leur code — Géorgie, Arkansas, Nouveau-
// Mexique. Mais leur procureur général (ou ministère de la Justice) reproduit le TEXTE de la
// loi en annexe de son guide officiel. Ce n'est pas un commentaire qu'on cite : c'est le
// texte, reproduit par l'autorité qui l'applique, et chaque citation nomme ce détour. C'est
// la seule exception admise à la règle « jamais un commentaire », et elle est tenue par la
// provenance explicite, pas par une tolérance.
//
// ⚠️ HUIT JURIDICTIONS MANQUENT (183 fiches), et aucune pour une raison de droit :
//   · Illinois (82) — ilga.gov ne répond plus, racine comprise, même depuis une sortie américaine. Le site semble hors service — c'est le seul des huit qui se réglera tout seul.
//   · Indiana (28) — l'application du code renvoie 404 sur toutes les routes de section ; le manuel officiel du Public Access Counselor date de 2016.
//   · Tennessee (28) — code sous licence privée ; le Comptroller ne publie que des avis et des FAQ, pas le texte.
//   · Kentucky (20) — chapitres à identifiants opaques, liste des sections rendue en JavaScript ; le procureur général ne publie que des décisions.
//   · Alabama (8) — recueil entièrement en JavaScript.
//   · Hawaii (7) — le délai de dix jours ouvrés vient des RÈGLES de l'Office of Information Practices, pas de la loi, et ces règles ne sont pas publiées en texte atteignable.
//   · Mississippi (6) — code sous licence privée ; la commission d'éthique ne cite le texte que dans ses décisions.
//   · Alaska (4) — recueil servi par une application Folio inaccessible.
// Dans chaque cas, ce qui manque est un ACCÈS, pas une lecture : citer un commentaire aurait
// été plus rapide, et c'est exactement l'erreur qui nous a coûté « quatre mois » en France.
//
// ⚠️ LE GÉOBLOCAGE EST LA VRAIE CONTRAINTE, PAS L'OUTIL. La plupart de ces recueils refusent les
// adresses non américaines. Les trente-huit juridictions ci-dessous ont été lues depuis une
// sortie réseau située aux États-Unis, par scripts/procedure_harvest.py : c'est la condition
// matérielle du travail, elle est à reproduire pour les treize restantes.
import type { ProcedureCountry } from "./types";

export const US: ProcedureCountry = {
  country: "US",
  decentralised: true,
  subdivisionKey: "admin_area = nom complet de l'État, p. ex. \"New York\"",
  frame: {
    fr: "Aux États-Unis, aucun permis fédéral ne porte sur un data center : c'est la commune ou le comté qui autorise, sous la loi de son État. Et chaque État a sa propre loi d'accès aux documents — de trois jours ouvrés au Missouri à trente au Maryland et au Wyoming, et aucun délai du tout au Texas.",
    en: "In the United States no federal permit covers a data centre: the town or county authorises it, under its own state's law. And every state has its own public-records law — from three business days in Missouri to thirty in Maryland and Wyoming, and no deadline at all in Texas.",
    nl: "In de Verenigde Staten dekt geen enkele federale vergunning een datacenter: de gemeente of de county verleent de toestemming, onder de wet van de eigen staat. En elke staat heeft zijn eigen openbaarheidswet — van drie werkdagen in Missouri tot dertig in Maryland en Wyoming, en helemaal geen termijn in Texas.",
    de: "In den Vereinigten Staaten betrifft keine Bundesgenehmigung ein Rechenzentrum: Die Gemeinde oder das County genehmigt es, nach dem Recht ihres Bundesstaats. Und jeder Bundesstaat hat sein eigenes Informationszugangsgesetz – von drei Arbeitstagen in Missouri bis zu dreißig in Maryland und Wyoming, und überhaupt keine Frist in Texas.",
    es: "En Estados Unidos, ningún permiso federal se refiere a un centro de datos: autoriza el municipio o el condado, bajo la ley de su estado. Y cada estado tiene su propia ley de acceso a los documentos — de tres días hábiles en Missouri a treinta en Maryland y Wyoming, y ningún plazo en absoluto en Texas.",
  },
  subdivisions: {
    "Arkansas": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : si le document est en cours d'utilisation ou archivé et donc indisponible au moment où un citoyen demande à le consulter, le dépositaire doit le certifier PAR ÉCRIT et fixer une date et une heure dans les trois jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: if the record is in active use or storage and therefore unavailable when a citizen asks to examine it, the custodian must certify that IN WRITING and set a date and hour within three working days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: is het document in gebruik of gearchiveerd en daardoor niet beschikbaar op het moment dat een burger het wil inzien, dan moet de bewaarder dat SCHRIFTELIJK bevestigen en een datum en een uur vastleggen binnen drie werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: Ist das Dokument in Gebrauch oder archiviert und daher in dem Moment nicht verfügbar, in dem ein Bürger es einsehen möchte, muss die verwahrende Stelle dies SCHRIFTLICH bestätigen und innerhalb von drei Arbeitstagen einen Tag und eine Uhrzeit festlegen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: si el documento está en uso o archivado y, por tanto, no disponible en el momento en que un ciudadano pide consultarlo, el depositario debe certificarlo POR ESCRITO y fijar una fecha y una hora dentro de los tres días hábiles.",
          },
          cite: "A.C.A. § 25-19-105(e), reproduit intégralement en annexe du manuel FOIA du procureur général de l'Arkansas (22e éd., 2026)",
          url: "https://media.ark.org/ag/APA-045-2026-FOIA-Handbook-22nd-Edition.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "New Mexico": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : la consultation doit être permise immédiatement ou dès que praticable, et au plus tard quinze jours après la demande écrite. Si elle n'est pas permise sous TROIS jours ouvrés, le dépositaire doit expliquer par écrit quand les documents seront disponibles. Et passé quinze jours sans accès, la demande PEUT ÊTRE RÉPUTÉE REFUSÉE — ce qui ouvre les recours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: inspection must be permitted immediately or as soon as practicable, and no later than fifteen days after the written request. If it is not permitted within THREE business days, the custodian must explain in writing when the records will be available. And after fifteen days without access, the request MAY BE DEEMED DENIED — which opens the remedies.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: inzage moet onmiddellijk worden toegestaan of zodra het kan, en uiterlijk vijftien dagen na het schriftelijke verzoek. Is ze niet binnen DRIE werkdagen toegestaan, dan moet de bewaarder schriftelijk uitleggen wanneer de documenten beschikbaar komen. En na vijftien dagen zonder toegang kan het verzoek GEACHT WORDEN TE ZIJN GEWEIGERD — wat de weg naar beroep opent.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: Die Einsicht ist sofort oder sobald praktisch möglich zu gewähren, spätestens jedoch fünfzehn Tage nach dem schriftlichen Antrag. Wird sie nicht innerhalb von DREI Arbeitstagen gewährt, muss die verwahrende Stelle schriftlich erklären, wann die Dokumente verfügbar sein werden. Und nach fünfzehn Tagen ohne Zugang KANN der Antrag ALS ABGELEHNT GELTEN – was die Rechtsbehelfe eröffnet.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: la consulta debe permitirse inmediatamente o en cuanto sea factible, y a más tardar quince días después de la solicitud escrita. Si no se permite en TRES días hábiles, el depositario debe explicar por escrito cuándo estarán disponibles los documentos. Y pasados quince días sin acceso, la solicitud PUEDE CONSIDERARSE DENEGADA — lo que abre los recursos.",
          },
          cite: "NMSA 1978, § 14-2-8(D) et § 14-2-11(A), reproduits intégralement en annexe du guide IPRA du ministère de la Justice du Nouveau-Mexique (9e éd., 2025)",
          url: "https://nmdoj.gov/wp-content/uploads/NMDOJ-IPRA-Guide-Ninth-Edition-25.03.21.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "Georgia": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite, ou même orale, au titre de la loi d'accès aux documents de l'État. Le délai : trois jours ouvrés au plus. Si une partie seulement des documents est prête, l'administration doit livrer ceux-là dans le délai, et fournir dans ce même délai la description des autres et un calendrier.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a request, written or even oral, under the state's public-records law. The deadline: three business days at most. Where only some records are ready, the agency must produce those within the period, and within that same period give a description of the rest and a timeline.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk, of zelfs mondeling, verzoek op grond van de openbaarheidswet van de staat. De termijn: hoogstens drie werkdagen. Is maar een deel van de documenten klaar, dan moet de overheid dat deel binnen de termijn leveren, en binnen diezelfde termijn een beschrijving van de rest en een tijdschema geven.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen oder sogar mündlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: höchstens drei Arbeitstage. Ist nur ein Teil der Dokumente bereit, muss die Verwaltung diese innerhalb der Frist herausgeben und innerhalb derselben Frist die übrigen beschreiben und einen Zeitplan vorlegen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita, o incluso oral, al amparo de la ley de acceso a los documentos públicos del estado. El plazo: tres días hábiles como máximo. Si solo una parte de los documentos está lista, la administración debe entregar esos dentro del plazo, y facilitar en ese mismo plazo la descripción de los demás y un calendario.",
          },
          cite: "O.C.G.A. § 50-18-71(b)(1)(A), reproduit intégralement en annexe du guide officiel du procureur général de Géorgie",
          url: "https://law.georgia.gov/document/document/citizens-guide-open-government/download",
          verified: "2026-10-24",
        },
      ],
    },
    "Louisiana": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : si le document est immédiatement disponible, il doit être remis SUR-LE-CHAMP. S'il est en cours d'utilisation, le dépositaire doit le certifier par écrit et fixer un jour et une heure dans les trois jours, samedis, dimanches et jours fériés non comptés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: if the record is immediately available it must be handed over ON THE SPOT. If it is in active use, the custodian must certify that in writing and fix a day and hour within three days, excluding Saturdays, Sundays and legal holidays.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: is het document direct beschikbaar, dan moet het METEEN worden overhandigd. Is het in gebruik, dan moet de bewaarder dat schriftelijk bevestigen en een dag en een uur vastleggen binnen drie dagen, zaterdagen, zondagen en feestdagen niet meegeteld.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: Ist das Dokument sofort verfügbar, muss es AUF DER STELLE herausgegeben werden. Ist es in Gebrauch, muss die verwahrende Stelle dies schriftlich bestätigen und innerhalb von drei Tagen einen Tag und eine Uhrzeit festlegen, wobei Samstage, Sonntage und Feiertage nicht mitgezählt werden.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: si el documento está inmediatamente disponible, debe entregarse EN EL ACTO. Si está en uso, el depositario debe certificarlo por escrito y fijar un día y una hora dentro de los tres días, sin contar sábados, domingos ni festivos.",
          },
          cite: "La. R.S. 44:33(B)(1)",
          url: "https://legis.la.gov/Legis/Law.aspx?d=99701",
          verified: "2026-10-24",
        },
      ],
    },
    "New Jersey": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : sept jours ouvrés — quatorze si la demande est faite à des fins commerciales, et sept de plus dans certains cas, l'administration devant alors prévenir du délai supplémentaire dans les sept premiers jours. Délais portés par la réforme de 2024.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: seven business days — fourteen where the request is for a commercial purpose, and seven more in some cases, the custodian having to give notice of the extra time within the first seven days. Deadlines set by the 2024 reform.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: zeven werkdagen — veertien als het verzoek commerciële doelen dient, en in sommige gevallen zeven extra; de overheid moet dat uitstel dan binnen de eerste zeven dagen aankondigen. Termijnen zoals gewijzigd door de hervorming van 2024.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: sieben Arbeitstage – vierzehn, wenn der Antrag zu gewerblichen Zwecken gestellt wird, und in bestimmten Fällen sieben weitere, wobei die Verwaltung die zusätzliche Frist innerhalb der ersten sieben Tage ankündigen muss. Fristen aus der Reform von 2024.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: siete días hábiles — catorce si la solicitud se hace con fines comerciales, y siete más en ciertos casos, debiendo la administración avisar del plazo suplementario dentro de los siete primeros días. Plazos introducidos por la reforma de 2024.",
          },
          cite: "N.J.S.A. 47:1A-5(i)(1), tel que modifié par P.L.2024, c.16",
          url: "https://pub.njleg.state.nj.us/Bills/2024/AL24/16_.HTM",
          verified: "2026-10-24",
        },
      ],
    },
    "Colorado": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : trois jours ouvrés — la loi pose que le « délai raisonnable » est présumé de trois jours ouvrés ou moins. Une prolongation exige des circonstances atténuantes constatées PAR ÉCRIT dans ces trois jours, et ne peut dépasser sept jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: three working days — the statute presumes a “reasonable time” to be three working days or less. An extension needs extenuating circumstances found IN WRITING within those three days, and cannot exceed seven working days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: drie werkdagen — de wet stelt dat de 'redelijke termijn' wordt vermoed drie werkdagen of minder te zijn. Een verlenging vereist verzachtende omstandigheden, SCHRIFTELIJK vastgesteld binnen die drie dagen, en mag zeven werkdagen niet overschrijden.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: drei Arbeitstage – das Gesetz vermutet, dass die „angemessene Frist“ drei Arbeitstage oder weniger beträgt. Eine Verlängerung setzt mildernde Umstände voraus, die innerhalb dieser drei Tage SCHRIFTLICH festgestellt werden, und darf sieben Arbeitstage nicht überschreiten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: tres días hábiles — la ley establece que el «plazo razonable» se presume de tres días hábiles o menos. Una prórroga exige circunstancias atenuantes constatadas POR ESCRITO dentro de esos tres días, y no puede superar los siete días hábiles.",
          },
          cite: "C.R.S. § 24-72-203(3)(b)",
          url: "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2023-title-24.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "Idaho": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : trois jours ouvrés pour un RÉSIDENT de l'Idaho — vingt et un jours pour toute autre personne. Le droit d'accès y dépend du domicile du demandeur.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: three working days for an Idaho RESIDENT — twenty-one days for anyone else. Access here depends on where the requester lives.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: drie werkdagen voor een INWONER van Idaho — eenentwintig dagen voor ieder ander. Het recht op toegang hangt daar af van de woonplaats van de aanvrager.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: drei Arbeitstage für EINWOHNER von Idaho – einundzwanzig Tage für alle anderen Personen. Das Zugangsrecht hängt dort vom Wohnsitz des Antragstellers ab.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: tres días hábiles para un RESIDENTE de Idaho — veintiún días para cualquier otra persona. El derecho de acceso depende allí del domicilio del solicitante.",
          },
          cite: "Idaho Code § 74-103(2)",
          url: "https://legislature.idaho.gov/statutesrules/idstat/Title74/T74CH1/SECT74-103/",
          verified: "2026-10-24",
        },
      ],
    },
    "Massachusetts": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : dix jours ouvrés à compter de la réception de la demande, et sans retard déraisonnable.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: ten business days following receipt of the request, and without unreasonable delay.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: tien werkdagen vanaf de ontvangst van het verzoek, en zonder onredelijke vertraging.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: zehn Arbeitstage ab Eingang des Antrags, und ohne unangemessene Verzögerung.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: diez días hábiles a contar desde la recepción de la solicitud, y sin retraso irrazonable.",
          },
          cite: "M.G.L. c. 66, § 10(a)",
          url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleX/Chapter66/Section10",
          verified: "2026-10-24",
        },
      ],
    },
    "Michigan": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : cinq jours ouvrés pour accorder, refuser, accorder en partie, ou prolonger.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: five business days to grant, deny, partly grant, or extend.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: vijf werkdagen om toe te kennen, te weigeren, deels toe te kennen of te verlengen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: fünf Arbeitstage, um zu gewähren, abzulehnen, teilweise zu gewähren oder zu verlängern.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: cinco días hábiles para conceder, denegar, conceder en parte o prorrogar.",
          },
          cite: "MCL 15.235(2)",
          url: "https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-15-235",
          verified: "2026-10-24",
        },
      ],
    },
    "Nebraska": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : quatre jours ouvrés au plus à compter de la réception effective — avec, dans le même délai, une estimation du coût des copies.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: no more than four business days after actual receipt — with, in the same period, an estimate of the cost of copies.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: hoogstens vier werkdagen vanaf de feitelijke ontvangst — met, binnen dezelfde termijn, een raming van de kopieerkosten.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: höchstens vier Arbeitstage ab dem tatsächlichen Eingang – mit, innerhalb derselben Frist, einer Schätzung der Kopierkosten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: cuatro días hábiles como máximo desde la recepción efectiva — con, en el mismo plazo, una estimación del coste de las copias.",
          },
          cite: "Neb. Rev. Stat. § 84-712(4)",
          url: "https://nebraskalegislature.gov/laws/statutes.php?statute=84-712",
          verified: "2026-10-24",
        },
      ],
    },
    "Nevada": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : au plus tard à la fin du cinquième jour ouvré suivant la demande, écrite ou orale.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: no later than the end of the fifth business day after the request, written or oral.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: uiterlijk aan het einde van de vijfde werkdag na het verzoek, schriftelijk of mondeling.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: spätestens am Ende des fünften Arbeitstags nach dem schriftlichen oder mündlichen Antrag.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: a más tardar al final del quinto día hábil siguiente a la solicitud, escrita u oral.",
          },
          cite: "NRS 239.0107(1)",
          url: "https://www.leg.state.nv.us/NRS/NRS-239.html",
          verified: "2026-10-24",
        },
      ],
    },
    "New Hampshire": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : cinq jours ouvrés pour communiquer le document, le refuser, ou écrire le temps qu'il faudra et pourquoi.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: five business days to make the record available, deny the request, or state in writing how long it will take and why.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: vijf werkdagen om het document te verstrekken, het te weigeren, of op te schrijven hoeveel tijd er nodig is en waarom.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: fünf Arbeitstage, um das Dokument herauszugeben, es zu verweigern oder schriftlich mitzuteilen, wie lange es dauern wird und warum.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: cinco días hábiles para comunicar el documento, denegarlo, o escribir el tiempo que hará falta y por qué.",
          },
          cite: "RSA 91-A:4, IV(b)",
          url: "https://www.gencourt.state.nh.us/rsa/html/VI/91-A/91-A-4.htm",
          verified: "2026-10-24",
        },
      ],
    },
    "North Carolina": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « aussi promptement que possible » — AUCUN nombre de jours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: “as promptly as possible” — NO number of days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'zo snel als mogelijk' — GEEN aantal dagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „so zügig wie möglich“ – KEINE Zahl von Tagen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «con la mayor prontitud posible» — NINGÚN número de días.",
          },
          cite: "N.C.G.S. § 132-6(a)",
          url: "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_132/GS_132-6.html",
          verified: "2026-10-24",
        },
      ],
    },
    "North Dakota": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : les documents sont ouverts « pendant les heures de bureau raisonnables » — la loi ne fixe AUCUN délai de réponse.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: records are open “during reasonable office hours” — the statute sets NO response deadline at all.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: de documenten zijn toegankelijk 'tijdens redelijke kantooruren' — de wet legt GEEN antwoordtermijn vast.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: Die Dokumente sind „während angemessener Bürozeiten“ zugänglich – das Gesetz legt KEINE Antwortfrist fest.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: los documentos están abiertos «durante horas de oficina razonables» — la ley no fija NINGÚN plazo de respuesta.",
          },
          cite: "N.D.C.C. § 44-04-18(1)",
          url: "https://ndlegis.gov/cencode/t44c04.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "Ohio": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « promptement préparés et mis à disposition », aux heures ouvrables raisonnables, les copies étant fournies « dans un délai raisonnable » — AUCUN nombre de jours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: “promptly prepared and made available” at all reasonable times during business hours, copies supplied “within a reasonable period of time” — NO number of days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'prompt klaargemaakt en beschikbaar gesteld', tijdens redelijke kantooruren, met kopieën 'binnen een redelijke termijn' — GEEN aantal dagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „zügig vorbereitet und zur Verfügung gestellt“, zu angemessenen Geschäftszeiten, wobei Kopien „innerhalb einer angemessenen Frist“ geliefert werden – KEINE Zahl von Tagen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «prontamente preparados y puestos a disposición», en horas laborables razonables, y las copias se facilitan «en un plazo razonable» — NINGÚN número de días.",
          },
          cite: "Ohio Rev. Code § 149.43(B)(1)",
          url: "https://codes.ohio.gov/ohio-revised-code/section-149.43",
          verified: "2026-10-24",
        },
      ],
    },
    "Oklahoma": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « un accès prompt et raisonnable » — AUCUN nombre de jours. Un retard ne peut tenir qu'au temps de préparation des documents.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: “prompt, reasonable access” — NO number of days. A delay may only be the time needed to prepare the documents.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'prompte en redelijke toegang' — GEEN aantal dagen. Vertraging mag alleen liggen aan de tijd die het klaarmaken van de documenten vergt.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „zügiger und angemessener Zugang“ – KEINE Zahl von Tagen. Eine Verzögerung darf nur auf der Zeit für die Vorbereitung der Dokumente beruhen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «un acceso pronto y razonable» — NINGÚN número de días. Un retraso solo puede deberse al tiempo de preparación de los documentos.",
          },
          cite: "51 O.S. § 24A.5(6)",
          url: "https://oksenate.gov/sites/default/files/2019-12/os51.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "Oregon": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : cinq jours ouvrés pour accuser réception OU pour répondre complètement — l'administration choisit lequel des deux.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: five business days to acknowledge receipt OR to complete the response — the agency picks which.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: vijf werkdagen om de ontvangst te bevestigen OF om volledig te antwoorden — de overheid kiest welke van de twee.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: fünf Arbeitstage, um den Eingang zu bestätigen ODER um vollständig zu antworten – die Verwaltung wählt, welches von beiden.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: cinco días hábiles para acusar recibo O para responder por completo — la administración elige cuál de los dos.",
          },
          cite: "ORS 192.329(2)",
          url: "https://www.oregonlegislature.gov/bills_laws/ors/ors192.html",
          verified: "2026-10-24",
        },
      ],
    },
    "Pennsylvania": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : cinq jours ouvrés au maximum. Et le silence vaut décision : passé ce délai sans réponse, la demande est RÉPUTÉE REFUSÉE — ce qui ouvre l'appel au lieu de laisser le demandeur attendre.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: five business days at most. And silence is a decision: past that, with no answer, the request is DEEMED DENIED — which opens the appeal instead of leaving the requester waiting.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: hoogstens vijf werkdagen. En zwijgen geldt als besluit: verstrijkt die termijn zonder antwoord, dan wordt het verzoek GEACHT TE ZIJN GEWEIGERD — wat het beroep opent in plaats van de aanvrager te laten wachten.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: höchstens fünf Arbeitstage. Und Schweigen gilt als Entscheidung: Verstreicht diese Frist ohne Antwort, GILT der Antrag ALS ABGELEHNT – was die Anfechtung eröffnet, statt den Antragsteller warten zu lassen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: cinco días hábiles como máximo. Y el silencio vale decisión: pasado ese plazo sin respuesta, la solicitud se CONSIDERA DENEGADA — lo que abre la apelación en lugar de dejar esperar al solicitante.",
          },
          cite: "65 P.S. § 67.901",
          url: "https://www.legis.state.pa.us/WU01/LI/LI/US/HTM/2008/0/0003..HTM",
          verified: "2026-10-24",
        },
      ],
    },
    "Rhode Island": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : dix jours ouvrés ; au-delà, l'administration doit expliquer par écrit, et de façon propre à la demande, le temps supplémentaire qu'il lui faut.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: ten business days; beyond that the body must explain in writing, specifically to that request, why it needs more time.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: tien werkdagen; daarna moet de overheid schriftelijk, en toegespitst op dit verzoek, uitleggen hoeveel extra tijd ze nodig heeft.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: zehn Arbeitstage; darüber hinaus muss die Verwaltung schriftlich und bezogen auf den konkreten Antrag erklären, wie viel zusätzliche Zeit sie benötigt.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: diez días hábiles; más allá, la administración debe explicar por escrito, y de forma propia a la solicitud, el tiempo suplementario que necesita.",
          },
          cite: "R.I. Gen. Laws § 38-2-3(e)",
          url: "https://webserver.rilegislature.gov/Statutes/TITLE38/38-2/38-2-3.HTM",
          verified: "2026-10-24",
        },
      ],
    },
    "Wisconsin": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « dès que possible en pratique et sans retard » — AUCUN nombre de jours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: “as soon as practicable and without delay” — NO number of days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'zodra het praktisch kan en zonder vertraging' — GEEN aantal dagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „sobald praktisch möglich und ohne Verzögerung“ – KEINE Zahl von Tagen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «en cuanto sea factible en la práctica y sin retraso» — NINGÚN número de días.",
          },
          cite: "Wis. Stat. § 19.35(4)(a)",
          url: "https://docs.legis.wisconsin.gov/statutes/statutes/19/ii/35",
          verified: "2026-10-24",
        },
      ],
    },
    "Wyoming": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : trente jours calendaires au plus à compter de la réception accusée ; sept jours ouvrés si l'administration doit signaler qu'elle ne détient pas le document. Un document immédiatement disponible se remet sur-le-champ.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law. The deadline: thirty calendar days at most from acknowledged receipt; seven business days where the entity must say it does not hold the record. A readily available record is released immediately.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: hoogstens dertig kalenderdagen vanaf de bevestigde ontvangst; zeven werkdagen als de overheid moet melden dat ze het document niet heeft. Een direct beschikbaar document wordt meteen overhandigd.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: höchstens dreißig Kalendertage ab dem bestätigten Eingang; sieben Arbeitstage, wenn die Verwaltung mitteilen muss, dass sie das Dokument nicht besitzt. Ein sofort verfügbares Dokument wird auf der Stelle herausgegeben.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: treinta días naturales como máximo desde la recepción acusada; siete días hábiles si la administración debe señalar que no posee el documento. Un documento inmediatamente disponible se entrega en el acto.",
          },
          cite: "W.S. § 16-4-202(b) et (c)",
          url: "https://www.wyoleg.gov/statutes/compress/title16.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "New York": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain (agence chef de file au titre du SEQRA)",
        en: "the town or county that zones the land (lead agency under SEQRA)",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt (leidende instantie onder SEQRA)",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County (federführende Behörde – lead agency – nach SEQRA)",
        es: "el municipio o el condado que zonifica el terreno (agencia líder — lead agency — según la SEQRA)",
      },
      windows: {
        announced: {
          text: {
            fr: "Avant tout dossier : l'aide financière d'une agence de développement industriel (abattement de taxe foncière, PILOT) au-delà de 100 000 $ impose une audience publique — souvent le premier rendez-vous public du projet, et le plus tôt.",
            en: "Before any filing: financial assistance from an industrial development agency (property-tax abatement, PILOT) above $100,000 requires a public hearing — often the project's first public meeting, and the earliest.",
            nl: "Vóór enig dossier: financiële steun van een industrieel ontwikkelingsagentschap (korting op de onroerendgoedbelasting, PILOT) boven 100.000 $ vereist een openbare hoorzitting — vaak de eerste publieke afspraak van het project, en de vroegste.",
            de: "Vor jedem Antrag: Eine finanzielle Förderung durch eine Agentur für industrielle Entwicklung (Grundsteuerermäßigung, PILOT) über 100 000 $ erfordert eine öffentliche Anhörung – oft der erste öffentliche Termin des Projekts, und der früheste.",
            es: "Antes de cualquier expediente: la ayuda financiera de una agencia de desarrollo industrial (bonificación del impuesto sobre bienes inmuebles, PILOT) por encima de 100 000 $ exige una audiencia pública — a menudo la primera cita pública del proyecto, y la más temprana.",
          },
          cite: "N.Y. General Municipal Law § 859-a(2)",
          url: "https://www.nysenate.gov/legislation/laws/GMU/859-A",
          verified: "2026-10-23",
        },
        permitting: {
          text: {
            fr: "L'examen SEQRA est ouvert : les commentaires sur l'étude d'impact (draft EIS) sont reçus pendant trente jours au moins, à compter du dépôt et de la diffusion de l'avis d'achèvement.",
            en: "SEQRA review is open: comments on the draft EIS are accepted for a minimum of thirty days from the first filing and circulation of the notice of completion.",
            nl: "De SEQRA-toetsing is open: opmerkingen op het milieueffectrapport (draft EIS) worden ten minste dertig dagen ontvangen, te rekenen vanaf de indiening en de verspreiding van het bericht van voltooiing.",
            de: "Die SEQRA-Prüfung ist eröffnet: Stellungnahmen zur Umweltverträglichkeitsstudie (draft EIS) werden mindestens dreißig Tage lang entgegengenommen, gerechnet ab Einreichung und Verbreitung der Fertigstellungsmitteilung.",
            es: "El examen SEQRA está abierto: los comentarios sobre el estudio de impacto (draft EIS) se reciben durante treinta días como mínimo, a contar desde la presentación y la difusión del aviso de terminación.",
          },
          cite: "6 NYCRR 617.9(a)(3)",
          url: "https://www.law.cornell.edu/regulations/new-york/6-NYCRR-617.9",
          verified: "2026-10-23",
        },
        operational: {
          text: {
            fr: "Le site fonctionne : les conditions opposables sont celles écrites dans l'autorisation locale. Les obtenir, puis les confronter à l'exploitation, passe par une demande FOIL.",
            en: "The site is running: the enforceable conditions are the ones written into the local approval. Getting them, then holding the operation to them, goes through a FOIL request.",
            nl: "De site draait: de afdwingbare voorwaarden zijn die welke in de lokale vergunning staan. Ze opvragen, en ze dan naast de exploitatie leggen, gaat via een FOIL-verzoek (verzoek om openbaarmaking).",
            de: "Der Standort ist in Betrieb: Verbindlich sind die Auflagen, die in der lokalen Genehmigung stehen. Um sie zu erhalten und dann den Betrieb an ihnen zu messen, ist ein FOIL-Antrag nötig.",
            es: "El emplazamiento funciona: las condiciones exigibles son las escritas en la autorización local. Obtenerlas, y luego confrontarlas con la explotación, pasa por una solicitud FOIL.",
          },
          cite: "N.Y. Public Officers Law § 89(3)(a)",
          url: "https://www.nysenate.gov/legislation/laws/PBO/89",
          verified: "2026-10-23",
        },
      },
      deadlines: [
        {
          text: {
            fr: "Si une audience publique est tenue sur l'étude d'impact, elle s'ouvre entre quinze et soixante jours calendaires après le dépôt de l'avis d'achèvement : la date se surveille, elle ne se demande pas.",
            en: "If a public hearing is held on the draft EIS, it opens no less than 15 and no more than 60 calendar days after the notice of completion is filed: the date is watched for, not requested.",
            nl: "Wordt er een openbare hoorzitting over het milieueffectrapport gehouden, dan opent die tussen vijftien en zestig kalenderdagen na de indiening van het bericht van voltooiing: de datum moet u in de gaten houden, niet aanvragen.",
            de: "Findet eine öffentliche Anhörung zur Umweltverträglichkeitsstudie statt, beginnt sie zwischen fünfzehn und sechzig Kalendertagen nach Einreichung der Fertigstellungsmitteilung: Den Termin muss man beobachten, man kann ihn nicht beantragen.",
            es: "Si se celebra una audiencia pública sobre el estudio de impacto, se abre entre quince y sesenta días naturales después de la presentación del aviso de terminación: la fecha se vigila, no se pide.",
          },
          cite: "6 NYCRR 617.9(a)(4)(ii)",
          url: "https://www.law.cornell.edu/regulations/new-york/6-NYCRR-617.9",
          verified: "2026-10-23",
        },
        {
          text: {
            fr: "L'audience de l'agence de développement industriel doit être annoncée au moins dix jours à l'avance : c'est le préavis minimal pour s'organiser.",
            en: "The industrial development agency's hearing must be noticed at least ten days ahead: that is the minimum warning you get.",
            nl: "De hoorzitting van het industriële ontwikkelingsagentschap moet ten minste tien dagen vooraf worden aangekondigd: dat is de minimale termijn om u te organiseren.",
            de: "Die Anhörung der Agentur für industrielle Entwicklung muss mindestens zehn Tage im Voraus angekündigt werden: Das ist die Mindestfrist, um sich zu organisieren.",
            es: "La audiencia de la agencia de desarrollo industrial debe anunciarse con al menos diez días de antelación: es el preaviso mínimo para organizarse.",
          },
          cite: "N.Y. General Municipal Law § 859-a(3)",
          url: "https://www.nysenate.gov/legislation/laws/GMU/859-A",
          verified: "2026-10-23",
        },
        {
          text: {
            fr: "Contester la décision devant le juge (procédure dite Article 78) : quatre mois à compter du jour où elle devient définitive. Ce délai ne se rattrape pas.",
            en: "Challenging the decision in court (an Article 78 proceeding): four months from the day it becomes final and binding. This one does not come back.",
            nl: "Het besluit aanvechten bij de rechter (de zogeheten Article 78-procedure): vier maanden vanaf de dag waarop het onherroepelijk wordt. Deze termijn is fataal.",
            de: "Die Entscheidung vor Gericht anfechten (sogenanntes Article-78-Verfahren): vier Monate ab dem Tag, an dem sie endgültig wird. Diese Frist lässt sich nicht nachholen.",
            es: "Impugnar la decisión ante el juez (procedimiento llamado Article 78): cuatro meses desde el día en que se vuelve definitiva. Ese plazo no se recupera.",
          },
          cite: "N.Y. CPLR 217(1)",
          url: "https://www.nysenate.gov/legislation/laws/CVP/217",
          verified: "2026-10-23",
        },
      ],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide, étude acoustique — s'obtient par une demande écrite FOIL : l'administration doit agir dans les cinq jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, assistance application, acoustic study — is obtained by a written FOIL request: the agency must act within five business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, steunaanvraag, akoestisch onderzoek — is te verkrijgen met een schriftelijk FOIL-verzoek (verzoek om openbaarmaking): de overheid moet binnen vijf werkdagen handelen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Förderantrag, Lärmgutachten –, erhält man durch einen schriftlichen FOIL-Antrag: Die Verwaltung muss innerhalb von fünf Arbeitstagen tätig werden.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda, estudio acústico — se obtiene mediante una solicitud escrita FOIL: la administración debe actuar dentro de los cinco días hábiles.",
          },
          cite: "N.Y. Public Officers Law § 89(3)(a)",
          url: "https://www.nysenate.gov/legislation/laws/PBO/89",
          verified: "2026-10-23",
        },
        {
          text: {
            fr: "Un refus se conteste : trente jours pour faire appel par écrit auprès du responsable désigné de l'administration.",
            en: "A denial can be contested: thirty days to appeal in writing to the agency's designated appeals officer.",
            nl: "Een weigering valt aan te vechten: dertig dagen om schriftelijk in beroep te gaan bij de daarvoor aangewezen verantwoordelijke van de overheid.",
            de: "Eine Ablehnung lässt sich anfechten: dreißig Tage, um schriftlich Beschwerde bei der zuständigen benannten Stelle der Verwaltung einzulegen.",
            es: "Una denegación se impugna: treinta días para recurrir por escrito ante el responsable designado de la administración.",
          },
          cite: "N.Y. Public Officers Law § 89(4)(a)",
          url: "https://www.nysenate.gov/legislation/laws/PBO/89",
          verified: "2026-10-23",
        },
      ],
    },
    "Arizona": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « promptement » — AUCUN nombre de jours. Un défaut de réponse prompte vaut refus, ce qui ouvre le recours.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The deadline: “promptly” — NO number of days. A failure to respond promptly counts as a denial, which opens the appeal.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'prompt' — GEEN aantal dagen. Het uitblijven van een prompt antwoord geldt als weigering, wat de weg naar beroep opent.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „zügig“ – KEINE Zahl von Tagen. Bleibt eine zügige Antwort aus, gilt dies als Ablehnung, was den Rechtsbehelf eröffnet.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «prontamente» — NINGÚN número de días. La falta de respuesta pronta vale denegación, lo que abre el recurso.",
          },
          cite: "A.R.S. § 39-121.01(D)(1)",
          url: "https://www.azleg.gov/ars/39/00121-01.htm",
          verified: "2026-10-24",
        },
      ],
    },
    "California": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de dix jours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within ten days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen tien dagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von zehn Tagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de diez días.",
          },
          cite: "Cal. Gov. Code § 7922.535(a)",
          url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=7922.535",
          verified: "2026-10-24",
        },
      ],
    },
    "Connecticut": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Un refus doit être notifié PAR ÉCRIT dans les quatre jours ouvrés — dix lorsque la demande porte sur des données nominatives de personnels. Un silence au-delà vaut refus et ouvre le recours.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. A denial must be given IN WRITING within four business days — ten where the request covers personnel data. Silence beyond that counts as a denial and opens the appeal.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. Een weigering moet SCHRIFTELIJK worden meegedeeld binnen vier werkdagen — tien wanneer het verzoek om persoonsgegevens van personeel gaat. Blijft het daarna stil, dan geldt dat als weigering en opent dat het beroep.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Eine Ablehnung muss innerhalb von vier Arbeitstagen SCHRIFTLICH mitgeteilt werden – zehn, wenn der Antrag personenbezogene Personaldaten betrifft. Schweigen darüber hinaus gilt als Ablehnung und eröffnet den Rechtsbehelf.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. Una denegación debe notificarse POR ESCRITO dentro de los cuatro días hábiles — diez cuando la solicitud se refiere a datos nominativos de personal. El silencio más allá vale denegación y abre el recurso.",
          },
          cite: "Conn. Gen. Stat. § 1-206(a)",
          url: "https://www.cga.ct.gov/current/pub/chap_014.htm",
          verified: "2026-10-24",
        },
      ],
    },
    "Delaware": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de quinze jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within fifteen business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen vijftien werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von fünfzehn Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de quince días hábiles.",
          },
          cite: "29 Del. C. § 10003(h)(1)",
          url: "https://delcode.delaware.gov/title29/c100/index.html",
          verified: "2026-10-24",
        },
      ],
    },
    "District of Columbia": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de quinze jours, samedis, dimanches et jours fériés non comptés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within fifteen days, excluding Saturdays, Sundays and legal holidays.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen vijftien dagen, zaterdagen, zondagen en feestdagen niet meegeteld.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von fünfzehn Tagen antworten, wobei Samstage, Sonntage und Feiertage nicht mitgezählt werden.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de quince días, sin contar sábados, domingos ni festivos.",
          },
          cite: "D.C. Code § 2-532(c)(1)",
          url: "https://code.dccouncil.gov/us/dc/council/code/sections/2-532",
          verified: "2026-10-24",
        },
      ],
    },
    "Florida": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « promptement » et « de bonne foi » — AUCUN nombre de jours. Il n'y a pas d'horloge : seule la relance datée fait courir la preuve.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The deadline: “promptly” and “in good faith” — NO number of days. There is no clock: only a dated follow-up builds the record.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'prompt' en 'te goeder trouw' — GEEN aantal dagen. Er loopt geen klok: alleen een gedateerde herinneringsbrief legt bewijs vast.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „zügig“ und „in gutem Glauben“ – KEINE Zahl von Tagen. Es läuft keine Uhr: Nur eine datierte Nachfrage schafft den Nachweis.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «prontamente» y «de buena fe» — NINGÚN número de días. No hay reloj: solo el recordatorio fechado hace correr la prueba.",
          },
          cite: "Fla. Stat. § 119.07(1)(c)",
          url: "https://m.flsenate.gov/Statutes/119.07",
          verified: "2026-10-24",
        },
      ],
    },
    "Iowa": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de vingt jours calendaires au maximum, dix jours ouvrés ordinairement.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within twenty calendar days at most, ten business days ordinarily.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen hoogstens twintig kalenderdagen, gewoonlijk tien werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von höchstens zwanzig Kalendertagen antworten, gewöhnlich zehn Arbeitstagen.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de veinte días naturales como máximo, diez días hábiles ordinariamente.",
          },
          cite: "Iowa Code § 22.8(4)(d)",
          url: "https://www.legis.iowa.gov/docs/code/22.8.pdf",
          verified: "2026-10-24",
        },
      ],
    },
    "Kansas": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de trois jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within three business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen drie werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von drei Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de tres días hábiles.",
          },
          cite: "K.S.A. § 45-218(d)",
          url: "https://ksrevisor.gov/statutes/chapters/ch45/045_002_0018.html",
          verified: "2026-10-24",
        },
      ],
    },
    "Maine": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. L'administration doit ACCUSER RÉCEPTION de la demande dans les cinq jours ouvrés. L'accusé n'est pas la communication : c'est le point de départ, pas l'arrivée.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The agency must ACKNOWLEDGE the request within five working days. The acknowledgement is not the disclosure: it is the start, not the finish.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De overheid moet de ONTVANGST van het verzoek BEVESTIGEN binnen vijf werkdagen. De bevestiging is nog niet de verstrekking: het is het vertrekpunt, niet de aankomst.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Verwaltung muss den EINGANG des Antrags innerhalb von fünf Arbeitstagen BESTÄTIGEN. Die Bestätigung ist nicht die Herausgabe: Sie ist der Ausgangspunkt, nicht das Ziel.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe ACUSAR RECIBO de la solicitud dentro de los cinco días hábiles. El acuse no es la comunicación: es el punto de partida, no la llegada.",
          },
          cite: "1 M.R.S. § 408-A(3)",
          url: "https://legislature.maine.gov/statutes/1/title1sec408-A.html",
          verified: "2026-10-24",
        },
      ],
    },
    "Maryland": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de trente jours.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within thirty days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen dertig dagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von dreißig Tagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de treinta días.",
          },
          cite: "Md. Code, Gen. Prov. § 4-203(a)(1)",
          url: "https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=ggp&section=4-203&enactments=false",
          verified: "2026-10-24",
        },
      ],
    },
    "Minnesota": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « dès que raisonnablement possible » — AUCUN nombre de jours. Il n'y a pas d'horloge : seule la relance datée fait courir la preuve.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The deadline: “as soon as reasonably possible” — NO number of days. There is no clock: only a dated follow-up builds the record.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'zodra redelijkerwijs mogelijk' — GEEN aantal dagen. Er loopt geen klok: alleen een gedateerde herinneringsbrief legt bewijs vast.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „sobald vernünftigerweise möglich“ – KEINE Zahl von Tagen. Es läuft keine Uhr: Nur eine datierte Nachfrage schafft den Nachweis.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «en cuanto sea razonablemente posible» — NINGÚN número de días. No hay reloj: solo el recordatorio fechado hace correr la prueba.",
          },
          cite: "Minn. Stat. § 13.03, subd. 3",
          url: "https://www.revisor.mn.gov/statutes/cite/13.03",
          verified: "2026-10-24",
        },
      ],
    },
    "Missouri": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de trois jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within three business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen drie werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von drei Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de tres días hábiles.",
          },
          cite: "Mo. Rev. Stat. § 610.023.3",
          url: "https://revisor.mo.gov/main/OneSection.aspx?section=610.023",
          verified: "2026-10-24",
        },
      ],
    },
    "Montana": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : le droit d'examiner et de copier toute information publique est posé, mais AUCUN délai de réponse n'est fixé par la loi.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The deadline: the right to examine and copy any public information is stated, but the statute sets NO response deadline.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: het recht om alle publieke informatie in te zien en te kopiëren staat vast, maar de wet legt GEEN antwoordtermijn vast.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: Das Recht, jede öffentliche Information einzusehen und zu kopieren, ist festgeschrieben, aber das Gesetz legt KEINE Antwortfrist fest.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: el derecho a examinar y copiar toda información pública está establecido, pero la ley no fija NINGÚN plazo de respuesta.",
          },
          cite: "MCA § 2-6-1003",
          url: "https://mca.legmt.gov/bills/mca/title_0020/chapter_0060/part_0100/section_0030/0020-0060-0100-0030.html",
          verified: "2026-10-24",
        },
      ],
    },
    "South Carolina": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de dix jours, samedis, dimanches et jours fériés non comptés — vingt pour un document de plus de vingt-quatre mois.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within ten days, excluding Saturdays, Sundays and legal holidays — twenty for a record older than twenty-four months.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen tien dagen, zaterdagen, zondagen en feestdagen niet meegeteld — twintig voor een document ouder dan vierentwintig maanden.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von zehn Tagen antworten, wobei Samstage, Sonntage und Feiertage nicht mitgezählt werden – zwanzig für ein Dokument, das älter als vierundzwanzig Monate ist.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de diez días, sin contar sábados, domingos ni festivos — veinte para un documento de más de veinticuatro meses.",
          },
          cite: "S.C. Code § 30-4-30(C)",
          url: "https://www.scstatehouse.gov/code/t30c004.php",
          verified: "2026-10-24",
        },
      ],
    },
    "South Dakota": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de dix jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within ten business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen tien werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von zehn Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de diez días hábiles.",
          },
          cite: "SDCL § 1-27-37(1)",
          url: "https://sdlegislature.gov/Statutes/1-27-37",
          verified: "2026-10-24",
        },
      ],
    },
    "Texas": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État. Le délai : « promptement », c'est-à-dire « aussi vite que possible selon les circonstances, dans un délai raisonnable, sans retard » — AUCUN nombre de jours. Il n'y a pas d'horloge : seule la relance datée fait courir la preuve.",
            en: "Any record held by the town, the county or the development agency is obtained by a written request under the state's public-records law. The deadline: “promptly”, meaning “as soon as possible under the circumstances, that is, within a reasonable time, without delay” — NO number of days. There is no clock: only a dated follow-up builds the record.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat. De termijn: 'prompt', dat wil zeggen 'zo snel als de omstandigheden toelaten, binnen een redelijke termijn, zonder vertraging' — GEEN aantal dagen. Er loopt geen klok: alleen een gedateerde herinneringsbrief legt bewijs vast.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats. Die Frist: „zügig“, das heißt „so schnell wie unter den Umständen möglich, innerhalb einer angemessenen Frist, ohne Verzögerung“ – KEINE Zahl von Tagen. Es läuft keine Uhr: Nur eine datierte Nachfrage schafft den Nachweis.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. El plazo: «prontamente», es decir, «tan rápido como permitan las circunstancias, en un plazo razonable, sin retraso» — NINGÚN número de días. No hay reloj: solo el recordatorio fechado hace correr la prueba.",
          },
          cite: "Tex. Gov't Code § 552.221(a)",
          url: "https://statutes.capitol.texas.gov/Docs/GV/htm/GV.552.htm",
          verified: "2026-10-24",
        },
      ],
    },
    "Utah": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de dix jours ouvrés — cinq si la demande sert le public plutôt que le demandeur.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within ten business days — five where the request benefits the public rather than the requester.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen tien werkdagen — vijf als het verzoek het publiek dient en niet de aanvrager.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von zehn Arbeitstagen antworten – fünf, wenn der Antrag der Öffentlichkeit und nicht dem Antragsteller dient.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de diez días hábiles — cinco si la solicitud sirve al público y no al solicitante.",
          },
          cite: "Utah Code § 63G-2-204(4)(b)",
          url: "https://le.utah.gov/xcode/Title63G/Chapter2/63G-2-S204.html",
          verified: "2026-10-24",
        },
      ],
    },
    "Vermont": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de trois jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within three business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen drie werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von drei Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de tres días hábiles.",
          },
          cite: "1 V.S.A. § 318(a)(1)",
          url: "https://legislature.vermont.gov/statutes/section/01/005/00318",
          verified: "2026-10-24",
        },
      ],
    },
    "Virginia": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de cinq jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within five working days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen vijf werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von fünf Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de cinco días hábiles.",
          },
          cite: "Va. Code § 2.2-3704(B)",
          url: "https://law.lis.virginia.gov/vacode/title2.2/chapter37/section2.2-3704/",
          verified: "2026-10-24",
        },
      ],
    },
    "Washington": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de cinq jours ouvrés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within five business days.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen vijf werkdagen.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von fünf Arbeitstagen antworten.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de cinco días hábiles.",
          },
          cite: "RCW 42.56.520(1)",
          url: "https://app.leg.wa.gov/RCW/default.aspx?cite=42.56.520",
          verified: "2026-10-24",
        },
      ],
    },
    "West Virginia": {
      authority: {
        fr: "la commune ou le comté qui zone le terrain",
        en: "the town or county that zones the land",
        nl: "de gemeente of de county die de bestemming van de grond bepaalt",
        de: "die für das Zoning des Geländes zuständige Gemeinde bzw. das zuständige County",
        es: "el municipio o el condado que zonifica el terreno",
      },
      windows: {},
      deadlines: [],
      documents: [
        {
          text: {
            fr: "Toute pièce détenue par la commune, le comté ou l'agence de développement — étude d'impact, demande d'aide fiscale, étude acoustique — s'obtient par une demande écrite au titre de la loi d'accès aux documents de l'État : l'administration doit répondre dans un délai de cinq jours, samedis, dimanches et jours fériés non comptés.",
            en: "Any record held by the town, the county or the development agency — impact study, tax-assistance application, acoustic study — is obtained by a written request under the state's public-records law: the agency must respond within five days, excluding Saturdays, Sundays and legal holidays.",
            nl: "Elk stuk in handen van de gemeente, de county of het ontwikkelingsagentschap — milieueffectrapport, aanvraag voor belastingvoordeel, akoestisch onderzoek — is te verkrijgen met een schriftelijk verzoek op grond van de openbaarheidswet van de staat: de overheid moet antwoorden binnen vijf dagen, zaterdagen, zondagen en feestdagen niet meegeteld.",
            de: "Jedes Dokument, das die Gemeinde, das County oder die Wirtschaftsförderungsagentur besitzt – Umweltverträglichkeitsstudie, Antrag auf Steuervergünstigung, Lärmgutachten –, erhält man durch einen schriftlichen Antrag nach dem Informationszugangsgesetz des Bundesstaats: Die Behörde muss innerhalb einer Frist von fünf Tagen antworten, wobei Samstage, Sonntage und Feiertage nicht mitgezählt werden.",
            es: "Todo documento en poder del municipio, del condado o de la agencia de desarrollo — estudio de impacto, solicitud de ayuda fiscal, estudio acústico — se obtiene mediante una solicitud escrita al amparo de la ley de acceso a los documentos públicos del estado. La administración debe responder en un plazo de cinco días, sin contar sábados, domingos ni festivos.",
          },
          cite: "W. Va. Code § 29B-1-3(d)",
          url: "https://code.wvlegislature.gov/29B-1-3/",
          verified: "2026-10-24",
        },
      ],
    },
  },
};
