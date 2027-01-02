// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// Blocks 2, 4, 5, 6, 7 of the pedagogy section — authored by the methodology
// lead (2026-07-06), every legal claim and figure verified at source before
// integration. Fixes applied at integration:
//  - Fouju ~90 ha (official public consultation) instead of the delivered 87
//  - Fiscalimmo (domain unreachable) replaced by service-public.fr for the
//    CFE/exemptions claim
//  - Légifrance URL for art. L.123-9 corrected (delivered id was a 404)
// Block 5 carries the lawyer-review flag (appeal deadlines) tracked in PLAN.
import { cheminDePage } from "../config/routes";

export interface RichPoint {
  icon?: "energy" | "water" | "land" | "local" | "transparency" | "noise" | "tax";
  lead: string;
  body: string;
}
export interface RichQA {
  q: string;
  a: string;
}
export interface RichLink {
  name: string;
  desc: string;
  url?: string;
}
export interface RichBlock {
  intro?: string;
  inFrance?: string;
  points?: RichPoint[];
  qas?: RichQA[];
  linkGroups?: { title: string; links: RichLink[] }[];
  closing?: string;
  takeaway?: string;
  sources?: { label: string; url: string }[];
}

export const RICH_FR: Record<string, RichBlock> = {
  "why-local": {
    intro:
      "Un data center ne se contente pas d'occuper un terrain : il s'installe dans les réseaux de la commune — l'eau, l'électricité, les routes — et dans son budget. Cinq points concrets.",
    points: [
      {
        icon: "energy",
        lead: "L'électricité.",
        body: "Les grands projets récents demandent 100 à 200 MW, l'équivalent de la consommation électrique de villes comme Le Mans ou Saint-Étienne<sup><a href='#src-why-local-1'>1</a></sup>. Cette puissance passe par le réseau local : postes électriques, lignes, travaux.",
      },
      {
        icon: "water",
        lead: "L'eau.",
        body: "Certaines techniques de refroidissement consomment très peu d'eau, d'autres beaucoup : les data centers d'Amazon ont prélevé environ 9,5 milliards de litres dans le monde en 2025, premier chiffre annuel publié par l'entreprise<sup><a href='#src-why-local-2'>2</a></sup>. Le sujet est pris au sérieux par la loi : depuis mai 2026, un permis de construire peut être refusé en raison de « tensions structurelles sur la ressource en eau » (loi n° 2026-403 du 26 mai 2026, art. 35)<sup><a href='#src-why-local-3'>3</a></sup>.",
      },
      {
        icon: "noise",
        lead: "Le bruit.",
        body: "Le refroidissement fonctionne jour et nuit, et les générateurs de secours sont testés régulièrement. Les niveaux admis sont fixés par les autorisations du site — ils s'écrivent, donc se vérifient. Ce qui est encadré n'est d'ailleurs pas une distance, mais de combien le bruit monte chez le voisin : <a href='/fr/nuisances-data-center/'>comment le bruit d'un projet se mesure, et à quelle distance on peut vivre tranquille</a>.",
      },
      {
        icon: "land",
        lead: "Le foncier et l'emploi.",
        body: "Un méga-projet peut occuper des dizaines d'hectares — environ 90 pour le Campus IA de Fouju<sup><a href='#src-why-local-4'>4</a></sup>. Pour une emprise comparable, une plateforme logistique emploie typiquement 300 à 400 personnes, un data center autour de 15 à 20<sup><a href='#src-why-local-5'>5</a></sup>.",
      },
      {
        icon: "tax",
        lead: "La fiscalité.",
        body: "Le site paie des impôts locaux (taxe foncière, cotisation foncière des entreprises, notamment), répartis entre commune, intercommunalité et autres collectivités — avec des exonérations possibles les premières années<sup><a href='#src-why-local-6'>6</a></sup>. D'où la question à poser : quelles recettes, pour qui, à partir de quand ?",
      },
    ],
    takeaway:
      "Aucun de ces impacts n'est bon ou mauvais en soi : tout dépend du projet, du lieu et de ce qui est écrit dans le dossier. C'est exactement ce que les blocs suivants apprennent à lire.",
    sources: [
      { label: "RTE, « Les data centers en chiffres clés », 2026", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
      { label: "Data Center Dynamics, 2026 (eau AWS)", url: "https://www.datacenterdynamics.com/en/news/amazon-data-centers-used-25bn-gallons-of-water-in-2025/" },
      { label: "Gossement Avocats, loi n° 2026-403, art. 35", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Concertation publique Campus IA", url: "https://www.concertation-campus-ia.fr/fr/comprendre-le-projet" },
      { label: "AFP / Connaissance des énergies, juin 2026 (emplois)", url: "https://www.connaissancedesenergies.org/afp/data-centers-en-ile-de-france-des-installations-energivores-mais-avares-en-emplois-260601" },
      { label: "service-public.fr (CFE, exonérations)", url: "https://entreprendre.service-public.fr/vosdroits/F23547" },
    ],
  },

  "what-makes-good": {
    intro:
      "Il n'existe pas de « bon opérateur » ou de « mauvais opérateur » qui se devinerait à la réputation. Il existe des <strong>choix de projet</strong>, qui se lisent dans le dossier — ou dont l'absence se remarque. En voici six, et où les vérifier.",
    points: [
      {
        lead: "Annoncer tôt.",
        body: "Le projet est présenté publiquement avant le dépôt du permis, pas découvert sur un panneau. Où vérifier : la date de la première communication publique comparée à la date de dépôt.",
      },
      {
        lead: "Écrire les engagements sur l'eau.",
        body: "La technique de refroidissement et la consommation annuelle figurent dans le dossier d'autorisation, pas seulement dans la plaquette. Où vérifier : le dossier consultable en préfecture ou en mairie.",
      },
      {
        lead: "Contractualiser la chaleur.",
        body: "La loi impose d'étudier la valorisation de la chaleur produite (code de l'énergie, art. L.236-2, issu de la loi du 30 avril 2025)<sup><a href='#src-what-makes-good-1'>1</a></sup>. La différence se joue entre une étude de principe et un contrat signé avec un réseau de chaleur, une piscine, des serres. Où vérifier : demander si un contrat existe, et avec qui.",
      },
      {
        lead: "Choisir le terrain qui coûte le moins au territoire.",
        body: "Friche ou terrain déjà artificialisé plutôt que terres agricoles ou espaces naturels. Où vérifier : la nature du terrain, dans l'étude d'impact.",
      },
      {
        lead: "S'engager à publier les données en exploitation.",
        body: "Consommations d'électricité et d'eau, efficacité mesurée — la loi prévoit d'ailleurs une déclaration de performance pour les centres de données (code de l'énergie, art. L.236-1)<sup><a href='#src-what-makes-good-1'>1</a></sup>. Où vérifier : ce que le dossier promet de rendre public, et à quel rythme.",
      },
      {
        lead: "Négocier des bénéfices locaux écrits.",
        body: "Conventions, fonds, aménagements : ce qui est signé engage, ce qui est évoqué en réunion non.",
      },
    ],
    takeaway:
      "Un « bon » projet n'est pas un projet sans impact : c'est un projet dont les impacts sont écrits, chiffrés et vérifiables. Notre grille note exactement cela : ce que le projet choisit, pas seulement ce qu'il subit.",
    sources: [
      { label: "Gossement Avocats, 2026 (code de l'énergie, art. L.236-1 et L.236-2 ; loi n° 2025-391 du 30 avril 2025)", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
    ],
  },

  "your-rights": {
    intro:
      "Un data center n'obtient pas une autorisation, mais plusieurs : un permis de construire, et le plus souvent une autorisation environnementale — le régime ICPE, qui encadre les installations industrielles<sup><a href='#src-your-rights-1'>1</a></sup>. Chacune a son calendrier, et chacune ouvre des droits au public.",
    points: [
      {
        lead: "Avant le dépôt : la concertation.",
        body: "Une concertation préalable, parfois avec un garant nommé par la CNDP (la Commission nationale du débat public), peut se tenir en amont. Attention : depuis un décret du 3 mars 2026, les data centers ne font plus partie des projets à saisine obligatoire de la CNDP<sup><a href='#src-your-rights-2'>2</a></sup> — la tenue d'une concertation dépend donc du porteur du projet ou de l'État. Si elle a lieu, c'est le moment où le projet peut encore changer le plus.",
      },
      {
        lead: "Pendant l'instruction : l'enquête publique.",
        body: "Pour les projets soumis à évaluation environnementale, elle dure au minimum 30 jours (code de l'environnement, art. L.123-9)<sup><a href='#src-your-rights-3'>3</a></sup>. Chacun — habitant ou non de la commune — peut déposer des observations écrites, en mairie ou en ligne. Elles sont versées au dossier, et le commissaire enquêteur les examine dans son rapport, avec les éventuelles réponses du responsable du projet (code de l'environnement, art. R. 123-19)<sup><a href='#src-your-rights-7'>7</a></sup>.",
      },
      {
        lead: "Cas particulier depuis mai 2026.",
        body: "Un data center peut être qualifié par décret de « projet d'intérêt national majeur » : le permis est alors instruit par le préfet, et non par le maire. Même dans ce cas, le permis peut être refusé en raison de « tensions structurelles sur la ressource en eau » (loi n° 2026-403 du 26 mai 2026, art. 35)<sup><a href='#src-your-rights-1'>1</a></sup>.",
      },
      {
        lead: "Après l'autorisation : les recours.",
        // ⚠️ DEUX MOIS, PAS QUATRE. Nous avons publié « quatre mois » jusqu'au 2026-10-22.
        // C'était le délai en vigueur de 2017 à 2024, et la plupart des commentaires en ligne
        // le répètent encore. Le décret n° 2024-423 du 10 mai 2024 l'a ramené à deux mois pour
        // les décisions prises à compter du 1er septembre 2024 (art. R. 181-50 du code de
        // l'environnement, vérifié sur Légifrance). L'erreur allait dans le pire sens : un
        // riverain qui s'y fiait laissait passer son délai et perdait définitivement son
        // recours. Toute reprise de ce chiffre se vérifie sur le texte, jamais sur un article.
        body: "Les délais sont courts, et ils ne se rattrapent pas : deux mois contre un permis de construire à compter du premier jour de son affichage sur le terrain, deux mois également pour les tiers contre une autorisation environnementale, à compter de la dernière formalité accomplie — affichage en mairie ou publication sur le site de la préfecture (art. R. 181-50)<sup><a href='#src-your-rights-4'>4</a></sup>. Un recours contentieux doit en outre être notifié à l'auteur de la décision et au bénéficiaire, sous quinze jours, à peine d'irrecevabilité (art. R. 181-51).",
      },
      {
        lead: "Une fois le site en service : la réclamation.",
        body: "Passé les délais, l'autorisation est définitive — mais ses PRESCRIPTIONS ne le sont pas. Toute personne gênée peut déposer une réclamation auprès du préfet, à compter de la mise en service, pour contester « l'insuffisance ou l'inadaptation des prescriptions » : bruit des groupes froids, essais de groupes électrogènes, rejets, prélèvements d'eau. Le préfet a deux mois pour répondre de façon motivée, son silence vaut refus, et s'il juge la réclamation fondée il impose des prescriptions complémentaires (art. R. 181-52)<sup><a href='#src-your-rights-5'>5</a></sup>. C'est le seul levier qui reste quand la gêne se découvre à l'usage — et c'est le plus ignoré.",
      },
      {
        lead: "Le piège de l'acheteur.",
        body: "Qui achète ou loue un bien près d'une installation classée APRÈS l'affichage de son autorisation ne peut plus contester cette autorisation : la loi le déclare irrecevable (art. L. 514-6, III du code de l'environnement)<sup><a href='#src-your-rights-6'>6</a></sup>. Avant de signer près d'une zone d'activités, il vaut donc la peine de demander en mairie et en préfecture quelles autorisations y sont déjà affichées. La réclamation sur les prescriptions, elle, reste ouverte.",
      },
    ],
    takeaway:
      "Le calendrier fait tout : la même question posée en concertation peut changer le projet, posée après l'autorisation elle ne change plus rien. D'où l'intérêt d'arriver tôt — avec la <a href='#questions'>checklist du bloc 3</a>.",
    sources: [
      { label: "Gossement Avocats, loi n° 2026-403, 2026", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Actu-Environnement, décret du 3 mars 2026 (CNDP)", url: "https://www.actu-environnement.com/ae/news/cndp-projets-saisine-decret-data-centers-eolien-mer-raccordement-lignes-electrique-sous-marines-47625.php4" },
      { label: "Code de l'environnement, art. L.123-9", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038541" },
      // Les trois sources ci-dessous renvoient au TEXTE, pas à un commentaire : c'est un
      // commentaire périmé qui nous avait fait publier « quatre mois » (le délai d'avant le
      // décret n° 2024-423 du 10 mai 2024, que la plupart des articles en ligne répètent encore).
      { label: "Code de l'environnement, art. R. 181-50 — délai de recours des tiers, deux mois (décret n° 2024-423 du 10 mai 2024)", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, art. R. 181-52 — réclamation auprès du préfet à compter de la mise en service", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, art. L. 514-6, III — irrecevabilité des tiers installés après l'affichage", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598" },
      { label: "Code de l'environnement, art. R. 123-19 — rapport du commissaire enquêteur", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413" },
    ],
  },

  "faq-block": {
    qas: [
      // LES QUATRE QUESTIONS TELLES QU'ELLES SONT TAPÉES. Google les remonte comme « autres
      // questions posées » autour des data centers ; la page y répondait déjà, dispersées dans
      // les blocs, sans jamais les poser. Les deux premières sont écrites DU POINT DE VUE de
      // celui qui doute : « pourquoi les gens sont contre » n'est pas une question militante,
      // c'est celle que pose l'élu qui reçoit une pétition et veut comprendre.
      {
        q: "Des data centers se construisent-ils près de chez moi ?",
        a: "Nous publions une note pour chaque site et chaque projet connu, avec ses sources. <a href='/fr/carte/'>Cherchez votre commune sur la carte</a> ou <a href='/fr/classement/'>parcourez le classement</a> : la fiche d'un projet dit ce qu'on sait de sa puissance, de son eau, de son sol et de son voisinage — et ce qu'on ignore. Un projet absent de nos données n'est pas un projet inexistant : il n'a pas encore été rendu public, ou nous ne l'avons pas encore vu.",
      },
      {
        q: "Pourquoi les gens sont-ils contre les data centers ?",
        a: "Rarement par principe. Ce qui revient dans les dossiers et les mobilisations tient à quatre choses concrètes : l'<b>électricité</b> captée sur un réseau déjà contraint, l'<b>eau</b> de refroidissement dans des zones où elle manque, le <b>sol</b> artificialisé pour un bâtiment qui emploie peu, et le <b>bruit</b> continu pour les riverains les plus proches. S'y ajoute un sentiment d'asymétrie : la ressource est locale, la valeur part ailleurs. C'est précisément ce que la note mesure, pilier par pilier — voir <a href='/fr/nuisances-data-center/'>les nuisances</a> pour ce qui se vit depuis la rue.",
      },
      {
        q: "Pourquoi les élus approuvent-ils ces projets ?",
        a: "Parce qu'un data center apporte de la fiscalité locale, des travaux, et parfois un réseau de chaleur ou une fibre. L'emploi, lui, est faible une fois le chantier terminé — c'est un bâtiment plein de machines, pas une usine. La vraie question n'est donc pas « pour ou contre » mais ce que la collectivité obtient en échange, et ce qu'elle écrit dans l'autorisation : les engagements qui ne sont pas inscrits ne sont pas opposables.",
      },
      {
        q: "Que demander quand un data center veut s'installer ?",
        a: "Trois chiffres d'abord, par écrit : la <b>puissance</b> en mégawatts, la <b>consommation d'eau</b> prévue et son mode de refroidissement, la <b>distance aux premières habitations</b>. Puis trois engagements : la récupération de la chaleur, le calendrier de dépôt, et ce qui sera <b>publié</b> une fois le site en service. La <a href='#questions'>checklist du bloc 3</a> tient sur une page, et <a href='#droits'>Droits et calendrier</a> dit à quel moment chaque question peut encore peser.",
      },
      {
        q: "Un panneau d'enquête publique vient d'apparaître près de chez moi.",
        a: "Notez la date de fin : l'enquête dure au minimum 30 jours (voir <a href='#droits'>Droits et calendrier</a>). Vous pouvez déposer une observation écrite, en mairie ou en ligne, même sans habiter la commune. Une observation précise et factuelle pèse plus qu'une pétition de principe : appuyez-vous sur la <a href='#questions'>checklist du bloc 3</a>.",
      },
      {
        q: "Je suis élu, un cabinet vient de m'appeler pour un projet.",
        a: "Rien ne vous oblige à réagir à chaud. Demandez le dossier par écrit, avec trois chiffres : la puissance en mégawatts, la consommation d'eau prévue, le calendrier de dépôt. La <a href='#questions'>checklist du bloc 3</a> tient sur une page — apportez-la en réunion.",
      },
      {
        q: "Le projet est déjà autorisé. C'est trop tard ?",
        a: "Pour attaquer l'autorisation elle-même, oui, passé deux mois (voir <a href='#droits'>Droits et calendrier</a>). Mais l'autorisation définitive ne fige pas ses <b>prescriptions</b> : à compter de la mise en service, chacun peut déposer une réclamation auprès du préfet pour contester leur insuffisance — bruit, rejets, prélèvements d'eau — et le préfet doit répondre de façon motivée sous deux mois (art. R. 181-52). Restent aussi l'instance de suivi et la publication régulière des données d'exploitation promises au dossier.",
      },
      {
        q: "Qui contacter, concrètement ?",
        a: "La mairie ou l'intercommunalité pour l'urbanisme ; la préfecture pour le dossier d'autorisation environnementale ; le commissaire enquêteur pendant l'enquête publique ; et les collectifs déjà actifs près de chez vous (voir <a href='#aller-plus-loin'>Aller plus loin</a>).",
      },
      {
        q: "Comment savoir ce qui existe déjà autour de chez moi ?",
        a: "Les cartes publiques recensent les sites existants et les projets — voir <a href='#aller-plus-loin'>Aller plus loin</a>.",
      },
      {
        q: "Où consulter les données d'un projet ?",
        a: "Chaque fiche de data center affiche la note, et chaque indicateur renvoie à sa source publique par un lien cliquable (données ouvertes RTE, INSEE, avis d'autorité environnementale, décisions de justice…) : tout est revérifiable. Chaque source est publiée par son lien et sa date ; notre copie archivée reste interne. Les articles de presse sont liés, jamais recopiés. Ni la note ni sa justification ne sont jamais payantes.",
      },
    ],
  },

  "read-more": {
    intro: "Pour creuser le sujet, des ressources ouvertes et gratuites — les mêmes que nous utilisons.",
    linkGroups: [
      {
        title: "Cartes et recensements",
        links: [
          { name: "DCWatch (Hubblo)", desc: "commun numérique de l'empreinte des data centers (PUE, WUE, CUE, surface, eau), données ODbL téléchargeables — carte : datacenters.hubblo.org", url: "https://dcwatch.hubblo.org" },
          { name: "Le nuage était sous nos pieds", desc: "carte participative des sites, projets et mobilisations en France, tenue par un collectif marseillais", url: "https://lenuageetaitsousnospieds.org" },
          { name: "Data Center Watch", desc: "suivi de la contestation des projets aux États-Unis", url: "https://www.datacenterwatch.org" },
        ],
      },
      {
        title: "Chiffres de référence",
        links: [
          { name: "RTE, « Les data centers en chiffres clés »", desc: "le panorama officiel français — puissances, raccordements, projections (mis à jour en 2026)", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
          { name: "ADEME, « Prospective des consommations des data centers 2024-2060 »", desc: "les scénarios français à long terme", url: "https://librairie.ademe.fr/energies/8910-prospective-d-evolution-des-consommations-des-data-centers-a-court-moyen-et-long-terme-de-2024-a-2060.html" },
          { name: "AIE, « Energy and AI »", desc: "les data centers dans le système électrique mondial (2025, en anglais)", url: "https://www.iea.org/reports/energy-and-ai" },
        ],
      },
      {
        title: "Comprendre vos droits",
        links: [
          { name: "CNDP — debatpublic.fr", desc: "la participation du public, mode d'emploi", url: "https://www.debatpublic.fr" },
          { name: "Géorisques", desc: "retrouver les installations classées (ICPE) autour de chez vous", url: "https://www.georisques.gouv.fr" },
          { name: "Gossement Avocats (blog)", desc: "analyses juridiques à jour du droit des data centers", url: "https://www.gossement-avocats.com/blog/" },
        ],
      },
    ],
    closing:
      "Et pour comparer les projets entre eux : notre <a href='/fr/carte/'>carte</a>, notre <a href='/fr/classement/'>classement</a> et la <a href='/fr/#method'>méthode complète</a> — c'est tout l'objet de ce site.",
  },
};

export const RICH_EN: Record<string, RichBlock> = {
  "why-local": {
    intro:
      "A data center does not just occupy a plot: it settles into the municipality's networks — water, electricity, roads — and into its budget. Five concrete points.",
    points: [
      {
        icon: "energy",
        lead: "Electricity.",
        body: "Recent large projects request 100 to 200 MW, the equivalent of the electricity consumption of cities like Le Mans or Saint-Étienne<sup><a href='#src-why-local-1'>1</a></sup>. That power flows through the local grid: substations, lines, works.",
      },
      {
        icon: "water",
        lead: "Water.",
        body: "Some cooling techniques use very little water, others a lot: Amazon's data centers withdrew about 9.5 billion liters worldwide in 2025, the first annual figure the company has published<sup><a href='#src-why-local-2'>2</a></sup>. The law takes the matter seriously: since May 2026, a building permit can be refused in France over “structural tensions on the water resource” (law no. 2026-403 of May 26, 2026, art. 35)<sup><a href='#src-why-local-3'>3</a></sup>.",
      },
      {
        icon: "noise",
        lead: "Noise.",
        body: "Cooling runs day and night, and backup generators are tested regularly. Permitted levels are set by the site's authorizations — they are written down, so they can be checked. What is regulated is not a distance but how much the noise rises at the neighbour's: <a href='/data-center-nuisances/'>how a project's noise is assessed, and how far away is far enough</a>.",
      },
      {
        icon: "land",
        lead: "Land and jobs.",
        body: "A mega-project can occupy dozens of hectares — about 90 for the Fouju AI Campus<sup><a href='#src-why-local-4'>4</a></sup>. For a comparable footprint, a logistics platform typically employs 300 to 400 people, a data center around 15 to 20<sup><a href='#src-why-local-5'>5</a></sup>.",
      },
      {
        icon: "tax",
        lead: "Tax revenue.",
        body: "The site pays local taxes (property tax and the local business levy, among others), split between the municipality, the inter-municipal body and other authorities — with possible exemptions in the first years<sup><a href='#src-why-local-6'>6</a></sup>. Hence the question to ask: what revenue, for whom, starting when?",
      },
    ],
    takeaway:
      "None of these impacts is good or bad in itself: it all depends on the project, the place, and what is written in the filing. That is exactly what the next blocks teach you to read.",
    sources: [
      { label: "RTE, “Data centers in key figures”, 2026", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
      { label: "Data Center Dynamics, 2026 (AWS water)", url: "https://www.datacenterdynamics.com/en/news/amazon-data-centers-used-25bn-gallons-of-water-in-2025/" },
      { label: "Gossement Avocats, law no. 2026-403, art. 35", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Campus IA public consultation", url: "https://www.concertation-campus-ia.fr/fr/comprendre-le-projet" },
      { label: "AFP / Connaissance des énergies, June 2026 (jobs)", url: "https://www.connaissancedesenergies.org/afp/data-centers-en-ile-de-france-des-installations-energivores-mais-avares-en-emplois-260601" },
      { label: "service-public.fr (CFE, exemptions)", url: "https://entreprendre.service-public.fr/vosdroits/F23547" },
    ],
  },

  "what-makes-good": {
    intro:
      "There is no “good operator” or “bad operator” to be guessed from reputation. There are <strong>project choices</strong>, which can be read in the filing — or whose absence is telling. Here are six, and where to check them.",
    points: [
      {
        lead: "Announce early.",
        body: "The project is presented publicly before the permit is filed, not discovered on a notice board. Where to check: the date of the first public communication against the filing date.",
      },
      {
        lead: "Put water commitments in writing.",
        body: "The cooling technique and annual consumption are in the permitting documents, not only in the brochure. Where to check: the permitting file, available from the local authority.",
      },
      {
        lead: "Put heat recovery under contract.",
        body: "The difference lies between a paper study and a signed contract with a heat network, a swimming pool, greenhouses. Where to check: ask whether a contract exists, and with whom.",
      },
      {
        lead: "Pick the land that costs the territory least.",
        body: "Brownfield or already-artificialized land rather than farmland or natural areas. Where to check: the nature of the land, in the impact study.",
      },
      {
        lead: "Commit to publishing operating data.",
        body: "Electricity and water consumption, measured efficiency. Where to check: what the permitting documents promise to make public, and how often.",
      },
      {
        lead: "Negotiate written local benefits.",
        body: "Agreements, funds, facilities: what is signed binds; what is mentioned in a meeting does not.",
      },
    ],
    inFrance:
      "The law backs two of these levers: operators must study reusing the heat produced (energy code, art. L.236-2, from the law of April 30, 2025) and file a performance declaration for data centers (energy code, art. L.236-1)<sup><a href='#src-what-makes-good-1'>1</a></sup>.",
    takeaway:
      "A “good” project is not a project without impacts: it is a project whose impacts are written, quantified and verifiable. Our grid scores exactly that: what the project chooses, not only what it endures.",
    sources: [
      { label: "Gossement Avocats, 2026 (energy code, art. L.236-1 and L.236-2; law no. 2025-391 of April 30, 2025)", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
    ],
  },

  "your-rights": {
    intro:
      "A data center does not get one authorization but several: a building permit and, most often, an environmental authorization — the French ICPE regime, which governs industrial installations<sup><a href='#src-your-rights-1'>1</a></sup>. Each has its calendar, and each opens rights to the public.",
    points: [
      {
        lead: "Before filing: the public consultation.",
        body: "A prior consultation, sometimes with a guarantor appointed by the CNDP (France's national commission for public debate), may be held upstream. Note: since a decree of March 3, 2026, data centers are no longer among the projects requiring mandatory CNDP referral<sup><a href='#src-your-rights-2'>2</a></sup> — whether a consultation happens now depends on the developer or the State. When it does happen, it is the moment the project can still change the most.",
      },
      {
        lead: "During review: the public inquiry.",
        body: "For projects subject to environmental assessment it lasts at least 30 days (environment code, art. L.123-9)<sup><a href='#src-your-rights-3'>3</a></sup>. Anyone — resident of the municipality or not — can file written observations, at the town hall or online. They join the file, and the inquiry commissioner examines them in the report, together with any replies from the project developer (environment code, art. R. 123-19)<sup><a href='#src-your-rights-7'>7</a></sup>.",
      },
      {
        lead: "A special case since May 2026.",
        body: "A data center can be designated by decree a “project of major national interest”: the permit is then processed by the préfet, not the mayor. Even then, the permit can be refused over “structural tensions on the water resource” (law no. 2026-403 of May 26, 2026, art. 35)<sup><a href='#src-your-rights-1'>1</a></sup>.",
      },
      {
        lead: "After authorization: appeals.",
        // ⚠️ TWO months, not four. We published "four" until 2026-10-22 — the figure in force
        // from 2017 to 2024, which most online commentary still repeats. Decree no. 2024-423
        // of 10 May 2024 cut it to two months for decisions taken from 1 September 2024
        // (art. R. 181-50, checked on Légifrance). The error ran the worst way: a resident
        // relying on it let the window close and lost the appeal for good.
        body: "Deadlines are short, and they cannot be recovered: two months against a building permit from the first day it is posted on site, two months as well for third parties against an environmental authorization, counted from the last formality completed — posting at the town hall or publication on the prefecture's website (art. R. 181-50)<sup><a href='#src-your-rights-4'>4</a></sup>. A court appeal must also be notified to the author of the decision and to its beneficiary within fifteen days, or it is inadmissible (art. R. 181-51).",
      },
      {
        lead: "Once the site is running: the claim.",
        body: "Past the deadlines the authorization is final — but its PRESCRIPTIONS are not. Anyone affected can file a claim with the préfet, from the moment the site enters service, contesting the “insufficiency or inadequacy of the prescriptions”: noise from the chillers, generator tests, discharges, water abstraction. The préfet has two months to answer with reasons, silence counts as refusal, and where the claim is well founded he sets additional prescriptions (art. R. 181-52)<sup><a href='#src-your-rights-5'>5</a></sup>. It is the only lever left when the nuisance is discovered in use — and the most overlooked.",
      },
      {
        lead: "The buyer's trap.",
        body: "Anyone who buys or rents near a classified installation AFTER its authorization has been posted can no longer contest that authorization: the law rules them inadmissible (art. L. 514-6, III of the environment code)<sup><a href='#src-your-rights-6'>6</a></sup>. Before signing near an industrial zone, it is worth asking the town hall and the prefecture which authorizations are already posted there. The claim about prescriptions, however, stays open.",
      },
    ],
    takeaway:
      "The calendar is everything: the same question asked during the consultation can change the project; asked after authorization, it changes nothing. Hence the point of arriving early — with the <a href='#questions'>block-3 checklist</a>.",
    sources: [
      { label: "Gossement Avocats, law no. 2026-403, 2026", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Actu-Environnement, decree of March 3, 2026 (CNDP)", url: "https://www.actu-environnement.com/ae/news/cndp-projets-saisine-decret-data-centers-eolien-mer-raccordement-lignes-electrique-sous-marines-47625.php4" },
      { label: "Environment code, art. L.123-9", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038541" },
      // These three point at the TEXT, not at commentary: it was outdated commentary that had
      // us publish "four months" (the figure before decree no. 2024-423 of 10 May 2024).
      { label: "Environment code, art. R. 181-50 — third-party appeal window, two months (decree no. 2024-423 of 10 May 2024)", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Environment code, art. R. 181-52 — claim to the préfet from entry into service", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Environment code, art. L. 514-6, III — third parties settling after the posting are inadmissible", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598" },
      { label: "Environment code, art. R. 123-19 — inquiry commissioner's report", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413" },
    ],
  },

  "faq-block": {
    qas: [
      {
        q: "Are any data centers being built near me?",
        a: "We publish a grade for every known site and project, with its sources. <a href='/map/'>Search for your town on the map</a> or <a href='/ranking/'>browse the ranking</a>: a project's page says what is known about its power, its water, its land and its surroundings — and what is not. A project missing from our data is not a project that does not exist: it has not been made public yet, or we have not seen it yet.",
      },
      {
        q: "Why are people against data centers?",
        a: "Rarely on principle. What recurs in the files and in local campaigns comes down to four concrete things: <b>electricity</b> drawn from an already constrained grid, cooling <b>water</b> in areas that lack it, <b>land</b> sealed for a building that employs few people, and continuous <b>noise</b> for the closest neighbours. Added to that is a sense of asymmetry: the resource is local, the value leaves. That is exactly what the grade measures, pillar by pillar — see <a href='/data-center-nuisances/'>nuisances</a> for what is lived from the street.",
      },
      {
        q: "Why do city councils approve data centers?",
        a: "Because a data center brings local tax revenue, construction work, and sometimes a heat network or fibre. Employment, once the site is built, is low — it is a building full of machines, not a factory. So the real question is not “for or against” but what the community gets in exchange, and what it writes into the authorization: commitments that are not written down cannot be enforced.",
      },
      {
        q: "What should we ask when a data center wants to come to town?",
        a: "Three figures first, in writing: <b>power</b> in megawatts, planned <b>water consumption</b> and the cooling method, and the <b>distance to the nearest dwellings</b>. Then three commitments: heat recovery, the filing calendar, and what will be <b>published</b> once the site is running. The <a href='#questions'>block-3 checklist</a> fits on one page, and <a href='#rights'>Rights and timeline</a> says when each question can still carry weight.",
      },
      {
        q: "A public-inquiry notice just appeared near my home.",
        a: "Note the end date: the inquiry lasts at least 30 days (see <a href='#rights'>Rights and timeline</a>). You can file a written observation, at the town hall or online, even if you do not live in the municipality. A precise, factual observation carries more weight than a petition of principle: lean on the <a href='#questions'>block-3 checklist</a>.",
      },
      {
        q: "I am a local official; a firm just called me about a project.",
        a: "Nothing obliges you to react on the spot. Ask for the file in writing, with three figures: power in megawatts, planned water consumption, filing calendar. The <a href='#questions'>block-3 checklist</a> fits on one page — bring it to the meeting.",
      },
      {
        q: "The project is already authorized. Is it too late?",
        a: "To attack the authorization itself, yes, past two months (see <a href='#rights'>Rights and timeline</a>). But a final authorization does not freeze its <b>prescriptions</b>: from the moment the site enters service, anyone can file a claim with the préfet contesting their insufficiency — noise, discharges, water abstraction — and the préfet must answer with reasons within two months (art. R. 181-52). Also left: asking for a monitoring body, and for regular publication of the operating data promised in the filing.",
      },
      {
        q: "Whom to contact, concretely?",
        a: "The town hall or inter-municipal body for planning; the prefecture for the environmental authorization file; the inquiry commissioner during the public inquiry; and the groups already active near you (see <a href='#further'>Going further</a>).",
      },
      {
        q: "How do I know what already exists around me?",
        a: "Public maps list existing sites and projects — see <a href='#further'>Going further</a>.",
      },
      {
        q: "Where can I consult a project's data?",
        a: "Every data-center page shows the score, and each indicator links to its public source (open data from RTE, INSEE, environmental-authority opinions, court decisions…): all of it is re-checkable. Each source is published as its link and its date; our archived copy stays internal. Press articles are linked, never reproduced. Neither the score nor its justification is ever behind a paywall.",
      },
    ],
  },

  "read-more": {
    intro: "To dig deeper, open and free resources — the same ones we use.",
    linkGroups: [
      {
        title: "Maps and inventories",
        links: [
          { name: "DCWatch (Hubblo)", desc: "digital common for data centre footprints (PUE, WUE, CUE, land, water), downloadable ODbL data — map: datacenters.hubblo.org", url: "https://dcwatch.hubblo.org" },
          { name: "Le nuage était sous nos pieds", desc: "participatory map of sites, projects and mobilizations in France, maintained by a Marseille collective", url: "https://lenuageetaitsousnospieds.org" },
          { name: "Data Center Watch", desc: "tracking of project opposition in the United States", url: "https://www.datacenterwatch.org" },
        ],
      },
      {
        title: "Reference figures",
        links: [
          { name: "RTE, “Data centers in key figures”", desc: "the official French panorama — power, connections, projections (updated 2026)", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
          { name: "ADEME, “Data center consumption outlook 2024-2060”", desc: "the French long-term scenarios", url: "https://librairie.ademe.fr/energies/8910-prospective-d-evolution-des-consommations-des-data-centers-a-court-moyen-et-long-terme-de-2024-a-2060.html" },
          { name: "IEA, “Energy and AI”", desc: "data centers in the world's power system (2025)", url: "https://www.iea.org/reports/energy-and-ai" },
        ],
      },
      {
        title: "Understanding your rights",
        links: [
          { name: "CNDP — debatpublic.fr", desc: "public participation, how it works", url: "https://www.debatpublic.fr" },
          { name: "Géorisques", desc: "find the classified industrial installations (ICPE) around you", url: "https://www.georisques.gouv.fr" },
          { name: "Gossement Avocats (blog)", desc: "up-to-date legal analysis of data center law", url: "https://www.gossement-avocats.com/blog/" },
        ],
      },
    ],
    closing:
      "And to compare projects with each other: our <a href='/fr/carte/'>map</a>, our <a href='/fr/classement/'>ranking</a> and the <a href='/#method'>full method</a> — that is what this site is for.",
  },
};

// ── NÉERLANDAIS — rédigé après la passe native (registre étalonné), indexé sur les
// IDENTIFIANTS STABLES du découplage ancre/clé (jamais sur les ancres de langue).
// Structure calquée sur RICH_EN (lecteur hors de France : bloc `inFrance` séparé,
// institutions françaises nommées et glosées). Chiffres et articles de loi = ceux du
// FR, vérifiés à la source (délai de recours : DEUX mois, R. 181-50, décret 2024-423).
export const RICH_NL: Record<string, RichBlock> = {
  "why-local": {
    intro:
      "Een datacenter neemt niet alleen een terrein in beslag: het nestelt zich in de netten van de gemeente — water, elektriciteit, wegen — en in haar begroting. Vijf concrete punten.",
    points: [
      {
        icon: "energy",
        lead: "De elektriciteit.",
        body: "Recente grote projecten vragen 100 tot 200 MW, het elektriciteitsverbruik van steden als Le Mans of Saint-Étienne<sup><a href='#src-why-local-1'>1</a></sup>. Dat vermogen loopt via het lokale net: onderstations, lijnen, werkzaamheden.",
      },
      {
        icon: "water",
        lead: "Het water.",
        body: "Sommige koeltechnieken verbruiken heel weinig water, andere veel: de datacenters van Amazon onttrokken in 2025 wereldwijd zo'n 9,5 miljard liter — de eerste jaaropgave die het bedrijf publiceert<sup><a href='#src-why-local-2'>2</a></sup>. De wet neemt het onderwerp serieus: sinds mei 2026 kan in Frankrijk een bouwvergunning worden geweigerd wegens ‘structurele spanningen op de watervoorraad’ (wet nr. 2026-403 van 26 mei 2026, art. 35)<sup><a href='#src-why-local-3'>3</a></sup>.",
      },
      {
        icon: "noise",
        lead: "Het geluid.",
        body: "De koeling draait dag en nacht, en de noodstroomaggregaten worden regelmatig getest. De toegestane niveaus staan in de vergunningen van de site — ze staan op papier, dus ze zijn te controleren. Wat vastligt is trouwens geen afstand, maar hoeveel het geluid bij de buren toeneemt: <a href='/nl/hinder-datacenter/'>hoe het geluid van een project wordt beoordeeld, en op welke afstand u rustig woont</a>.",
      },
      {
        icon: "land",
        lead: "De grond en de banen.",
        body: "Een megaproject kan tientallen hectaren beslaan — ongeveer 90 voor de Campus IA in Fouju<sup><a href='#src-why-local-4'>4</a></sup>. Op een vergelijkbaar terrein werken bij een logistiek platform doorgaans 300 tot 400 mensen, bij een datacenter zo'n 15 tot 20<sup><a href='#src-why-local-5'>5</a></sup>.",
      },
      {
        icon: "tax",
        lead: "De belastingen.",
        body: "De site betaalt lokale belastingen (onder meer onroerendgoedbelasting en de Franse bedrijvenheffing CFE), verdeeld over gemeente, intergemeentelijk verband en andere overheden — met mogelijke vrijstellingen in de eerste jaren<sup><a href='#src-why-local-6'>6</a></sup>. Vandaar de vraag: welke inkomsten, voor wie, vanaf wanneer?",
      },
    ],
    takeaway:
      "Geen van deze effecten is op zichzelf goed of slecht: alles hangt af van het project, de plek en wat er in het dossier staat. Precies dat leren de volgende blokken u lezen.",
    sources: [
      { label: "RTE, « Les data centers en chiffres clés », 2026", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
      { label: "Data Center Dynamics, 2026 (AWS-water)", url: "https://www.datacenterdynamics.com/en/news/amazon-data-centers-used-25bn-gallons-of-water-in-2025/" },
      { label: "Gossement Avocats, wet nr. 2026-403, art. 35", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Publiek overleg Campus IA", url: "https://www.concertation-campus-ia.fr/fr/comprendre-le-projet" },
      { label: "AFP / Connaissance des énergies, juni 2026 (banen)", url: "https://www.connaissancedesenergies.org/afp/data-centers-en-ile-de-france-des-installations-energivores-mais-avares-en-emplois-260601" },
      { label: "service-public.fr (CFE, vrijstellingen)", url: "https://entreprendre.service-public.fr/vosdroits/F23547" },
    ],
  },

  "what-makes-good": {
    intro:
      "Er bestaat geen ‘goede exploitant’ of ‘slechte exploitant’ die zich aan reputatie laat raden. Er bestaan <strong>projectkeuzes</strong>, die in het dossier te lezen zijn — of waarvan de afwezigheid opvalt. Hier zijn er zes, en waar u ze controleert.",
    points: [
      {
        lead: "Vroeg aankondigen.",
        body: "Het project wordt publiek gepresenteerd vóór de vergunningsaanvraag wordt ingediend, niet ontdekt op een aanplakbord. Waar te controleren: de datum van de eerste publieke communicatie naast de indieningsdatum.",
      },
      {
        lead: "De watertoezeggingen op papier zetten.",
        body: "De koeltechniek en het jaarverbruik staan in het vergunningsdossier, niet alleen in de folder. Waar te controleren: het dossier, in te zien op de prefectuur of het gemeentehuis.",
      },
      {
        lead: "De warmte contracteren.",
        body: "Het verschil zit tussen een papieren studie en een getekend contract met een warmtenet, een zwembad, kassen. Waar te controleren: vraag of er een contract bestaat, en met wie.",
      },
      {
        lead: "De grond kiezen die het gebied het minst kost.",
        body: "Brownfield of al verharde grond in plaats van landbouwgrond of natuur. Waar te controleren: de aard van het terrein, in het milieueffectrapport (MER).",
      },
      {
        lead: "Zich verbinden tot publicatie van de exploitatiegegevens.",
        body: "Elektriciteits- en waterverbruik, gemeten efficiëntie. Waar te controleren: wat het dossier belooft openbaar te maken, en hoe vaak.",
      },
      {
        lead: "Schriftelijke lokale voordelen bedingen.",
        body: "Overeenkomsten, fondsen, voorzieningen: wat getekend is, bindt; wat in een vergadering wordt genoemd niet.",
      },
    ],
    inFrance:
      "De wet schraagt twee van deze hefbomen: exploitanten moeten het hergebruik van de geproduceerde warmte onderzoeken (Franse energiewet, art. L.236-2, uit de wet van 30 april 2025) en voor datacenters een prestatieverklaring indienen (art. L.236-1)<sup><a href='#src-what-makes-good-1'>1</a></sup>.",
    takeaway:
      "Een ‘goed’ project is geen project zonder effecten: het is een project waarvan de effecten op papier staan, in getallen zijn uitgedrukt en controleerbaar zijn. Onze meetlat beoordeelt precies dat: wat het project kiest, niet alleen wat het ondergaat.",
    sources: [
      { label: "Gossement Avocats, 2026 (Franse energiewet, art. L.236-1 en L.236-2; wet nr. 2025-391 van 30 april 2025)", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
    ],
  },

  "your-rights": {
    intro:
      "Een datacenter krijgt in Frankrijk niet één vergunning maar meerdere: een bouwvergunning en meestal een milieuvergunning — het ICPE-regime, waar de industriële installaties onder vallen<sup><a href='#src-your-rights-1'>1</a></sup>. Elk heeft zijn eigen tijdpad, en elk opent rechten voor het publiek.",
    points: [
      {
        lead: "Vóór de indiening: het overleg.",
        body: "Een voorafgaand overleg, soms met een procesbewaker benoemd door de CNDP (de Franse nationale commissie voor het publieke debat), kan vooraf plaatsvinden. Let op: sinds een decreet van 3 maart 2026 horen datacenters niet meer bij de projecten waarvoor de CNDP verplicht wordt ingeschakeld<sup><a href='#src-your-rights-2'>2</a></sup> — of er overleg komt, hangt dus af van de initiatiefnemer of van de staat. Vindt het plaats, dan is dat het moment waarop het project nog het meest kan veranderen.",
      },
      {
        lead: "Tijdens de behandeling: de inspraak.",
        body: "Voor projecten met een milieubeoordeling duurt de Franse <em>enquête publique</em> minstens 30 dagen (Franse milieuwet, art. L.123-9)<sup><a href='#src-your-rights-3'>3</a></sup>. Iedereen — inwoner van de gemeente of niet — kan schriftelijke opmerkingen indienen, op het gemeentehuis of online. Ze worden bij het dossier gevoegd, en de onderzoekscommissaris bespreekt ze in zijn rapport, samen met eventuele antwoorden van de projectontwikkelaar (Franse milieuwet, art. R. 123-19)<sup><a href='#src-your-rights-7'>7</a></sup>.",
      },
      {
        lead: "Een bijzonder geval sinds mei 2026.",
        body: "Een datacenter kan bij decreet worden aangemerkt als ‘project van groot nationaal belang’: de vergunning wordt dan door de prefect behandeld, niet door de burgemeester. Ook dan kan ze worden geweigerd wegens ‘structurele spanningen op de watervoorraad’ (wet nr. 2026-403 van 26 mei 2026, art. 35)<sup><a href='#src-your-rights-1'>1</a></sup>.",
      },
      {
        lead: "Na de vergunning: de beroepen.",
        // ⚠️ TWEE maanden, niet vier — décret nr. 2024-423 (R. 181-50), vérifié Légifrance.
        body: "De termijnen zijn kort, en ze zijn niet in te halen: twee maanden tegen een bouwvergunning vanaf de eerste dag van aanplakking op het terrein, eveneens twee maanden voor derden tegen een milieuvergunning, te rekenen vanaf de laatst vervulde formaliteit — aanplakking op het gemeentehuis of publicatie op de site van de prefectuur (art. R. 181-50)<sup><a href='#src-your-rights-4'>4</a></sup>. Een beroep bij de rechter moet bovendien binnen vijftien dagen worden gemeld aan de auteur van het besluit en aan de begunstigde, op straffe van niet-ontvankelijkheid (art. R. 181-51).",
      },
      {
        lead: "Zodra de site draait: de klacht.",
        body: "Na de termijnen is de vergunning definitief — maar haar VOORSCHRIFTEN zijn dat niet. Wie hinder ondervindt, kan vanaf de ingebruikname bij de prefect een klacht indienen tegen ‘de ontoereikendheid of ongeschiktheid van de voorschriften’: geluid van de koelmachines, proeven van de noodstroomaggregaten, lozingen, wateronttrekking. De prefect moet binnen twee maanden gemotiveerd antwoorden, zijn stilzwijgen geldt als weigering, en acht hij de klacht gegrond, dan legt hij aanvullende voorschriften op (art. R. 181-52)<sup><a href='#src-your-rights-5'>5</a></sup>. Het is de enige hefboom die overblijft wanneer de hinder pas bij het gebruik blijkt — en de minst bekende.",
      },
      {
        lead: "De valkuil voor de koper.",
        body: "Wie een pand koopt of huurt bij een geklasseerde installatie NADAT haar vergunning is aangeplakt, kan die vergunning niet meer aanvechten: de wet verklaart hem niet-ontvankelijk (art. L. 514-6, III van de Franse milieuwet)<sup><a href='#src-your-rights-6'>6</a></sup>. Vóór u tekent bij een bedrijventerrein loont het dus om bij gemeentehuis en prefectuur te vragen welke vergunningen er al zijn aangeplakt. De klacht over de voorschriften blijft wél openstaan.",
      },
    ],
    takeaway:
      "Het tijdpad is alles: dezelfde vraag gesteld tijdens het overleg kan het project veranderen; gesteld na de vergunning verandert ze niets meer. Vandaar het belang van er vroeg bij zijn — met de <a href='#vragen'>checklist van blok 3</a>.",
    sources: [
      { label: "Gossement Avocats, wet nr. 2026-403, 2026", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Actu-Environnement, decreet van 3 maart 2026 (CNDP)", url: "https://www.actu-environnement.com/ae/news/cndp-projets-saisine-decret-data-centers-eolien-mer-raccordement-lignes-electrique-sous-marines-47625.php4" },
      { label: "Franse milieuwet, art. L.123-9", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038541" },
      { label: "Franse milieuwet, art. R. 181-50 — beroepstermijn voor derden, twee maanden (decreet nr. 2024-423 van 10 mei 2024)", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Franse milieuwet, art. R. 181-52 — klacht bij de prefect vanaf de ingebruikname", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Franse milieuwet, art. L. 514-6, III — derden die zich ná de aanplakking vestigen zijn niet-ontvankelijk", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598" },
      { label: "Franse milieuwet, art. R. 123-19 — rapport van de onderzoekscommissaris", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413" },
    ],
  },

  "faq-block": {
    qas: [
      {
        q: "Worden er datacenters gebouwd bij mij in de buurt?",
        a: "We publiceren een cijfer voor elke bekende site en elk bekend project, met de bronnen erbij. <a href='/nl/kaart/'>Zoek uw gemeente op de kaart</a> of <a href='/nl/ranglijst/'>blader door de ranglijst</a>: de fiche van een project zegt wat er bekend is over vermogen, water, grond en omgeving — en wat niet. Een project dat in onze data ontbreekt, is geen project dat niet bestaat: het is nog niet publiek gemaakt, of wij hebben het nog niet gezien.",
      },
      {
        q: "Waarom zijn mensen tegen datacenters?",
        a: "Zelden uit principe. Wat in de dossiers en de lokale campagnes terugkeert, komt neer op vier concrete dingen: de <b>elektriciteit</b> van een al krap net, het <b>koelwater</b> in gebieden waar het schaars is, de <b>grond</b> die wordt verhard voor een gebouw met weinig banen, en het continue <b>geluid</b> voor de naaste omwonenden. Daar komt een gevoel van scheefheid bij: de hulpbron is lokaal, de waarde vertrekt naar elders. Precies dat meet het cijfer, pijler per pijler — zie <a href='/nl/hinder-datacenter/'>de hinder</a> voor wat u er vanaf de straat van merkt.",
      },
      {
        q: "Waarom keuren gemeenteraden deze projecten goed?",
        a: "Omdat een datacenter lokale belastinginkomsten brengt, bouwactiviteit, en soms een warmtenet of glasvezel. De werkgelegenheid is laag zodra de bouw klaar is — het is een gebouw vol machines, geen fabriek. De echte vraag is dus niet ‘voor of tegen’, maar wat de gemeenschap in ruil krijgt, en wat ze in de vergunning laat opnemen: toezeggingen die niet op papier staan, zijn niet afdwingbaar.",
      },
      {
        q: "Wat vragen we als een datacenter zich wil vestigen?",
        a: "Eerst drie getallen, schriftelijk: het <b>vermogen</b> in megawatt, het geplande <b>waterverbruik</b> met de koelmethode, en de <b>afstand tot de dichtstbijzijnde woningen</b>. Dan drie toezeggingen: de warmteterugwinning, het indieningstijdpad, en wat er wordt <b>gepubliceerd</b> zodra de site draait. De <a href='#vragen'>checklist van blok 3</a> past op één pagina, en <a href='#rechten'>Rechten en tijdpad</a> zegt wanneer elke vraag nog gewicht heeft.",
      },
      {
        q: "Er hangt net een aankondiging van een inspraakprocedure bij mij in de buurt.",
        a: "Noteer de einddatum: de procedure duurt minstens 30 dagen (zie <a href='#rechten'>Rechten en tijdpad</a>). U kunt een schriftelijke opmerking indienen, op het gemeentehuis of online, ook als u niet in de gemeente woont. Een precieze, feitelijke opmerking weegt zwaarder dan een principiële petitie: steun op de <a href='#vragen'>checklist van blok 3</a>.",
      },
      {
        q: "Ik ben bestuurder; een adviesbureau belde net over een project.",
        a: "Niets verplicht u om ter plekke te reageren. Vraag het dossier schriftelijk op, met drie getallen: het vermogen in megawatt, het geplande waterverbruik, het indieningstijdpad. De <a href='#vragen'>checklist van blok 3</a> past op één pagina — neem haar mee naar de vergadering.",
      },
      {
        q: "Het project is al vergund. Te laat?",
        a: "Om de vergunning zelf aan te vechten: ja, na twee maanden (zie <a href='#rechten'>Rechten en tijdpad</a>). Maar een definitieve vergunning bevriest haar <b>voorschriften</b> niet: vanaf de ingebruikname kan iedereen bij de prefect een klacht indienen tegen hun ontoereikendheid — geluid, lozingen, wateronttrekking — en de prefect moet binnen twee maanden gemotiveerd antwoorden (art. R. 181-52). Verder blijft over: vragen om een opvolgingscommissie, en om regelmatige publicatie van de in het dossier beloofde exploitatiegegevens.",
      },
      {
        q: "Met wie neemt u concreet contact op?",
        a: "Het gemeentehuis of het intergemeentelijk verband voor de ruimtelijke ordening; de prefectuur voor het milieuvergunningsdossier; de onderzoekscommissaris tijdens de inspraak; en de groepen die bij u in de buurt al actief zijn (zie <a href='#verder'>Verder lezen</a>).",
      },
      {
        q: "Hoe weet ik wat er al bestaat rond mijn woonplaats?",
        a: "Publieke kaarten inventariseren de bestaande sites en de projecten — zie <a href='#verder'>Verder lezen</a>.",
      },
      {
        q: "Waar raadpleeg ik de gegevens van een project?",
        a: "Elke datacenterfiche toont het cijfer, en elke indicator verwijst met een klikbare link naar zijn publieke bron (open data van RTE, INSEE, adviezen van de milieuautoriteit, rechterlijke uitspraken…): alles is na te rekenen. Elke bron wordt gepubliceerd met haar link en datum; onze gearchiveerde kopie blijft intern. Persartikelen worden gelinkt, nooit overgenomen. Noch het cijfer, noch zijn motivering zit ooit achter een betaalmuur.",
      },
    ],
  },

  "read-more": {
    intro: "Om dieper te graven: open en gratis bronnen — dezelfde die wij gebruiken.",
    linkGroups: [
      {
        title: "Kaarten en inventarissen",
        links: [
          { name: "DCWatch (Hubblo)", desc: "digitaal gemeengoed van de datacentervoetafdruk (PUE, WUE, CUE, oppervlak, water), downloadbare ODbL-data — kaart: datacenters.hubblo.org", url: "https://dcwatch.hubblo.org" },
          { name: "Le nuage était sous nos pieds", desc: "participatieve kaart van sites, projecten en mobilisaties in Frankrijk, bijgehouden door een collectief uit Marseille", url: "https://lenuageetaitsousnospieds.org" },
          { name: "Data Center Watch", desc: "volgt het verzet tegen projecten in de Verenigde Staten", url: "https://www.datacenterwatch.org" },
        ],
      },
      {
        title: "Referentiegetallen",
        links: [
          { name: "RTE, « Les data centers en chiffres clés »", desc: "het officiële Franse panorama — vermogens, aansluitingen, prognoses (bijgewerkt in 2026)", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
          { name: "ADEME, « Prospective des consommations des data centers 2024-2060 »", desc: "de Franse langetermijnscenario's", url: "https://librairie.ademe.fr/energies/8910-prospective-d-evolution-des-consommations-des-data-centers-a-court-moyen-et-long-terme-de-2024-a-2060.html" },
          { name: "IEA, « Energy and AI »", desc: "datacenters in het wereldwijde elektriciteitssysteem (2025, in het Engels)", url: "https://www.iea.org/reports/energy-and-ai" },
        ],
      },
      {
        title: "Uw rechten begrijpen",
        links: [
          { name: "CNDP — debatpublic.fr", desc: "publieksparticipatie in Frankrijk, zo werkt het", url: "https://www.debatpublic.fr" },
          { name: "Géorisques", desc: "vind de geklasseerde installaties (ICPE) rond uw woonplaats", url: "https://www.georisques.gouv.fr" },
          { name: "Gossement Avocats (blog)", desc: "actuele juridische analyses van het datacenterrecht", url: "https://www.gossement-avocats.com/blog/" },
        ],
      },
    ],
    closing:
      "En om projecten met elkaar te vergelijken: onze <a href='/nl/kaart/'>kaart</a>, onze <a href='/nl/ranglijst/'>ranglijst</a> en de <a href='/nl/#method'>volledige methode</a> — daarvoor bestaat deze site.",
  },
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
export const RICH_DE: Record<string, RichBlock> = {
  "why-local": {
    intro:
      "Ein Rechenzentrum belegt nicht nur ein Grundstück: Es hängt sich an die Netze der Gemeinde – Wasser, Strom, Straßen – und an ihren Haushalt. Fünf konkrete Punkte.",
    points: [
      {
        icon: "energy",
        lead: "Der Strom.",
        body: "Die großen Projekte der letzten Zeit beantragen 100 bis 200 MW, so viel wie der Stromverbrauch von Städten wie Le Mans oder Saint-Étienne<sup><a href='#src-why-local-1'>1</a></sup>. Diese Leistung läuft über das lokale Netz: Umspannwerke, Leitungen, Bauarbeiten.",
      },
      {
        icon: "water",
        lead: "Das Wasser.",
        body: "Manche Kühltechniken verbrauchen sehr wenig Wasser, andere viel: Die Rechenzentren von Amazon haben 2025 weltweit rund 9,5 Milliarden Liter entnommen – die erste Jahreszahl, die das Unternehmen veröffentlicht hat<sup><a href='#src-why-local-2'>2</a></sup>. Das Gesetz nimmt das Thema ernst: Seit Mai 2026 kann eine Baugenehmigung wegen „struktureller Spannungen bei der Wasserressource“ verweigert werden (Gesetz Nr. 2026-403 vom 26. Mai 2026, Art. 35)<sup><a href='#src-why-local-3'>3</a></sup>.",
      },
      {
        icon: "noise",
        lead: "Der Lärm.",
        body: `Die Kühlung läuft Tag und Nacht, und die Notstromaggregate werden regelmäßig getestet. Die zulässigen Pegel werden in den Genehmigungen des Standorts festgelegt – sie stehen geschrieben, lassen sich also überprüfen. Geregelt ist im Übrigen nicht ein Abstand, sondern wie stark der Lärm beim Nachbarn ansteigt: <a href='${cheminDePage("de", "nuisances")}'>wie der Lärm eines Projekts gemessen wird und in welcher Entfernung man ruhig leben kann</a>.`,
      },
      {
        icon: "land",
        lead: "Fläche und Arbeitsplätze.",
        body: "Ein Megaprojekt kann Dutzende Hektar belegen – rund 90 beim Campus IA in Fouju<sup><a href='#src-why-local-4'>4</a></sup>. Auf vergleichbarer Fläche beschäftigt ein Logistikzentrum typischerweise 300 bis 400 Personen, ein Rechenzentrum etwa 15 bis 20<sup><a href='#src-why-local-5'>5</a></sup>.",
      },
      {
        icon: "tax",
        lead: "Die Steuern.",
        body: "Der Standort zahlt kommunale Steuern (unter anderem taxe foncière und cotisation foncière des entreprises), die auf Gemeinde, Gemeindeverband und weitere Gebietskörperschaften verteilt werden – mit möglichen Befreiungen in den ersten Jahren<sup><a href='#src-why-local-6'>6</a></sup>. Daher die Frage: Welche Einnahmen, für wen, ab wann?",
      },
    ],
    takeaway:
      "Keine dieser Auswirkungen ist an sich gut oder schlecht: Alles hängt vom Projekt, vom Ort und von dem ab, was in den Unterlagen steht. Genau das lehren die folgenden Blöcke zu lesen.",
    sources: [
      { label: "RTE, „Les data centers en chiffres clés“, 2026", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
      { label: "Data Center Dynamics, 2026 (Wasser AWS)", url: "https://www.datacenterdynamics.com/en/news/amazon-data-centers-used-25bn-gallons-of-water-in-2025/" },
      { label: "Gossement Avocats, Gesetz Nr. 2026-403, Art. 35", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Öffentliche Konsultation Campus IA (concertation publique)", url: "https://www.concertation-campus-ia.fr/fr/comprendre-le-projet" },
      { label: "AFP / Connaissance des énergies, Juni 2026 (Arbeitsplätze)", url: "https://www.connaissancedesenergies.org/afp/data-centers-en-ile-de-france-des-installations-energivores-mais-avares-en-emplois-260601" },
      { label: "service-public.fr (CFE, Befreiungen)", url: "https://entreprendre.service-public.fr/vosdroits/F23547" },
    ],
  },

  "what-makes-good": {
    intro:
      "Es gibt keinen „guten“ oder „schlechten Betreiber“, den man am Ruf erkennen könnte. Es gibt <strong>Projektentscheidungen</strong>, die sich in den Unterlagen ablesen lassen – oder deren Fehlen auffällt. Hier sind sechs davon, und wo man sie überprüft.",
    points: [
      {
        lead: "Früh ankündigen.",
        body: "Das Projekt wird vor Einreichung des Bauantrags öffentlich vorgestellt, nicht auf einem Aushang entdeckt. Wo überprüfen: das Datum der ersten öffentlichen Mitteilung im Vergleich zum Datum der Einreichung.",
      },
      {
        lead: "Die Zusagen zum Wasser schriftlich festhalten.",
        body: "Kühltechnik und Jahresverbrauch stehen in den Genehmigungsunterlagen, nicht nur in der Broschüre. Wo überprüfen: die in der Präfektur oder im Rathaus einsehbaren Unterlagen.",
      },
      {
        lead: "Die Wärmenutzung vertraglich regeln.",
        body: "Der Unterschied liegt zwischen einer Grundsatzstudie und einem unterzeichneten Vertrag mit einem Wärmenetz, einem Schwimmbad, Gewächshäusern. Wo überprüfen: fragen, ob ein Vertrag besteht, und mit wem.",
      },
      {
        lead: "Das Gelände wählen, das die Region am wenigsten kostet.",
        body: "Brache oder bereits baulich genutztes Gelände statt landwirtschaftlicher Flächen oder Naturräume. Wo überprüfen: die Art des Geländes, im UVP-Bericht.",
      },
      {
        lead: "Sich verpflichten, die Betriebsdaten zu veröffentlichen.",
        body: "Strom- und Wasserverbrauch, gemessene Effizienz. Wo überprüfen: was die Unterlagen öffentlich zu machen versprechen, und in welchem Rhythmus.",
      },
      {
        lead: "Schriftlich festgehaltene lokale Vorteile aushandeln.",
        body: "Vereinbarungen, Fonds, Ausbauten: Was unterzeichnet ist, verpflichtet; was in einer Versammlung erwähnt wird, nicht.",
      },
    ],
    inFrance:
      "Das Gesetz stützt zwei dieser Hebel: Es verpflichtet dazu, die Nutzung der erzeugten Wärme zu prüfen (code de l'énergie, Art. L.236-2, eingeführt durch das Gesetz vom 30. April 2025), und es sieht eine Leistungserklärung für Rechenzentren vor (code de l'énergie, Art. L.236-1)<sup><a href='#src-what-makes-good-1'>1</a></sup>.",
    takeaway:
      "Ein „gutes“ Projekt ist kein Projekt ohne Auswirkungen: Es ist ein Projekt, dessen Auswirkungen schriftlich festgehalten, beziffert und überprüfbar sind. Genau das bewertet unser Raster: was das Projekt wählt, nicht nur, was es hinnehmen muss.",
    sources: [
      { label: "Gossement Avocats, 2026 (code de l'énergie, Art. L.236-1 und L.236-2; Gesetz Nr. 2025-391 vom 30. April 2025)", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
    ],
  },

  "your-rights": {
    intro:
      "Ein Rechenzentrum erhält nicht eine Genehmigung, sondern mehrere: eine Baugenehmigung und meist eine Umweltgenehmigung – das ICPE-Regime (französische Kategorie genehmigungs- oder anmeldepflichtiger umweltrelevanter Anlagen), das Industrieanlagen regelt<sup><a href='#src-your-rights-1'>1</a></sup>. Jede hat ihren Zeitplan, und jede eröffnet der Öffentlichkeit Rechte.",
    points: [
      {
        lead: "Vor der Einreichung: das Dialogverfahren.",
        body: "Ein vorgelagertes Dialogverfahren (concertation préalable), mitunter mit einem von der CNDP (der französischen Nationalen Kommission für öffentliche Debatten) benannten Garanten, kann im Vorfeld stattfinden. Achtung: Seit einem Dekret vom 3. März 2026 gehören Rechenzentren nicht mehr zu den Projekten, bei denen die CNDP zwingend befasst werden muss<sup><a href='#src-your-rights-2'>2</a></sup> – ob ein Dialogverfahren stattfindet, hängt also vom Projektträger oder vom Staat ab. Findet es statt, ist das der Moment, in dem sich das Projekt noch am stärksten verändern lässt.",
      },
      {
        lead: "Während der Prüfung: das öffentliche Beteiligungsverfahren (enquête publique).",
        body: "Bei Projekten, die einer Umweltprüfung unterliegen, dauert sie mindestens 30 Tage (code de l'environnement, Art. L.123-9)<sup><a href='#src-your-rights-3'>3</a></sup>. Jede Person – ob Einwohner der Gemeinde oder nicht – kann schriftliche Stellungnahmen einreichen, im Rathaus oder online. Sie werden zu den Unterlagen genommen, und der Untersuchungsbeauftragte (commissaire enquêteur) prüft sie in seinem Bericht, zusammen mit etwaigen Erwiderungen des Projektträgers (code de l'environnement, Art. R. 123-19)<sup><a href='#src-your-rights-7'>7</a></sup>.",
      },
      {
        lead: "Sonderfall seit Mai 2026.",
        body: "Ein Rechenzentrum kann per Dekret als „Projekt von herausragendem nationalem Interesse“ eingestuft werden: Die Baugenehmigung wird dann vom Präfekten geprüft, nicht vom Bürgermeister. Auch in diesem Fall kann die Genehmigung wegen „struktureller Spannungen bei der Wasserressource“ verweigert werden (Gesetz Nr. 2026-403 vom 26. Mai 2026, Art. 35)<sup><a href='#src-your-rights-1'>1</a></sup>.",
      },
      {
        lead: "Nach der Genehmigung: die Rechtsbehelfe.",
        body: "Die Fristen sind kurz, und sie lassen sich nicht nachholen: zwei Monate gegen eine Baugenehmigung ab dem ersten Tag ihres Aushangs auf dem Grundstück, ebenfalls zwei Monate für Dritte gegen eine Umweltgenehmigung ab der letzten erfüllten Formalität – Aushang im Rathaus oder Veröffentlichung auf der Website der Präfektur (Art. R. 181-50)<sup><a href='#src-your-rights-4'>4</a></sup>. Ein gerichtlicher Rechtsbehelf muss zudem binnen fünfzehn Tagen dem Urheber der Entscheidung und dem Begünstigten zugestellt werden, andernfalls ist er unzulässig (Art. R. 181-51).",
      },
      {
        lead: "Sobald der Standort in Betrieb ist: die Beschwerde.",
        body: "Nach Ablauf der Fristen ist die Genehmigung bestandskräftig – ihre AUFLAGEN sind es aber nicht. Jede beeinträchtigte Person kann ab der Inbetriebnahme beim Präfekten eine Beschwerde einreichen, um „die Unzulänglichkeit oder Unangemessenheit der Auflagen“ anzufechten: Lärm der Kältemaschinen, Probeläufe der Notstromaggregate, Einleitungen, Wasserentnahmen. Der Präfekt hat zwei Monate für eine begründete Antwort, sein Schweigen gilt als Ablehnung, und hält er die Beschwerde für begründet, ordnet er ergänzende Auflagen an (Art. R. 181-52)<sup><a href='#src-your-rights-5'>5</a></sup>. Das ist der einzige Hebel, der bleibt, wenn sich die Beeinträchtigung erst im Betrieb zeigt – und der am wenigsten bekannte.",
      },
      {
        lead: "Die Falle für Käufer.",
        body: "Wer eine Immobilie in der Nähe einer klassifizierten Anlage NACH dem Aushang ihrer Genehmigung kauft oder mietet, kann diese Genehmigung nicht mehr anfechten: Das Gesetz erklärt dies für unzulässig (Art. L. 514-6, III des code de l'environnement)<sup><a href='#src-your-rights-6'>6</a></sup>. Vor einer Unterschrift in der Nähe eines Gewerbegebiets lohnt es sich daher, im Rathaus und in der Präfektur zu erfragen, welche Genehmigungen dort bereits ausgehängt sind. Die Beschwerde zu den Auflagen bleibt dagegen offen.",
      },
    ],
    takeaway:
      "Der Zeitplan entscheidet alles: Dieselbe Frage kann im Dialogverfahren das Projekt verändern; nach der Genehmigung gestellt, ändert sie nichts mehr. Deshalb lohnt es sich, früh dabei zu sein – mit der <a href='#questions'>Checkliste aus Block 3</a>.",
    sources: [
      { label: "Gossement Avocats, Gesetz Nr. 2026-403, 2026", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Actu-Environnement, Dekret vom 3. März 2026 (CNDP)", url: "https://www.actu-environnement.com/ae/news/cndp-projets-saisine-decret-data-centers-eolien-mer-raccordement-lignes-electrique-sous-marines-47625.php4" },
      { label: "Code de l'environnement, Art. L.123-9", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038541" },
      { label: "Code de l'environnement, Art. R. 181-50 – Rechtsbehelfsfrist für Dritte, zwei Monate (Dekret Nr. 2024-423 vom 10. Mai 2024)", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, Art. R. 181-52 – Beschwerde beim Präfekten ab der Inbetriebnahme", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, Art. L. 514-6, III – Unzulässigkeit für Dritte, die sich nach dem Aushang ansiedeln", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598" },
      { label: "Code de l'environnement, Art. R. 123-19 – Bericht des Untersuchungsbeauftragten (commissaire enquêteur)", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413" },
    ],
  },

  "faq-block": {
    qas: [
      {
        q: "Werden in meiner Nähe Rechenzentren gebaut?",
        a: `Wir veröffentlichen eine Bewertung für jeden bekannten Standort und jedes bekannte Projekt, mit Quellen. <a href='${cheminDePage("de", "carte")}'>Suchen Sie Ihre Gemeinde auf der Karte</a> oder <a href='${cheminDePage("de", "classement")}'>sehen Sie die Rangliste durch</a>: Das Profil eines Projekts zeigt, was über seine Leistung, sein Wasser, seinen Boden und seine Nachbarschaft bekannt ist – und was nicht. Ein Projekt, das in unseren Daten fehlt, ist nicht unbedingt nicht vorhanden: Es wurde noch nicht öffentlich gemacht, oder wir haben es noch nicht gesehen.`,
      },
      {
        q: "Warum sind Menschen gegen Rechenzentren?",
        a: `Selten aus Prinzip. Was in Unterlagen und Mobilisierungen immer wieder auftaucht, betrifft vier konkrete Dinge: den <b>Strom</b>, der einem bereits ausgelasteten Netz entnommen wird, das Kühl<b>wasser</b> in Gebieten, in denen es knapp ist, den <b>Boden</b>, der für ein Gebäude mit wenigen Arbeitsplätzen baulich in Anspruch genommen wird, und den ununterbrochenen <b>Lärm</b> für die nächsten Anwohner. Hinzu kommt ein Gefühl der Asymmetrie: Die Ressource ist lokal, die Wertschöpfung geht anderswohin. Genau das misst die Bewertung, Säule für Säule – siehe <a href='${cheminDePage("de", "nuisances")}'>die Belästigungen</a> für das, was man von der Straße aus erlebt.`,
      },
      {
        q: "Warum stimmen Mandatsträger diesen Projekten zu?",
        a: "Weil ein Rechenzentrum kommunale Steuereinnahmen, Bauarbeiten und mitunter ein Wärmenetz oder einen Glasfaseranschluss bringt. Die Beschäftigung ist dagegen nach Abschluss der Bauphase gering – es ist ein Gebäude voller Maschinen, keine Fabrik. Die eigentliche Frage lautet also nicht „dafür oder dagegen“, sondern was die Gemeinde im Gegenzug erhält und was sie in die Genehmigung schreibt: Zusagen, die dort nicht stehen, sind nicht durchsetzbar.",
      },
      {
        q: "Was sollte man fragen, wenn sich ein Rechenzentrum ansiedeln will?",
        a: "Zuerst drei Zahlen, schriftlich: die <b>Leistung</b> in Megawatt, den vorgesehenen <b>Wasserverbrauch</b> und die Kühlungsart, die <b>Entfernung zu den nächsten Wohnhäusern</b>. Dann drei Zusagen: die Nutzung der Abwärme, den Zeitplan der Antragstellung und was nach Inbetriebnahme <b>veröffentlicht</b> wird. Die <a href='#questions'>Checkliste aus Block 3</a> passt auf eine Seite, und <a href='#droits'>Rechte und Zeitplan</a> sagt, wann jede Frage noch Gewicht hat.",
      },
      {
        q: "In meiner Nähe ist gerade ein Aushang zu einem öffentlichen Beteiligungsverfahren erschienen.",
        a: "Notieren Sie das Enddatum: Das Verfahren dauert mindestens 30 Tage (siehe <a href='#droits'>Rechte und Zeitplan</a>). Sie können eine schriftliche Stellungnahme einreichen, im Rathaus oder online, auch wenn Sie nicht in der Gemeinde wohnen. Eine präzise, sachliche Stellungnahme wiegt mehr als eine grundsätzliche Petition: Stützen Sie sich auf die <a href='#questions'>Checkliste aus Block 3</a>.",
      },
      {
        q: "Ich bin Mandatsträger, ein Beratungsbüro hat mich gerade wegen eines Projekts angerufen.",
        a: "Nichts zwingt Sie, spontan zu reagieren. Fordern Sie die Unterlagen schriftlich an, mit drei Zahlen: der Leistung in Megawatt, dem vorgesehenen Wasserverbrauch, dem Zeitplan der Antragstellung. Die <a href='#questions'>Checkliste aus Block 3</a> passt auf eine Seite – bringen Sie sie zur Sitzung mit.",
      },
      {
        q: "Das Projekt ist bereits genehmigt. Ist es zu spät?",
        a: "Um die Genehmigung selbst anzufechten, ja, nach Ablauf von zwei Monaten (siehe <a href='#droits'>Rechte und Zeitplan</a>). Aber die bestandskräftige Genehmigung schreibt ihre <b>Auflagen</b> nicht fest: Ab der Inbetriebnahme kann jede Person beim Präfekten eine Beschwerde einreichen, um deren Unzulänglichkeit anzufechten – Lärm, Einleitungen, Wasserentnahmen –, und der Präfekt muss binnen zwei Monaten begründet antworten (Art. R. 181-52). Bleiben außerdem das Begleitgremium und die regelmäßige Veröffentlichung der in den Unterlagen versprochenen Betriebsdaten.",
      },
      {
        q: "Wen kontaktiert man konkret?",
        a: "Das Rathaus oder den Gemeindeverband für die Bauleitplanung; die Präfektur für die Unterlagen der Umweltgenehmigung; den Untersuchungsbeauftragten während des öffentlichen Beteiligungsverfahrens; und die bereits aktiven Initiativen in Ihrer Nähe (siehe <a href='#aller-plus-loin'>Weiterführendes</a>).",
      },
      {
        q: "Wie erfahre ich, was es in meiner Umgebung bereits gibt?",
        a: "Öffentliche Karten verzeichnen bestehende Standorte und Projekte – siehe <a href='#aller-plus-loin'>Weiterführendes</a>.",
      },
      {
        q: "Wo kann man die Daten eines Projekts einsehen?",
        a: "Jedes Profil eines Rechenzentrums zeigt die Bewertung an, und jeder Indikator verweist per anklickbarem Link auf seine öffentliche Quelle (offene Daten von RTE, INSEE, Stellungnahmen der Umweltbehörde, Gerichtsentscheidungen …): Alles lässt sich erneut überprüfen. Jede Quelle wird mit ihrem Link und ihrem Datum veröffentlicht; unsere archivierte Kopie bleibt intern. Presseartikel werden verlinkt, nie kopiert. Weder die Bewertung noch ihre Begründung sind jemals kostenpflichtig.",
      },
    ],
  },

  "read-more": {
    intro: "Zur Vertiefung offene und kostenlose Ressourcen – dieselben, die wir verwenden.",
    linkGroups: [
      {
        title: "Karten und Verzeichnisse",
        links: [
          { name: "DCWatch (Hubblo)", desc: "digitales Gemeingut zum Fußabdruck von Rechenzentren (PUE, WUE, CUE, Fläche, Wasser), herunterladbare ODbL-Daten – Karte: datacenters.hubblo.org", url: "https://dcwatch.hubblo.org" },
          { name: "Le nuage était sous nos pieds", desc: "partizipative Karte der Standorte, Projekte und Mobilisierungen in Frankreich, betrieben von einem Kollektiv aus Marseille", url: "https://lenuageetaitsousnospieds.org" },
          { name: "Data Center Watch", desc: "Beobachtung des Widerstands gegen Projekte in den Vereinigten Staaten", url: "https://www.datacenterwatch.org" },
        ],
      },
      {
        title: "Referenzzahlen",
        links: [
          { name: "RTE, „Les data centers en chiffres clés“", desc: "die offizielle französische Übersicht – Leistungen, Netzanschlüsse, Prognosen (2026 aktualisiert)", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
          { name: "ADEME, „Prospective des consommations des data centers 2024-2060“", desc: "die langfristigen französischen Szenarien", url: "https://librairie.ademe.fr/energies/8910-prospective-d-evolution-des-consommations-des-data-centers-a-court-moyen-et-long-terme-de-2024-a-2060.html" },
          { name: "IEA, „Energy and AI“", desc: "Rechenzentren im weltweiten Stromsystem (2025, auf Englisch)", url: "https://www.iea.org/reports/energy-and-ai" },
        ],
      },
      {
        title: "Ihre Rechte verstehen",
        links: [
          { name: "CNDP – debatpublic.fr", desc: "die Beteiligung der Öffentlichkeit, eine Anleitung", url: "https://www.debatpublic.fr" },
          { name: "Géorisques", desc: "die klassifizierten Anlagen (ICPE) in Ihrer Umgebung finden", url: "https://www.georisques.gouv.fr" },
          { name: "Gossement Avocats (Blog)", desc: "aktuelle juristische Analysen zum Recht der Rechenzentren", url: "https://www.gossement-avocats.com/blog/" },
        ],
      },
    ],
    closing:
      `Und um Projekte miteinander zu vergleichen: unsere <a href='${cheminDePage("de", "carte")}'>Karte</a>, unsere <a href='${cheminDePage("de", "classement")}'>Rangliste</a> und die <a href='${cheminDePage("de", "accueil")}#method'>vollständige Methode</a> – genau darum geht es auf dieser Website.`,
  },
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
export const RICH_ES: Record<string, RichBlock> = {
  "why-local": {
    intro:
      "Un centro de datos no se limita a ocupar un terreno: se instala en las redes del municipio — el agua, la electricidad, las carreteras — y en su presupuesto. Cinco puntos concretos.",
    points: [
      {
        icon: "energy",
        lead: "La electricidad.",
        body: "Los grandes proyectos recientes piden de 100 a 200 MW, el equivalente del consumo eléctrico de ciudades como Le Mans o Saint-Étienne<sup><a href='#src-why-local-1'>1</a></sup>. Esa potencia pasa por la red local: subestaciones, líneas, obras.",
      },
      {
        icon: "water",
        lead: "El agua.",
        body: "Algunas técnicas de refrigeración consumen muy poca agua, otras mucha: los centros de datos de Amazon extrajeron alrededor de 9.500 millones de litros en el mundo en 2025, primera cifra anual publicada por la empresa<sup><a href='#src-why-local-2'>2</a></sup>. La ley se toma el asunto en serio: desde mayo de 2026, en Francia una licencia de obras puede denegarse por «tensiones estructurales sobre el recurso hídrico» (ley n.º 2026-403 de 26 de mayo de 2026, art. 35)<sup><a href='#src-why-local-3'>3</a></sup>.",
      },
      {
        icon: "noise",
        lead: "El ruido.",
        body: `La refrigeración funciona día y noche, y los generadores de emergencia se prueban con regularidad. Los niveles admitidos los fijan las autorizaciones del emplazamiento — están escritos, luego se verifican. Lo que está regulado, además, no es una distancia, sino cuánto sube el ruido en casa del vecino: <a href='${cheminDePage("es", "nuisances")}'>cómo se mide el ruido de un proyecto, y a qué distancia se puede vivir tranquilo</a>.`,
      },
      {
        icon: "land",
        lead: "El suelo y el empleo.",
        body: "Un megaproyecto puede ocupar decenas de hectáreas — unas 90 para el Campus IA de Fouju<sup><a href='#src-why-local-4'>4</a></sup>. Para una superficie comparable, una plataforma logística emplea típicamente de 300 a 400 personas, un centro de datos alrededor de 15 a 20<sup><a href='#src-why-local-5'>5</a></sup>.",
      },
      {
        icon: "tax",
        lead: "La fiscalidad.",
        body: "El emplazamiento paga impuestos locales (en Francia, taxe foncière y cotisation foncière des entreprises, entre otros), repartidos entre municipio, mancomunidad y otras entidades — con exenciones posibles los primeros años<sup><a href='#src-why-local-6'>6</a></sup>. De ahí la pregunta: ¿qué ingresos, para quién, a partir de cuándo?",
      },
    ],
    takeaway:
      "Ninguno de estos impactos es bueno o malo en sí: todo depende del proyecto, del lugar y de lo que está escrito en el expediente. Es exactamente lo que los bloques siguientes enseñan a leer.",
    sources: [
      { label: "RTE, «Les data centers en chiffres clés», 2026", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
      { label: "Data Center Dynamics, 2026 (agua AWS)", url: "https://www.datacenterdynamics.com/en/news/amazon-data-centers-used-25bn-gallons-of-water-in-2025/" },
      { label: "Gossement Avocats, ley n.º 2026-403, art. 35", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Consulta pública Campus IA (concertation publique)", url: "https://www.concertation-campus-ia.fr/fr/comprendre-le-projet" },
      { label: "AFP / Connaissance des énergies, junio de 2026 (empleos)", url: "https://www.connaissancedesenergies.org/afp/data-centers-en-ile-de-france-des-installations-energivores-mais-avares-en-emplois-260601" },
      { label: "service-public.fr (CFE, exenciones)", url: "https://entreprendre.service-public.fr/vosdroits/F23547" },
    ],
  },
  "what-makes-good": {
    intro:
      "No existe el «buen operador» o el «mal operador» que se adivinaría por la reputación. Existen <strong>decisiones de proyecto</strong>, que se leen en el expediente — o cuya ausencia se nota. Aquí hay seis, y dónde verificarlas.",
    points: [
      {
        lead: "Anunciar pronto.",
        body: "El proyecto se presenta públicamente antes de la solicitud de licencia, no se descubre en un cartel. Dónde verificar: la fecha de la primera comunicación pública comparada con la fecha de presentación.",
      },
      {
        lead: "Escribir los compromisos sobre el agua.",
        body: "La técnica de refrigeración y el consumo anual figuran en el expediente de autorización, no solo en el folleto. Dónde verificar: el expediente consultable en la prefectura o en el ayuntamiento.",
      },
      {
        lead: "Contractualizar el calor.",
        body: "La diferencia se juega entre un estudio de principio y un contrato firmado con una red de calefacción urbana, una piscina, unos invernaderos. Dónde verificar: preguntar si existe un contrato, y con quién.",
      },
      {
        lead: "Elegir el terreno que menos cuesta al territorio.",
        body: "Baldío o terreno ya artificializado antes que tierras agrícolas o espacios naturales. Dónde verificar: la naturaleza del terreno, en el estudio de impacto ambiental.",
      },
      {
        lead: "Comprometerse a publicar los datos en explotación.",
        body: "Consumos de electricidad y de agua, eficiencia medida. Dónde verificar: lo que el expediente promete hacer público, y con qué ritmo.",
      },
      {
        lead: "Negociar beneficios locales escritos.",
        body: "Convenios, fondos, equipamientos: lo firmado compromete, lo evocado en reunión no.",
      },
    ],
    inFrance:
      "La ley francesa apoya dos de estas palancas: obliga a estudiar el aprovechamiento del calor producido (code de l'énergie, art. L.236-2, introducido por la ley de 30 de abril de 2025), y prevé una declaración de rendimiento para los centros de datos (code de l'énergie, art. L.236-1)<sup><a href='#src-what-makes-good-1'>1</a></sup>.",
    takeaway:
      "Un «buen» proyecto no es un proyecto sin impacto: es un proyecto cuyos impactos están escritos, cifrados y son verificables. Nuestra parrilla califica exactamente eso: lo que el proyecto elige, no solo lo que sufre.",
    sources: [
      { label: "Gossement Avocats, 2026 (code de l'énergie, art. L.236-1 y L.236-2; ley n.º 2025-391 de 30 de abril de 2025)", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
    ],
  },
  "your-rights": {
    intro:
      "Un centro de datos no obtiene una autorización, sino varias: una licencia de obras y, la mayoría de las veces, una autorización ambiental — el régimen ICPE (categoría francesa de instalaciones clasificadas para la protección del medio ambiente), que regula las instalaciones industriales<sup><a href='#src-your-rights-1'>1</a></sup>. Cada una tiene su calendario, y cada una abre derechos al público.",
    points: [
      {
        lead: "Antes de la solicitud: la participación previa.",
        body: "Una participación previa (concertation préalable), a veces con un garante nombrado por la CNDP (la comisión nacional francesa del debate público), puede celebrarse antes. Atención: desde un decreto de 3 de marzo de 2026, los centros de datos ya no forman parte de los proyectos de remisión obligatoria a la CNDP<sup><a href='#src-your-rights-2'>2</a></sup> — que haya participación depende, pues, del promotor o del Estado. Si la hay, es el momento en que el proyecto todavía puede cambiar más.",
      },
      {
        lead: "Durante la instrucción: la información pública (enquête publique).",
        body: "Para los proyectos sometidos a evaluación ambiental, dura como mínimo 30 días (code de l'environnement, art. L.123-9)<sup><a href='#src-your-rights-3'>3</a></sup>. Cualquiera — viva o no en el municipio — puede presentar alegaciones escritas, en el ayuntamiento o en línea. Se incorporan al expediente, y el comisario investigador (commissaire enquêteur) las examina en su informe, con las eventuales respuestas del responsable del proyecto (code de l'environnement, art. R. 123-19)<sup><a href='#src-your-rights-7'>7</a></sup>.",
      },
      {
        lead: "Caso particular desde mayo de 2026.",
        body: "Un centro de datos puede calificarse por decreto de «proyecto de interés nacional mayor»: la licencia la instruye entonces el prefecto, y no el alcalde. Incluso en ese caso, la licencia puede denegarse por «tensiones estructurales sobre el recurso hídrico» (ley n.º 2026-403 de 26 de mayo de 2026, art. 35)<sup><a href='#src-your-rights-1'>1</a></sup>.",
      },
      {
        lead: "Después de la autorización: los recursos.",
        body: "Los plazos son cortos, y no se recuperan: dos meses contra una licencia de obras desde el primer día de su exposición en el terreno, dos meses también para los terceros contra una autorización ambiental, desde la última formalidad cumplida — exposición en el ayuntamiento o publicación en el sitio de la prefectura (art. R. 181-50)<sup><a href='#src-your-rights-4'>4</a></sup>. Un recurso contencioso debe además notificarse al autor de la decisión y al beneficiario, en quince días, bajo pena de inadmisibilidad (art. R. 181-51).",
      },
      {
        lead: "Una vez el emplazamiento en servicio: la reclamación.",
        body: "Pasados los plazos, la autorización es definitiva — pero sus PRESCRIPCIONES no lo son. Cualquier persona molesta puede presentar una reclamación ante el prefecto, a partir de la puesta en servicio, para impugnar «la insuficiencia o la inadecuación de las prescripciones»: ruido de las enfriadoras, pruebas de grupos electrógenos, vertidos, extracciones de agua. El prefecto tiene dos meses para responder de forma motivada, su silencio vale denegación, y si juzga la reclamación fundada impone prescripciones complementarias (art. R. 181-52)<sup><a href='#src-your-rights-5'>5</a></sup>. Es la única palanca que queda cuando la molestia se descubre con el uso — y la más ignorada.",
      },
      {
        lead: "La trampa del comprador.",
        body: "Quien compra o alquila un bien cerca de una instalación clasificada DESPUÉS de la exposición de su autorización ya no puede impugnar esa autorización: la ley lo declara inadmisible (art. L. 514-6, III del code de l'environnement)<sup><a href='#src-your-rights-6'>6</a></sup>. Antes de firmar cerca de una zona de actividades, vale la pena preguntar en el ayuntamiento y en la prefectura qué autorizaciones están ya expuestas. La reclamación sobre las prescripciones, en cambio, sigue abierta.",
      },
    ],
    takeaway:
      "El calendario lo hace todo: la misma pregunta planteada en la participación puede cambiar el proyecto; planteada después de la autorización, ya no cambia nada. De ahí el interés de llegar pronto — con la <a href='#questions'>lista del bloque 3</a>.",
    sources: [
      { label: "Gossement Avocats, ley n.º 2026-403, 2026", url: "https://www.gossement-avocats.com/blog/centres-de-donnees-data-centers-ce-que-change-la-loi-de-simplification-de-la-vie-economique/" },
      { label: "Actu-Environnement, decreto de 3 de marzo de 2026 (CNDP)", url: "https://www.actu-environnement.com/ae/news/cndp-projets-saisine-decret-data-centers-eolien-mer-raccordement-lignes-electrique-sous-marines-47625.php4" },
      { label: "Code de l'environnement (Francia), art. L.123-9", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033038541" },
      { label: "Code de l'environnement, art. R. 181-50 — plazo de recurso de los terceros, dos meses (decreto n.º 2024-423 de 10 de mayo de 2024)", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, art. R. 181-52 — reclamación ante el prefecto a partir de la puesta en servicio", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000033929087" },
      { label: "Code de l'environnement, art. L. 514-6, III — inadmisibilidad de los terceros instalados después de la exposición", url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074220/LEGISCTA000006176598" },
      { label: "Code de l'environnement, art. R. 123-19 — informe del comisario investigador (commissaire enquêteur)", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049913413" },
    ],
  },
  "faq-block": {
    qas: [
      {
        q: "¿Se construyen centros de datos cerca de mi casa?",
        a: `Publicamos una calificación para cada emplazamiento y cada proyecto conocido, con sus fuentes. <a href='${cheminDePage("es", "carte")}'>Busque su municipio en el mapa</a> o <a href='${cheminDePage("es", "classement")}'>recorra la clasificación</a>: la ficha de un proyecto dice lo que se sabe de su potencia, su agua, su suelo y su vecindario — y lo que se ignora. Un proyecto ausente de nuestros datos no es un proyecto inexistente: aún no se ha hecho público, o todavía no lo hemos visto.`,
      },
      {
        q: "¿Por qué la gente está en contra de los centros de datos?",
        a: `Rara vez por principio. Lo que se repite en los expedientes y las movilizaciones tiene que ver con cuatro cosas concretas: la <b>electricidad</b> captada de una red ya tensionada, el <b>agua</b> de refrigeración en zonas donde falta, el <b>suelo</b> artificializado para un edificio que emplea poco, y el <b>ruido</b> continuo para los vecinos más cercanos. Se añade un sentimiento de asimetría: el recurso es local, el valor se va a otra parte. Es precisamente lo que la calificación mide, pilar a pilar — véase <a href='${cheminDePage("es", "nuisances")}'>las molestias</a> para lo que se vive desde la calle.`,
      },
      {
        q: "¿Por qué los cargos electos aprueban estos proyectos?",
        a: "Porque un centro de datos aporta fiscalidad local, obras, y a veces una red de calefacción urbana o fibra. El empleo, en cambio, es escaso una vez terminada la obra — es un edificio lleno de máquinas, no una fábrica. La verdadera pregunta no es, pues, «a favor o en contra», sino qué obtiene la comunidad a cambio, y qué escribe en la autorización: los compromisos que no están inscritos no son exigibles.",
      },
      {
        q: "¿Qué pedir cuando un centro de datos quiere instalarse?",
        a: "Tres cifras primero, por escrito: la <b>potencia</b> en megavatios, el <b>consumo de agua</b> previsto y su modo de refrigeración, la <b>distancia a las primeras viviendas</b>. Luego tres compromisos: la recuperación del calor, el calendario de presentación, y lo que se <b>publicará</b> una vez el emplazamiento en servicio. La <a href='#questions'>lista del bloque 3</a> cabe en una página, y <a href='#droits'>Derechos y calendario</a> dice en qué momento cada pregunta todavía puede pesar.",
      },
      {
        q: "Acaba de aparecer un cartel de información pública cerca de mi casa.",
        a: "Anote la fecha de fin: la información pública dura como mínimo 30 días (véase <a href='#droits'>Derechos y calendario</a>). Puede presentar una alegación escrita, en el ayuntamiento o en línea, aunque no viva en el municipio. Una alegación precisa y factual pesa más que una petición de principio: apóyese en la <a href='#questions'>lista del bloque 3</a>.",
      },
      {
        q: "Soy cargo electo, una consultora acaba de llamarme por un proyecto.",
        a: "Nada le obliga a reaccionar en caliente. Pida el expediente por escrito, con tres cifras: la potencia en megavatios, el consumo de agua previsto, el calendario de presentación. La <a href='#questions'>lista del bloque 3</a> cabe en una página — llévela a la reunión.",
      },
      {
        q: "El proyecto ya está autorizado. ¿Es demasiado tarde?",
        a: "Para atacar la autorización en sí, sí, pasados dos meses (véase <a href='#droits'>Derechos y calendario</a>). Pero la autorización definitiva no congela sus <b>prescripciones</b>: a partir de la puesta en servicio, cualquiera puede presentar una reclamación ante el prefecto para impugnar su insuficiencia — ruido, vertidos, extracciones de agua — y el prefecto debe responder de forma motivada en dos meses (art. R. 181-52). Quedan también la instancia de seguimiento y la publicación regular de los datos de explotación prometidos en el expediente.",
      },
      {
        q: "¿A quién contactar, concretamente?",
        a: "El ayuntamiento o la mancomunidad para el urbanismo; la prefectura para el expediente de autorización ambiental; el comisario investigador durante la información pública; y los colectivos ya activos cerca de su casa (véase <a href='#aller-plus-loin'>Para ir más lejos</a>).",
      },
      {
        q: "¿Cómo saber lo que ya existe alrededor de mi casa?",
        a: "Los mapas públicos censan los emplazamientos existentes y los proyectos — véase <a href='#aller-plus-loin'>Para ir más lejos</a>.",
      },
      {
        q: "¿Dónde consultar los datos de un proyecto?",
        a: "Cada ficha de centro de datos muestra la calificación, y cada indicador remite a su fuente pública con un enlace clicable (datos abiertos de RTE, INSEE, dictámenes de la autoridad ambiental, decisiones judiciales…): todo es reverificable. Cada fuente se publica con su enlace y su fecha; nuestra copia archivada queda interna. Los artículos de prensa se enlazan, nunca se copian. Ni la calificación ni su justificación son nunca de pago.",
      },
    ],
  },
  "read-more": {
    intro: "Para profundizar en el tema, recursos abiertos y gratuitos — los mismos que usamos nosotros.",
    linkGroups: [
      {
        title: "Mapas y censos",
        links: [
          { name: "DCWatch (Hubblo)", desc: "común digital de la huella de los centros de datos (PUE, WUE, CUE, superficie, agua), datos ODbL descargables — mapa: datacenters.hubblo.org", url: "https://dcwatch.hubblo.org" },
          { name: "Le nuage était sous nos pieds", desc: "mapa participativo de los emplazamientos, proyectos y movilizaciones en Francia, mantenido por un colectivo marsellés", url: "https://lenuageetaitsousnospieds.org" },
          { name: "Data Center Watch", desc: "seguimiento de la oposición a los proyectos en Estados Unidos", url: "https://www.datacenterwatch.org" },
        ],
      },
      {
        title: "Cifras de referencia",
        links: [
          { name: "RTE, «Les data centers en chiffres clés»", desc: "el panorama oficial francés — potencias, conexiones, proyecciones (actualizado en 2026)", url: "https://www.rte-france.com/bases-electricite/consommation-electricite/essor-data-centers-france" },
          { name: "ADEME, «Prospective des consommations des data centers 2024-2060»", desc: "los escenarios franceses a largo plazo", url: "https://librairie.ademe.fr/energies/8910-prospective-d-evolution-des-consommations-des-data-centers-a-court-moyen-et-long-terme-de-2024-a-2060.html" },
          { name: "AIE, «Energy and AI»", desc: "los centros de datos en el sistema eléctrico mundial (2025, en inglés)", url: "https://www.iea.org/reports/energy-and-ai" },
        ],
      },
      {
        title: "Entender sus derechos",
        links: [
          { name: "CNDP — debatpublic.fr", desc: "la participación del público, modo de empleo", url: "https://www.debatpublic.fr" },
          { name: "Géorisques", desc: "encontrar las instalaciones clasificadas (ICPE) alrededor de su casa", url: "https://www.georisques.gouv.fr" },
          { name: "Gossement Avocats (blog)", desc: "análisis jurídicos al día del derecho de los centros de datos", url: "https://www.gossement-avocats.com/blog/" },
        ],
      },
    ],
    closing:
      `Y para comparar los proyectos entre sí: nuestro <a href='${cheminDePage("es", "carte")}'>mapa</a>, nuestra <a href='${cheminDePage("es", "classement")}'>clasificación</a> y el <a href='${cheminDePage("es", "accueil")}#method'>método completo</a> — ese es todo el objeto de este sitio.`,
  },
};
