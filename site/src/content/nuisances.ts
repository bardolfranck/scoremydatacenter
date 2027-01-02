// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// La page de concept « Les nuisances » — UNE SEULE FOIS, un bloc par langue (i18n §13 : un gabarit, un objet `t` par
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
import { cheminDePage } from "../config/routes";

// Les deux URL citées par la prose, UNE fois : chaque page en portait sa copie. Ce sont des
// adresses, pas des mots — elles ne se traduisent pas, et les deux langues citent les mêmes
// instances françaises (c'est de l'autorité environnementale FRANÇAISE que parle la page).
const AE = "https://www.igedd.developpement-durable.gouv.fr/l-autorite-environnementale-r145.html";
const MRAE = "https://www.mrae.developpement-durable.gouv.fr/";

const FR = {
  // 🔴 LE TITRE MENAIT AVEC LE MOT QUI N'EST PAS CHERCHÉ (Search Console, 28 j au 2026-10-26).
  // Cette page récolte 32 impressions et 0 clic, et la liste ENTIÈRE de ses requêtes parle de
  // bruit : « réduction du bruit data center », « acoustique data center », « bruit data
  // center », « insonorisation data center », « data centre generator noise control »…
  // AUCUNE ne contient « nuisance ». Mesuré le même jour sur Trends : « data center nuisance »
  // vaut 1 au mondial et 0 en France comme aux États-Unis — c'est un mot, pas une requête ;
  // « data center noise » vaut 37 et 34. « Nuisances » reste notre réflexe de langue, pas
  // celui du lecteur : il dit bruit, acoustique, insonorisation.
  // L'URL ne bouge pas — elle est indexée, et le titre pèse bien plus qu'un slug.
  title: "Le bruit d'un data center — combien, à quelle distance, ce qui est écrit",
  metaDescription: "Le bruit d'un data center : refroidissement en continu, groupes électrogènes à l'essai, cuves de carburant, eau prélevée. Combien, à quelle distance, et ce que les avis environnementaux documentent vraiment.",
  tagline: "Observatoire indépendant",
  h1: "Les nuisances des data centers",
  lead: `Un data center se discute souvent sur son bilan global — l'électricité, le climat. Ce qui se vit depuis la rue est plus concret : du <strong>bruit</strong> en continu, des <strong>groupes électrogènes</strong> mis à l'essai, des <strong>cuves de carburant</strong>, de l'<strong>eau</strong> prélevée puis rejetée. Sur les 41 avis de l'<a href="${AE}" target="_blank" rel="noopener">autorité environnementale</a> que nous avons dépouillés, ce sont les groupes électrogènes qui reviennent le plus souvent, devant les cuves de carburant et le bruit.`,

  questionsH2: "Les questions que l'on nous pose",
  // Ces deux questions sont, mot pour mot, celles que Google remonte le plus autour des data
  // centers. La page y répondait déjà en prose ; elle les pose désormais.
  //
  // 🔴 ON NE PUBLIE PAS DE « DISTANCE DE SÉCURITÉ ». Aucun texte n'en fixe, nous ne sommes pas
  // une autorité sanitaire, et un chiffre inventé ici serait repris en réunion publique. On
  // répond donc par ce qui est RÉELLEMENT encadré — l'émergence sonore — et par ce que nous
  // mesurons nous-mêmes, en le disant.
  questions: [
    {
      q: "À quelle distance d'un data center peut-on vivre tranquille&nbsp;?",
      r: `<p>Il n'existe <strong>aucune distance réglementaire</strong> entre un data center et les habitations. Ce que la réglementation encadre, ce n'est pas l'éloignement mais l'<strong>émergence</strong> : de combien le bruit monte chez le voisin quand l'installation fonctionne. L'arrêté du 23 janvier 1997 admet chez le voisin <strong>+6&nbsp;dB(A) le jour et +4&nbsp;dB(A) la nuit</strong> quand le bruit ambiant est compris entre 35 et 45&nbsp;dB(A), +5 et +3 au-delà ; en dessous de 35&nbsp;dB(A), l'émergence ne s'applique pas et seuls jouent les niveaux fixés en limite de site.</p>
      <p>La conséquence est contre-intuitive : <strong>la même machine n'a pas le même effet partout</strong>. Dans une campagne très calme, une machine se remarque bien plus, même lorsque la règle est respectée, là où une zone industrielle l'absorbe. Deux maisons à distance égale de deux sites identiques ne vivent donc pas la même chose.</p>
      <p>C'est pourquoi nous publions la <strong>distance aux premières habitations</strong> sur chaque fiche quand nous l'avons : c'est le seul paramètre que personne ne peut corriger après coup, et il se lit avec le reste du dossier. <a href='/fr/carte/'>Cherchez le site près de chez vous sur la carte</a>.</p>` },
    {
      q: "Vivre près d'un data center, est-ce risqué pour la santé&nbsp;?",
      r: `<p>Nous ne sommes pas une autorité sanitaire et <strong>nous ne mesurons aucun effet sur la santé</strong> — l'affirmer ou le nier serait également malhonnête. Ce que nous pouvons dire tient aux faits versés aux dossiers.</p>
      <p>Ce qui revient le plus souvent dans les avis d'autorité environnementale que nous avons dépouillés : les <strong>groupes électrogènes</strong>, les <strong>cuves de carburant</strong> et le <strong>bruit</strong>. Le bruit nocturne est le sujet le plus constant, parce qu'il est continu et qu'il n'a pas de répit — c'est ce qui distingue un data center d'un chantier ou d'une route.</p>
      <p>Nous publions ces éléments <strong>à côté de la note, jamais dedans</strong>, et nous disons sur quoi ils reposent. Pour comprendre à quel moment ces questions se posent dans une procédure, voir <a href='/fr/comprendre/#droits'>Droits et calendrier</a>.</p>` },
  ],

  // 🔴 LES DEUX COMPTES SE DÉRIVENT DU CORPUS, ils ne se recopient pas : la page a publié
  // « 1 565 sites » — l'effectif EUROPE d'une version périmée — et donnait du même coup une
  // couverture de la distance deux fois trop flatteuse. Et un compte qui MANQUE ne se
  // remplace pas : les accesseurs rendent `null`, pas 0, et c'est la variante SANS chiffre
  // qui sort. Publier « 0 sites » transformerait une lecture ratée en mesure.
  mesure: {
    avec: `Notre corpus compte <strong>{sites} sites</strong>. Une mesure de <strong>distance aux premières habitations</strong> est disponible sur <strong>{habitations}</strong> d'entre eux — c'est le seul indicateur d'exposition que nous calculons nous-mêmes, partout de la même façon.`,
    sans: `La <strong>distance aux premières habitations</strong> est le seul indicateur d'exposition que nous calculons nous-mêmes, partout de la même façon ; nous la publions sur chaque fiche où nous l'avons.`,
  },
  // Le format de nombre est une propriété de la LANGUE (espace insécable et virgule en
  // français, virgule des milliers en anglais) : il vit dans la table, pas dans la page.
  locale: "fr-FR",
  sections: [
    // ORDRE VOULU : groupes → cuves (et le carburant DANS les cuves) → eau → électricité.
    // Le carburant n'a pas de sens avant qu'on ait dit à quoi il sert.
    { icone: "noise", h2: "Le bruit, la nuisance de tous les jours",
      corps: `<p>Un data center ne s'arrête jamais : il évacue en permanence la chaleur de ses machines. Le bruit ne vient donc pas du bâtiment mais de ce qui est posé dessus et autour — <strong>ventilateurs, aérorefroidisseurs, groupes froids</strong> — et il est <strong>continu, jour et nuit</strong>. C'est ce qui le distingue d'un chantier ou d'une route : il n'y a pas de creux.</p>
      <p>Trois choses comptent plus que le niveau brut :</p>
      <ul>
        <li><strong>L'écart avec le bruit de fond</strong>, et non le décibel absolu. La réglementation des installations classées raisonne en « émergence » : l'arrêté du 23 janvier 1997 admet chez le voisin <strong>+6 dB(A) le jour et +4 dB(A) la nuit</strong> quand le bruit ambiant est compris entre 35 et 45 dB(A), +5 et +3 au-delà ; en dessous de 35 dB(A), l'émergence ne s'applique pas et seuls jouent les niveaux fixés en limite de site (70 dB(A) le jour et 60 dB(A) la nuit au plus). Conséquence : dans une campagne très calme, une machine se remarque bien plus, même lorsque la règle est respectée, alors qu'elle disparaît dans un quartier d'activités. <strong>Le même équipement n'est pas acceptable partout.</strong></li>
        <li><strong>La distance aux premières habitations.</strong> C'est le seul paramètre que personne ne peut corriger après coup, et c'est pour cette raison que nous le mesurons site par site.</li>
        <li><strong>La tonalité.</strong> Un sifflement ou un ronronnement sur une fréquence marquée se remarque à niveau égal bien plus qu'un souffle diffus ; la réglementation le traite d'ailleurs à part.</li>
      </ul>
      <p>La technologie de refroidissement change la donne : un site refroidi à l'air sèche sur de grands bancs de ventilateurs, qui <strong>accélèrent justement pendant les canicules</strong> — au moment où les fenêtres sont ouvertes. Un site adiabatique ou à eau souffle moins fort, mais consomme de l'eau. Le refroidissement liquide au plus près des puces réduit encore les ventilateurs. <strong>Il n'existe pas de choix sans contrepartie</strong> : le bruit, l'eau et l'électricité s'échangent entre eux.</p>` },

    { icone: "engine", h2: "Les groupes électrogènes de secours : pourquoi c'est une nuisance",
      corps: `<p>Ces moteurs ne produisent rien en temps normal. Ils existent pour que le site survive à une coupure du réseau — et un data center dimensionne sa flotte pour tenir <strong>la totalité</strong> de sa charge, refroidissement compris, avec de la redondance. En ordre de grandeur, un site de plusieurs dizaines de mégawatts aligne donc <strong>plusieurs dizaines de moteurs</strong> de la taille de ceux d'un navire. C'est une centrale électrique de secours, posée en lisière de ville.</p>
      <p>Le voisinage ne les entend pas lors des pannes, qui sont rares. Il les entend lors des <strong>essais périodiques</strong>, obligatoires pour garantir qu'ils démarreront : typiquement un essai par mois et par machine, plus un essai en charge plus long une fois par an. Un site qui aligne trente moteurs a donc des essais <strong>très régulièrement</strong>, et c'est de loin le premier motif de crispation dans les dossiers que nous lisons.</p>
      <p>À partir de quand est-ce « beaucoup » ? Deux repères plutôt qu'un chiffre : la <strong>puissance cumulée</strong> de la flotte — au-delà d'un certain seuil thermique, elle fait basculer l'installation dans un régime d'autorisation plus exigeant au titre des installations classées — et le <strong>rapport entre cette puissance et la taille de la commune</strong>. C'est ce second rapport qui explique qu'un même projet passe sans bruit dans une zone industrielle et bloque ailleurs.</p>` },

    { icone: "fuel", h2: "Les cuves de carburant : la quantité avant la matière",
      corps: `<p>Qui dit groupes dit réserve : les moteurs doivent pouvoir tourner plusieurs heures, parfois plusieurs jours, sans livraison. Un dossier déclare donc un <strong>volume de stockage</strong>, et c'est ce volume que nous relevons.</p>
      <p>Le carburant déclaré varie : certains avis déclarent de l'huile végétale hydrotraitée, d'autres du fioul ou du gazole.</p>
      <p>Et alors ? La matière compte moins que trois choses :</p>
      <ul>
        <li><strong>La quantité stockée.</strong> C'est elle qui mesure le risque : quelques mètres cubes et plusieurs centaines ne se gèrent pas de la même façon, et ce sont des seuils de volume — pas la nature du produit — qui déclenchent les obligations les plus lourdes.</li>
        <li><strong>Le confinement.</strong> Cuves à double paroi, bassins de rétention capables de retenir à la fois le carburant et les eaux d'extinction d'un incendie : c'est là que se joue l'essentiel. Un déversement non retenu à proximité d'un captage d'eau potable ou d'un cours d'eau est le scénario qui inquiète les services instructeurs.</li>
        <li><strong>Ce qui sort à l'échappement pendant les essais.</strong> Oxydes d'azote et particules, à hauteur de toiture, aux heures ouvrées.</li>
      </ul>
      <p>Qu'est-ce qui est vertueux, alors ? <strong>Moins de volume, mieux confiné</strong>, et un carburant moins émetteur. L'huile végétale hydrotraitée réduit nettement les émissions et n'est pas d'origine fossile — mais elle brûle et se stocke dans les mêmes cuves : elle améliore le bilan, elle ne supprime pas le risque.</p>` },

    { icone: "water", h2: "L'eau : le volume, mais aussi le rejet",
      corps: `<p>Refroidir avec de l'eau coûte beaucoup moins d'électricité que refroidir à l'air — c'est le même arbitrage que plus haut, vu de l'autre côté. Deux questions se posent alors : <strong>combien</strong> est prélevé, et <strong>sur quelle ressource</strong>. Un volume modeste pris sur un bassin déjà en tension l'été pèse plus qu'un volume important pris ailleurs.</p>
      <p>Le rejet est la moitié oubliée du sujet : l'eau repart <strong>plus chaude</strong>, plus concentrée en sels, et traitée contre l'entartrage et les légionelles. La question pour une commune n'est donc pas seulement « combien », mais « <strong>vers où, à quelle température, avec quel traitement</strong> ».</p>` },

    { icone: "energy", h2: "L'électricité : la nuisance qu'on ne voit pas",
      corps: `<p>Elle ne s'entend ni ne se sent, mais c'est souvent elle qui décide. Un raccordement de forte puissance consomme une capacité de réseau que les autres usages du territoire — industrie, logement, transport — n'auront plus avant des années, et sa file d'attente se compte en années. C'est aussi ce qui rend la flotte de groupes aussi grosse : plus le site est puissant, plus son secours est imposant.</p>` },

    { icone: "hidden", h2: "Le « caché »",
      corps: `<p>Un exploitant se présente par son efficacité énergétique. Il met rarement en avant ses groupes électrogènes, ses cuves ou la modélisation acoustique que l'autorité environnementale lui demande. <strong>L'écart entre une plaquette de communication et le contenu d'un dossier d'évaluation est, en soi, une information</strong> — et c'est le matériau de cette page.</p>` },

    { icone: "hazard", h2: "Quand le site porte lui-même un risque",
      corps: `<p>Certains projets stockent sur place du carburant en quantité, des batteries lithium-ion, voire de l'hydrogène. Le site <strong>porte</strong> alors un aléa, au lieu de seulement le subir — ce n'est plus une nuisance, c'est un risque, et il se traite dans l'étude de dangers. Nous publions ces éléments <strong>en information, à côté de la note</strong>, tant que la couverture ne permet pas de les noter sans fausser la comparaison entre sites.</p>` },

    { icone: "measure", h2: "Où en est la mesure, chez nous",
      corps: `<p>{mesure} Le détail des nuisances, lui, vient des <strong>41 avis environnementaux dépouillés</strong> : les projets passés en évaluation, <strong>pas l'ensemble du parc</strong>. Ces faits sont publiés <strong>à côté de la note, pas dedans</strong>.</p>
      <p>Voir <a href='/fr/acceptabilite-data-center/'>l'acceptabilité des data centers</a>, <a href='/fr/carte/'>la carte des sites</a> et <a href='/fr/methodologie/'>la méthode</a>.</p>` },
  ],

  details: [
    { resume: "En savoir plus — l'autorité environnementale, ça vaut quoi ?",
      corps: `<p>Pour les projets de cette taille, le porteur doit produire une <strong>étude d'impact</strong>. Un organisme distinct du service qui délivrera l'autorisation l'examine et rend un <strong>avis public</strong> : c'est l'<a href="${AE}" target="_blank" rel="noopener">autorité environnementale</a>, le plus souvent, en région, une <a href="${MRAE}" target="_blank" rel="noopener">mission régionale d'autorité environnementale (MRAe)</a>.</p>
      <p>Ce que cet avis <strong>est</strong> : une expertise sur la <em>qualité du dossier</em> et sur la façon dont le projet prend en compte l'environnement, assortie de recommandations. Ce qu'il <strong>n'est pas</strong> : une autorisation, ni un refus. L'avis ne décide pas du projet.</p>
      <p>Pour autant il n'est pas décoratif. Le porteur doit y <strong>répondre par écrit</strong>, et son avis comme sa réponse sont <strong>joints au dossier soumis au public</strong> ; l'autorité qui délivre le permis doit motiver sa décision au regard de ces éléments. En pratique, un avis qui pointe une lacune oblige à compléter le dossier, et sert d'appui aux élus et aux riverains pendant la consultation. <strong>C'est le document le plus utile à lire avant de se faire une opinion sur un projet</strong> — et c'est notre matière première.</p>` },

    { resume: "En savoir plus — comment le bruit d'un projet est évalué",
      corps: `<p>Avant travaux, un acousticien mesure le <strong>bruit de fond existant</strong>, de jour et de nuit, aux habitations les plus proches. Il modélise ensuite le site en fonctionnement et compare : ce qui est jugé, c'est l'<strong>écart</strong> entre les deux, pas le niveau de la machine. Des engagements sont pris en conséquence — écrans, capotages, ventilateurs à vitesse réduite la nuit, bridage des essais de groupes en soirée — et une <strong>campagne de contrôle après mise en service</strong> est en principe demandée.</p>
      <p>Deux failles classiques, visibles à la lecture des avis : un bruit de fond mesuré hors saison ou un jour mal choisi, qui gonfle la marge disponible ; et une modélisation faite à puissance de ventilation nominale, alors que les pointes réelles arrivent en canicule. D'où l'intérêt des <strong>mesures après mise en service</strong>, et de la distance aux habitations : elle, au moins, ne se renégocie pas.</p>` },
  ],
};

const EN: typeof FR = {
  // See fr/nuisances-data-center.astro: every query this page earns is about noise, not one
  // contains "nuisance". The word leads the title now; the URL stays, it is indexed.
  title: "Data center noise — how loud, how close, and what the permit says",
  metaDescription: "Data center noise: cooling that never stops, backup generators under test, fuel tanks, water abstracted. How loud, how close, and what environmental assessments actually document.",
  tagline: "Independent observatory",
  h1: "Data center nuisances",
  lead: `A data center is usually argued over its global balance sheet — electricity, climate. What is experienced from the street is more concrete: continuous <strong>noise</strong>, <strong>backup generators</strong> under test, <strong>fuel tanks</strong>, <strong>water</strong> abstracted and discharged. Across the 41 French <a href="${AE}" target="_blank" rel="noopener">environmental authority</a> opinions we reviewed, backup generators come up most often, ahead of fuel tanks and noise.`,

  questionsH2: "The questions people ask us",
  questions: [
    {
      q: "How far away from a data center is considered safe?",
      r: `<p>There is <strong>no regulated distance</strong> between a data center and homes. What the rules govern is not separation but <strong>emergence</strong>: how much the noise rises at the neighbour's when the plant runs. The French order of 23 January 1997 allows <strong>+6&nbsp;dB(A) by day and +4&nbsp;dB(A) at night</strong> at the neighbour's when ambient noise is between 35 and 45&nbsp;dB(A), +5 and +3 above that; below 35&nbsp;dB(A), emergence does not apply and only the levels set at the site boundary count.</p>
      <p>The consequence runs against intuition: <strong>the same machine does not have the same effect everywhere</strong>. In very quiet countryside a machine stands out far more, even when the rule is met, while an industrial district absorbs it. Two houses the same distance from two identical sites do not live the same life.</p>
      <p>That is why we publish the <strong>distance to the nearest dwellings</strong> on each fiche where we have it: it is the one parameter nobody can fix afterwards, and it should be read alongside the rest of the file. <a href='/map/'>Find the site near you on the map</a>.</p>` },
    {
      q: "Are there health risks to living near a data center?",
      r: `<p>We are not a health authority and <strong>we measure no health effect</strong> — asserting one, or denying it, would be equally dishonest. What we can say rests on the facts filed in the dossiers.</p>
      <p>What comes up most often in the environmental-authority opinions we reviewed: <strong>backup generators</strong>, <strong>fuel tanks</strong> and <strong>noise</strong>. Night-time noise is the most constant subject, because it is continuous and has no lull — that is what sets a data center apart from a building site or a road.</p>
      <p>We publish these facts <strong>next to the grade, never inside it</strong>, and we say what they rest on. To see when these questions can still change a project, read <a href='/understand/#droits'>Rights and calendar</a> (in French).</p>` },
  ],

  mesure: {
    avec: `Our corpus holds <strong>{sites} sites</strong>. A <strong>distance to the nearest dwellings</strong> is available for <strong>{habitations}</strong> of them — the one exposure indicator we compute ourselves, the same way everywhere.`,
    sans: `The <strong>distance to the nearest dwellings</strong> is the one exposure indicator we compute ourselves, the same way everywhere; we publish it on every fiche where we have it.`,
  },
  locale: "en-GB",
  sections: [
    { icone: "noise", h2: "Noise, the everyday nuisance",
      corps: `<p>A data center never stops: it continuously evacuates the heat of its machines. The noise therefore comes not from the building but from what sits on and around it — <strong>fans, dry coolers, chillers</strong> — and it is <strong>continuous, day and night</strong>. That is what sets it apart from a building site or a road: there is no lull.</p>
      <p>Three things matter more than the raw level:</p>
      <ul>
        <li><strong>The gap with background noise</strong>, not the absolute decibel. French regulation for classified installations reasons in terms of “emergence”: the order of 23 January 1997 allows <strong>+6 dB(A) by day and +4 dB(A) at night</strong> at the neighbour's when ambient noise is between 35 and 45 dB(A), +5 and +3 above that; below 35 dB(A), emergence does not apply and only the levels set at the site boundary count (at most 70 dB(A) by day and 60 dB(A) at night). The consequence: in very quiet countryside a machine stands out far more, even when the rule is met, while it disappears into an industrial district. <strong>The same equipment is not acceptable everywhere.</strong></li>
        <li><strong>The distance to the nearest dwellings.</strong> It is the one parameter nobody can fix afterwards, which is why we measure it site by site.</li>
        <li><strong>Tonality.</strong> A whine or a hum on a marked frequency is noticed far more than a diffuse rush at the same level; regulation treats it separately for that reason.</li>
      </ul>
      <p>Cooling technology changes the picture: an air-cooled site relies on large fan banks that <strong>speed up precisely during heatwaves</strong> — when windows are open. An adiabatic or water-cooled site blows less hard, but consumes water. Liquid cooling at the chip reduces fans further. <strong>There is no choice without a trade-off</strong>: noise, water and electricity are exchanged against one another.</p>` },

    { icone: "engine", h2: "Backup generators: why they count as a nuisance",
      corps: `<p>These engines produce nothing in normal operation. They exist so the site survives a grid outage — and a data center sizes its fleet to carry <strong>its entire</strong> load, cooling included, with redundancy on top. As an order of magnitude, a site of several tens of megawatts therefore lines up <strong>several dozen engines</strong> the size of a ship's. It is a backup power station, parked at the edge of town.</p>
      <p>Neighbours do not hear them during outages, which are rare. They hear them during the <strong>periodic tests</strong> that are required to guarantee the engines will start: typically one test per month per machine, plus a longer load test once a year. A site with thirty engines therefore runs tests <strong>very regularly</strong>, and that is by far the first source of friction in the files we read.</p>
      <p>From what point is it “a lot”? Two markers rather than a figure: the fleet's <strong>aggregate power</strong> — beyond a certain thermal threshold it moves the installation into a more demanding authorisation regime for classified installations — and the <strong>ratio between that power and the size of the municipality</strong>. It is the second ratio that explains why the same project passes unnoticed in an industrial zone and stalls elsewhere.</p>` },

    { icone: "fuel", h2: "Fuel tanks: quantity before substance",
      corps: `<p>Generators mean reserves: the engines must run for hours, sometimes days, without a delivery. A file therefore declares a <strong>storage volume</strong>, and that volume is what we record.</p>
      <p>The declared fuel varies: some opinions declare hydrotreated vegetable oil, others heating oil or diesel.</p>
      <p>So what? The substance matters less than three things:</p>
      <ul>
        <li><strong>The quantity stored.</strong> That is what measures the risk: a few cubic metres and several hundred are not managed the same way, and it is volume thresholds — not the nature of the product — that trigger the heaviest obligations.</li>
        <li><strong>Containment.</strong> Double-skinned tanks, retention bunds able to hold both the fuel and the water used to fight a fire: that is where most of it is decided. An uncontained spill near a drinking-water catchment or a watercourse is the scenario that worries the authorities.</li>
        <li><strong>What comes out of the exhaust during tests.</strong> Nitrogen oxides and particulates, at roof height, during working hours.</li>
      </ul>
      <p>So what is virtuous? <strong>Less volume, better contained</strong>, and a cleaner fuel. Hydrotreated vegetable oil clearly reduces emissions and is not fossil — but it burns, and it is stored in the same tanks: it improves the balance, it does not remove the risk.</p>` },

    { icone: "water", h2: "Water: the volume, but also the discharge",
      corps: `<p>Cooling with water costs far less electricity than cooling with air — the same trade-off as above, seen from the other side. Two questions follow: <strong>how much</strong> is abstracted, and <strong>from which resource</strong>. A modest volume taken from a catchment already stressed in summer weighs more than a large volume taken elsewhere.</p>
      <p>Discharge is the forgotten half: the water leaves <strong>warmer</strong>, more concentrated in salts, and treated against scaling and legionella. For a municipality the question is not only “how much”, but “<strong>to where, at what temperature, with what treatment</strong>”.</p>` },

    { icone: "energy", h2: "Electricity: the nuisance you cannot see",
      corps: `<p>It is neither heard nor smelt, yet it often decides. A high-power connection consumes grid capacity that the territory's other uses — industry, housing, transport — will not have for years, and its queue is counted in years. It is also what makes the generator fleet so large: the more powerful the site, the more imposing its backup.</p>` },

    { icone: "hidden", h2: "The “hidden” part",
      corps: `<p>An operator presents itself through its energy efficiency. It rarely highlights its generators, its tanks or the acoustic modelling the environmental authority requires of it. <strong>The gap between a communication brochure and the content of an assessment file is, in itself, information</strong> — and it is the raw material of this page.</p>` },

    { icone: "hazard", h2: "When the site itself carries a hazard",
      corps: `<p>Some projects store fuel in quantity on site, lithium-ion batteries, sometimes hydrogen. The site then <strong>carries</strong> a hazard instead of merely enduring one — that is no longer a nuisance but a risk, handled in the hazard study. We publish these elements <strong>as information, next to the grade</strong>, for as long as coverage does not allow grading them without distorting comparison between sites.</p>` },

    { icone: "measure", h2: "Where our measurement stands",
      corps: `<p>{mesure} The nuisance detail comes from the <strong>41 environmental opinions reviewed</strong>: projects that went through assessment, <strong>not the whole estate</strong>. These facts are published <strong>next to the grade, not inside it</strong>.</p>
      <p>See <a href='/acceptability-of-data-centers/'>data center acceptability</a>, <a href='/map/'>the map</a> and <a href='/methodology/'>the method</a>.</p>` },
  ],

  details: [
    { resume: "More — what is an environmental authority opinion worth?",
      corps: `<p>For projects of this size the developer must produce an <strong>impact assessment</strong>. A body separate from the service that will grant the permit examines it and issues a <strong>public opinion</strong>: in France, the <a href="${AE}" target="_blank" rel="noopener">environmental authority</a>, most often a regional <a href="${MRAE}" target="_blank" rel="noopener">mission (MRAe)</a>.</p>
      <p>What that opinion <strong>is</strong>: an expert view on the <em>quality of the file</em> and on how the project accounts for the environment, with recommendations. What it <strong>is not</strong>: an authorisation, nor a refusal. The opinion does not decide the project.</p>
      <p>It is not decorative either. The developer must <strong>answer it in writing</strong>, and both opinion and answer are <strong>attached to the file put to public consultation</strong>; the permitting authority must justify its decision in their light. In practice an opinion that points to a gap forces the file to be completed, and gives elected officials and residents something solid to stand on. <strong>It is the single most useful document to read before forming a view on a project</strong> — and it is our raw material.</p>` },

    { resume: "More — how a project's noise is assessed",
      corps: `<p>Before construction, an acoustician measures the <strong>existing background noise</strong>, by day and by night, at the nearest dwellings. The site in operation is then modelled and compared: what is judged is the <strong>gap</strong> between the two, not the machine's own level. Commitments follow — screens, enclosures, fans slowed at night, generator tests barred in the evening — and a <strong>verification campaign after commissioning</strong> is normally required.</p>
      <p>Two classic weaknesses, visible when reading the opinions: background noise measured out of season or on a poorly chosen day, which inflates the available headroom; and modelling done at nominal fan power when the real peaks arrive in a heatwave. Hence the value of <strong>post-commissioning measurements</strong> — and of distance to dwellings, which at least cannot be renegotiated.</p>` },
  ],
};


// ── NÉERLANDAIS — EN PRÉPARATION, PAS ENCORE SERVI (voir `content/langues.ts`).
// ⚠️ Les valeurs ci-dessous sont encore LE TEXTE FRANÇAIS, copié tel quel. Elles sont là
// pour qu'un traducteur natif ait la source sous les yeux, à sa place dans la structure.
// Elles NE DOIVENT PAS partir en ligne : `nl` n'est pas dans `LANGUES_VIVANTES`, et
// `test_une_langue_ne_devient_vivante_que_traduite` refuse de l'y faire entrer tant que
// ses valeurs sont celles du français.
const NL: typeof FR = {
  // Même leçon SEO que le FR : le lecteur cherche « geluid », pas « hinder » — le titre mène
  // avec le mot cherché, le h1 garde le concept.
  title: "Het geluid van een datacenter — hoeveel, op welke afstand, wat er vastligt",
  metaDescription: "Het geluid van een datacenter: continue koeling, noodaggregaten die proefdraaien, brandstoftanks, onttrokken water. Hoeveel, op welke afstand, en wat milieuadviezen werkelijk documenteren.",
  tagline: "Onafhankelijk observatorium",
  h1: "De hinder van datacenters",
  lead: `Een datacenter wordt vaak besproken op zijn totale balans — de elektriciteit, het klimaat. Wat u vanaf de straat meemaakt, is concreter: continu <strong>geluid</strong>, <strong>noodaggregaten</strong> die proefdraaien, <strong>brandstoftanks</strong>, <strong>water</strong> dat wordt onttrokken en geloosd. In de 41 adviezen van de <a href="${AE}" target="_blank" rel="noopener">Franse milieuautoriteit</a> die we hebben doorgenomen, komen de noodaggregaten het vaakst terug, vóór de brandstoftanks en het geluid.`,

  questionsH2: "De vragen die men ons stelt",
  questions: [
    {
      q: "Op welke afstand van een datacenter woont u rustig?",
      r: `<p>Er bestaat <strong>geen enkele reglementaire afstand</strong> tussen een datacenter en woningen. Wat de regelgeving vastlegt is niet de afstand maar de <strong>geluidstoename</strong>: hoeveel het geluid bij de buren stijgt wanneer de installatie draait. Het Franse besluit van 23 januari 1997 staat bij de buren <strong>+6 dB(A) overdag en +4 dB(A) ’s nachts</strong> toe wanneer het omgevingsgeluid tussen 35 en 45 dB(A) ligt, +5 en +3 daarboven; onder 35 dB(A) geldt de geluidstoename niet en tellen alleen de niveaus die aan de terreingrens zijn vastgelegd.</p>
      <p>Het gevolg is contra-intuïtief: <strong>dezelfde machine heeft niet overal hetzelfde effect</strong>. In een heel stille plattelandsomgeving valt een machine veel meer op, ook wanneer de regel wordt nageleefd, waar een industriezone haar opslokt. Twee huizen op gelijke afstand van twee identieke sites beleven dus niet hetzelfde.</p>
      <p>Daarom publiceren we op elke fiche, waar we ze hebben, de <strong>afstand tot de dichtstbijzijnde woningen</strong>: de enige parameter die niemand achteraf kan bijstellen, en u leest hem samen met de rest van het dossier. <a href='/nl/kaart/'>Zoek de site bij u in de buurt op de kaart</a>.</p>` },
    {
      q: "Is wonen bij een datacenter een gezondheidsrisico?",
      r: `<p>We zijn geen gezondheidsautoriteit en <strong>we meten geen enkel gezondheidseffect</strong> — het bevestigen of het ontkennen zou even oneerlijk zijn. Wat we kunnen zeggen, steunt op de feiten in de dossiers.</p>
      <p>Wat het vaakst terugkomt in de milieuadviezen die we hebben doorgenomen: de <strong>noodaggregaten</strong>, de <strong>brandstoftanks</strong> en het <strong>geluid</strong>. Het nachtelijke geluid is het meest constante onderwerp, omdat het continu is en geen pauze kent — dat onderscheidt een datacenter van een bouwplaats of een weg.</p>
      <p>We publiceren deze elementen <strong>naast het cijfer, nooit erin</strong>, en we zeggen waarop ze steunen. Om te begrijpen wanneer deze vragen in een procedure aan bod komen: zie <a href='/nl/datacenters-begrijpen/#rechten'>Rechten en tijdpad</a>.</p>` },
  ],

  mesure: {
    avec: `Ons corpus telt <strong>{sites} sites</strong>. Een meting van de <strong>afstand tot de dichtstbijzijnde woningen</strong> is beschikbaar voor <strong>{habitations}</strong> ervan — de enige blootstellingsindicator die we zelf berekenen, overal op dezelfde manier.`,
    sans: `De <strong>afstand tot de dichtstbijzijnde woningen</strong> is de enige blootstellingsindicator die we zelf berekenen, overal op dezelfde manier; we publiceren haar op elke fiche waar we haar hebben.`,
  },
  locale: "nl-NL",
  sections: [
    { icone: "noise", h2: "Het geluid, de hinder van elke dag",
      corps: `<p>Een datacenter stopt nooit: het voert permanent de warmte van zijn machines af. Het geluid komt dus niet van het gebouw maar van wat erop en eromheen staat — <strong>ventilatoren, drycoolers, koelmachines</strong> — en het is <strong>continu, dag en nacht</strong>. Dat onderscheidt het van een bouwplaats of een weg: er is geen stilte tussendoor.</p>
      <p>Drie dingen tellen zwaarder dan het ruwe niveau:</p>
      <ul>
        <li><strong>Het verschil met het achtergrondgeluid</strong>, niet de absolute decibel. De Franse regelgeving voor geklasseerde installaties redeneert in geluidstoename (‘émergence’): het besluit van 23 januari 1997 staat bij de buren <strong>+6 dB(A) overdag en +4 dB(A) ’s nachts</strong> toe wanneer het omgevingsgeluid tussen 35 en 45 dB(A) ligt, +5 en +3 daarboven; onder 35 dB(A) geldt de geluidstoename niet en tellen alleen de niveaus aan de terreingrens (hoogstens 70 dB(A) overdag en 60 dB(A) ’s nachts). Gevolg: in een heel stille plattelandsomgeving valt een machine veel meer op, ook wanneer de regel wordt nageleefd, terwijl ze op een bedrijventerrein wegvalt. <strong>Dezelfde installatie is niet overal aanvaardbaar.</strong></li>
        <li><strong>De afstand tot de dichtstbijzijnde woningen.</strong> De enige parameter die niemand achteraf kan bijstellen — precies daarom meten we hem site voor site.</li>
        <li><strong>De tonaliteit.</strong> Een fluittoon of een gebrom op één duidelijke frequentie valt bij gelijk niveau veel meer op dan een diffuse ruis; de regelgeving behandelt hem trouwens apart.</li>
      </ul>
      <p>De koeltechnologie verandert het spel: een luchtgekoelde site koelt droog, via grote rijen ventilatoren die <strong>juist versnellen tijdens hittegolven</strong> — op het moment dat de ramen openstaan. Een adiabatische of watergekoelde site blaast minder hard, maar verbruikt water. Vloeistofkoeling vlak bij de chips vermindert de ventilatoren nog verder. <strong>Er bestaat geen keuze zonder keerzijde</strong>: geluid, water en elektriciteit worden tegen elkaar geruild.</p>` },

    { icone: "engine", h2: "De noodaggregaten: waarom dat hinder is",
      corps: `<p>Deze motoren produceren in normale tijden niets. Ze bestaan opdat de site een netuitval overleeft — en een datacenter dimensioneert zijn machinepark om <strong>de volledige</strong> last te dragen, koeling inbegrepen, met redundantie. In orde van grootte zet een site van enkele tientallen megawatt dus <strong>tientallen motoren</strong> neer van het formaat van scheepsmotoren. Het is een elektriciteitscentrale in reserve, aan de rand van de stad.</p>
      <p>De buurt hoort ze niet bij stroomuitval, die zeldzaam is. Ze hoort ze bij de <strong>periodieke proeven</strong>, verplicht om te garanderen dat ze zullen starten: doorgaans één proef per maand per machine, plus één langere proef onder last per jaar. Een site met dertig motoren heeft dus <strong>zeer regelmatig</strong> proeven, en dat is veruit de grootste bron van wrevel in de dossiers die we lezen.</p>
      <p>Vanaf wanneer is het ‘veel’? Twee ijkpunten in plaats van één getal: het <strong>gecumuleerde vermogen</strong> van het machinepark — boven een bepaalde thermische drempel valt de installatie onder een strenger vergunningsregime voor geklasseerde installaties — en de <strong>verhouding tussen dat vermogen en de omvang van de gemeente</strong>. Die tweede verhouding verklaart waarom hetzelfde project geruisloos passeert in een industriezone en elders vastloopt.</p>` },

    { icone: "fuel", h2: "De brandstoftanks: eerst de hoeveelheid, dan de soort",
      corps: `<p>Wie aggregaten zegt, zegt voorraad: de motoren moeten uren, soms dagen, kunnen draaien zonder levering. Een dossier geeft dus een <strong>opslagvolume</strong> op, en dat volume noteren wij.</p>
      <p>De opgegeven brandstof varieert: sommige adviezen vermelden HVO (waterstofbehandelde plantaardige olie), andere stookolie of diesel.</p>
      <p>En dus? De brandstofsoort telt minder dan drie dingen:</p>
      <ul>
        <li><strong>De opgeslagen hoeveelheid.</strong> Zíj meet het risico: enkele kubieke meters en meerdere honderden beheer je niet op dezelfde manier, en het zijn volumedrempels — niet de aard van het product — die de zwaarste verplichtingen in werking stellen.</li>
        <li><strong>De opvang.</strong> Dubbelwandige tanks, opvangbekkens die zowel de brandstof als het bluswater van een brand kunnen vasthouden: dáár draait het om. Een niet-opgevangen lek nabij een drinkwaterwinning of een waterloop is het scenario dat de vergunningverleners zorgen baart.</li>
        <li><strong>Wat er tijdens de proeven uit de uitlaat komt.</strong> Stikstofoxiden en fijnstof, op dakhoogte, tijdens kantooruren.</li>
      </ul>
      <p>Wat is dan de goede aanpak? <strong>Minder volume, beter ingesloten</strong>, en een brandstof die minder uitstoot. HVO vermindert de emissies duidelijk en is niet fossiel — maar ze brandt en wordt opgeslagen in dezelfde tanks: ze verbetert de balans, ze heft het risico niet op.</p>` },

    { icone: "water", h2: "Het water: het volume, maar ook de lozing",
      corps: `<p>Koelen met water kost veel minder elektriciteit dan koelen met lucht — dezelfde afweging als hierboven, van de andere kant bekeken. Twee vragen dringen zich dan op: <strong>hoeveel</strong> wordt onttrokken, en <strong>uit welke voorraad</strong>. Een bescheiden volume uit een stroomgebied dat ’s zomers al onder druk staat, weegt zwaarder dan een groot volume elders.</p>
      <p>De lozing is de vergeten helft van het onderwerp: het water komt er <strong>warmer</strong> uit, zouter, en behandeld tegen kalkaanslag en legionella. De vraag voor een gemeente is dus niet alleen ‘hoeveel’, maar ‘<strong>waarheen, op welke temperatuur, met welke behandeling</strong>’.</p>` },

    { icone: "energy", h2: "De elektriciteit: de hinder die u niet ziet",
      corps: `<p>Ze is niet te horen en niet te ruiken, maar zij beslist vaak. Een aansluiting met groot vermogen verbruikt netcapaciteit die de andere behoeften van het gebied — industrie, wonen, vervoer — jarenlang niet meer zullen hebben, en de wachtrij loopt in de jaren. Het is ook wat het aggregatenpark zo groot maakt: hoe krachtiger de site, hoe zwaarder zijn reserve.</p>` },

    { icone: "hidden", h2: "Het ‘verborgene’",
      corps: `<p>Een exploitant presenteert zich met zijn energie-efficiëntie. Hij zet zelden zijn noodaggregaten, zijn tanks of de akoestische modellering die de milieuautoriteit hem vraagt in de etalage. <strong>De kloof tussen een communicatiefolder en de inhoud van een beoordelingsdossier is op zichzelf informatie</strong> — en dat is het materiaal van deze pagina.</p>` },

    { icone: "hazard", h2: "Wanneer de site zelf een risico draagt",
      corps: `<p>Sommige projecten slaan ter plaatse grote hoeveelheden brandstof op, lithium-ionbatterijen, soms waterstof. De site <strong>draagt</strong> dan een gevaar, in plaats van het alleen te ondergaan — dat is geen hinder meer, dat is een risico, en het hoort thuis in de veiligheidsstudie. We publiceren deze elementen <strong>als informatie, naast het cijfer</strong>, zolang de dekking niet toelaat ze te beoordelen zonder de vergelijking tussen sites te vertekenen.</p>` },

    { icone: "measure", h2: "Waar onze meting staat",
      corps: `<p>{mesure} Het detail van de hinder komt uit de <strong>41 doorgenomen milieuadviezen</strong>: de projecten die een beoordeling doorliepen, <strong>niet het hele park</strong>. Deze feiten worden gepubliceerd <strong>naast het cijfer, niet erin</strong>.</p>
      <p>Zie <a href='/nl/acceptatie-datacenter/'>de maatschappelijke acceptatie van datacenters</a>, <a href='/nl/kaart/'>de kaart van de sites</a> en <a href='/nl/methodologie/'>de methode</a>.</p>` },
  ],

  details: [
    { resume: "Meer weten — wat is zo’n milieuadvies waard?",
      corps: `<p>Voor projecten van deze omvang moet de initiatiefnemer in Frankrijk een <strong>milieueffectrapport (MER)</strong> opstellen. Een instantie die losstaat van de dienst die de vergunning zal verlenen, onderzoekt die en brengt een <strong>openbaar advies</strong> uit: de <a href="${AE}" target="_blank" rel="noopener">milieuautoriteit</a>, in de regio’s meestal een <a href="${MRAE}" target="_blank" rel="noopener">mission régionale d’autorité environnementale (MRAe)</a>.</p>
      <p>Wat dit advies <strong>is</strong>: een expertise over de <em>kwaliteit van het dossier</em> en over hoe het project het milieu meeneemt, met aanbevelingen. Wat het <strong>niet</strong> is: een vergunning, en ook geen weigering. Het advies beslist niet over het project.</p>
      <p>Toch is het niet decoratief. De initiatiefnemer moet er <strong>schriftelijk op antwoorden</strong>, en advies én antwoord worden <strong>bij het dossier voor het publiek gevoegd</strong>; de overheid die de vergunning verleent, moet haar beslissing in het licht van die stukken motiveren. In de praktijk dwingt een advies dat een lacune aanwijst tot aanvulling van het dossier, en het dient bestuurders en omwonenden tot steun tijdens de raadpleging. <strong>Het is het nuttigste document om te lezen vóór u zich een mening over een project vormt</strong> — en het is onze grondstof.</p>` },

    { resume: "Meer weten — hoe het geluid van een project wordt beoordeeld",
      corps: `<p>Vóór de bouw meet een akoesticus het <strong>bestaande achtergrondgeluid</strong>, dag en nacht, bij de dichtstbijzijnde woningen. Daarna modelleert hij de site in bedrijf en vergelijkt: beoordeeld wordt het <strong>verschil</strong> tussen beide, niet het niveau van de machine. Daar horen toezeggingen bij — schermen, omkastingen, ventilatoren op lagere snelheid ’s nachts, beperking van de aggregaatproeven in de avond — en in beginsel wordt een <strong>controlecampagne na ingebruikname</strong> gevraagd.</p>
      <p>Twee klassieke zwakke plekken, zichtbaar bij lezing van de adviezen: een achtergrondgeluid gemeten buiten het seizoen of op een slecht gekozen dag, wat de beschikbare marge opblaast; en een modellering op nominaal ventilatievermogen, terwijl de echte pieken bij hittegolven komen. Vandaar het belang van <strong>metingen na ingebruikname</strong> — en van de afstand tot de woningen: die valt tenminste niet te heronderhandelen.</p>` },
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
  title: "Der Lärm eines Rechenzentrums – wie viel, in welcher Entfernung, was geschrieben steht",
  metaDescription: "Der Lärm eines Rechenzentrums: Dauerkühlung, Probeläufe von Notstromaggregaten, Kraftstofftanks, entnommenes Wasser. Wie viel, in welcher Entfernung und was die Umweltstellungnahmen tatsächlich dokumentieren.",
  tagline: "Unabhängige Beobachtungsstelle",
  h1: "Die Belästigungen durch Rechenzentren",
  lead: `Über ein Rechenzentrum wird oft anhand seiner Gesamtbilanz diskutiert – Strom, Klima. Was man von der Straße aus erlebt, ist konkreter: ununterbrochener <strong>Lärm</strong>, <strong>Notstromaggregate</strong> im Probelauf, <strong>Kraftstofftanks</strong>, <strong>Wasser</strong>, das entnommen und wieder eingeleitet wird. In den 41 von uns ausgewerteten Stellungnahmen der <a href="${AE}" target="_blank" rel="noopener">französischen Umweltbehörde (autorité environnementale)</a> werden die Notstromaggregate am häufigsten genannt, vor den Kraftstofftanks und dem Lärm.`,

  questionsH2: "Die Fragen, die uns gestellt werden",
  questions: [
    {
      q: "In welcher Entfernung von einem Rechenzentrum kann man ruhig leben?",
      r: `<p>In Frankreich gibt es <strong>keinen gesetzlichen Mindestabstand</strong> zwischen einem Rechenzentrum und Wohnhäusern. Geregelt wird nicht die Entfernung, sondern die <strong>Pegelerhöhung</strong>: wie stark der Lärm beim Nachbarn ansteigt, wenn die Anlage in Betrieb ist. Die französische Verordnung (arrêté) vom 23. Januar 1997 lässt beim Nachbarn <strong>+6&nbsp;dB(A) tagsüber und +4&nbsp;dB(A) nachts</strong> zu, wenn der Umgebungslärm zwischen 35 und 45&nbsp;dB(A) liegt, darüber +5 und +3; unter 35&nbsp;dB(A) gilt die Pegelerhöhung nicht, und es zählen nur die an der Grundstücksgrenze festgelegten Pegel.</p>
<p>Die Folge ist kontraintuitiv: <strong>Dieselbe Maschine wirkt nicht überall gleich</strong>. In einer sehr ruhigen ländlichen Gegend fällt eine Maschine viel stärker auf, auch wenn die Regel eingehalten wird, während sie in einem Industriegebiet untergeht. Zwei Häuser in gleicher Entfernung von zwei identischen Standorten erleben also nicht dasselbe.</p>
<p>Deshalb veröffentlichen wir in jedem Profil die <strong>Entfernung zu den nächsten Wohnhäusern</strong>, sofern sie uns vorliegt: Sie ist der einzige Parameter, den niemand nachträglich korrigieren kann, und sie ist zusammen mit den übrigen Unterlagen zu lesen. <a href='${cheminDePage("de", "carte")}'>Suchen Sie den Standort in Ihrer Nähe auf der Karte</a>.</p>` },
    {
      q: "Ist es gesundheitlich riskant, in der Nähe eines Rechenzentrums zu leben?",
      r: `<p>Wir sind keine Gesundheitsbehörde, und <strong>wir messen keine gesundheitlichen Auswirkungen</strong> – sie zu behaupten oder zu bestreiten, wäre gleichermaßen unredlich. Was wir sagen können, beruht auf den Fakten in den Unterlagen.</p>
<p>Was in den von uns ausgewerteten Stellungnahmen der Umweltbehörde am häufigsten vorkommt: die <strong>Notstromaggregate</strong>, die <strong>Kraftstofftanks</strong> und der <strong>Lärm</strong>. Der nächtliche Lärm ist das beständigste Thema, weil er ununterbrochen ist und keine Pause kennt – das unterscheidet ein Rechenzentrum von einer Baustelle oder einer Straße.</p>
<p>Wir veröffentlichen diese Elemente <strong>neben der Bewertung, nie in ihr</strong>, und wir sagen, worauf sie beruhen. Wann sich diese Fragen in einem Verfahren stellen, erfahren Sie unter <a href='${cheminDePage("de", "comprendre")}#rights'>Rechte und Zeitplan</a>.</p>` },
  ],

  mesure: {
    avec: `Unser Korpus umfasst <strong>{sites} Standorte</strong>. Eine Messung der <strong>Entfernung zu den nächsten Wohnhäusern</strong> liegt für <strong>{habitations}</strong> von ihnen vor – der einzige Expositionsindikator, den wir selbst berechnen, überall auf dieselbe Weise.`,
    sans: `Die <strong>Entfernung zu den nächsten Wohnhäusern</strong> ist der einzige Expositionsindikator, den wir selbst berechnen, überall auf dieselbe Weise; wir veröffentlichen sie in jedem Profil, für das sie uns vorliegt.`,
  },
  locale: "de-DE",
  sections: [
    { icone: "noise", h2: "Der Lärm, die alltägliche Belästigung",
      corps: `<p>Ein Rechenzentrum steht nie still: Es führt ununterbrochen die Wärme seiner Maschinen ab. Der Lärm kommt also nicht vom Gebäude, sondern von dem, was darauf und darum herum steht – <strong>Ventilatoren, Rückkühler, Kältemaschinen</strong> –, und er ist <strong>ununterbrochen, tags und nachts</strong>. Das unterscheidet ihn von einer Baustelle oder einer Straße: Es gibt keine ruhigen Phasen.</p>
<p>Drei Dinge zählen mehr als der reine Pegel:</p>
<ul>
<li><strong>Der Abstand zum Hintergrundgeräusch</strong>, nicht der absolute Dezibelwert. Das französische Recht der klassifizierten Anlagen (ICPE) arbeitet mit der „Emergenz“, der Pegelerhöhung: Die Verordnung vom 23. Januar 1997 lässt beim Nachbarn <strong>+6 dB(A) tagsüber und +4 dB(A) nachts</strong> zu, wenn der Umgebungslärm zwischen 35 und 45 dB(A) liegt, darüber +5 und +3; unter 35 dB(A) gilt die Pegelerhöhung nicht, und es zählen nur die an der Grundstücksgrenze festgelegten Pegel (höchstens 70 dB(A) tagsüber und 60 dB(A) nachts). Folge: In einer sehr ruhigen ländlichen Gegend fällt eine Maschine viel stärker auf, auch wenn die Regel eingehalten wird, während sie in einem Gewerbegebiet untergeht. <strong>Dieselbe Anlage ist nicht überall akzeptabel.</strong></li>
<li><strong>Die Entfernung zu den nächsten Wohnhäusern.</strong> Sie ist der einzige Parameter, den niemand nachträglich korrigieren kann, und deshalb messen wir ihn Standort für Standort.</li>
<li><strong>Die Tonhaltigkeit.</strong> Ein Pfeifen oder Brummen auf einer ausgeprägten Frequenz fällt bei gleichem Pegel viel stärker auf als ein diffuses Rauschen; die Regulierung behandelt es deshalb gesondert.</li>
</ul>
<p>Die Kühltechnik verändert die Lage: Ein luftgekühlter Standort setzt auf große Ventilatorenreihen, die <strong>gerade bei Hitzewellen schneller laufen</strong> – wenn die Fenster offen stehen. Ein adiabatisch oder mit Wasser gekühlter Standort ist leiser, verbraucht aber Wasser. Flüssigkeitskühlung direkt an den Chips reduziert die Ventilatoren weiter. <strong>Es gibt keine Wahl ohne Kehrseite</strong>: Lärm, Wasser und Strom werden gegeneinander abgewogen.</p>` },

    { icone: "engine", h2: "Die Notstromaggregate: warum sie eine Belästigung sind",
      corps: `<p>Diese Motoren erzeugen im Normalbetrieb nichts. Sie sind dafür da, dass der Standort einen Netzausfall übersteht – und ein Rechenzentrum dimensioniert seinen Bestand so, dass er <strong>die gesamte</strong> Last trägt, Kühlung inklusive, mit Redundanz. Der Größenordnung nach hat ein Standort mit mehreren Dutzend Megawatt also <strong>mehrere Dutzend Motoren</strong> von der Größe eines Schiffsmotors. Das ist ein Notkraftwerk am Stadtrand.</p>
<p>Die Nachbarschaft hört sie nicht bei Stromausfällen, die selten sind. Sie hört sie bei den <strong>regelmäßigen Probeläufen</strong>, die vorgeschrieben sind, damit sie sicher anspringen: typischerweise ein Probelauf pro Monat und Maschine, dazu einmal jährlich ein längerer Lastlauf. Ein Standort mit dreißig Motoren hat also <strong>sehr regelmäßig</strong> Probeläufe, und das ist in den Unterlagen, die wir lesen, mit Abstand der häufigste Anlass für Spannungen.</p>
<p>Ab wann ist es „viel“? Zwei Anhaltspunkte statt einer Zahl: die <strong>Gesamtleistung</strong> der Aggregate – oberhalb einer bestimmten thermischen Schwelle fällt die Anlage unter ein strengeres Genehmigungsregime für klassifizierte Anlagen (ICPE) – und das <strong>Verhältnis dieser Leistung zur Größe der Gemeinde</strong>. Dieses zweite Verhältnis erklärt, warum dasselbe Projekt in einem Industriegebiet geräuschlos durchgeht und anderswo blockiert wird.</p>` },

    { icone: "fuel", h2: "Die Kraftstofftanks: erst die Menge, dann der Stoff",
      corps: `<p>Wer Aggregate hat, braucht Vorräte: Die Motoren müssen mehrere Stunden, manchmal mehrere Tage ohne Lieferung laufen können. Die Unterlagen geben daher ein <strong>Lagervolumen</strong> an, und dieses Volumen erfassen wir.</p>
<p>Der angegebene Kraftstoff variiert: Manche Stellungnahmen nennen hydriertes Pflanzenöl, andere Heizöl oder Diesel.</p>
<p>Und? Der Stoff zählt weniger als drei Dinge:</p>
<ul>
<li><strong>Die gelagerte Menge.</strong> Sie bestimmt das Risiko: Einige Kubikmeter und mehrere hundert werden nicht gleich gehandhabt, und es sind Mengenschwellen – nicht die Art des Produkts –, die die strengsten Pflichten auslösen.</li>
<li><strong>Die Rückhaltung.</strong> Doppelwandige Tanks, Auffangbecken, die sowohl den Kraftstoff als auch das Löschwasser eines Brandes zurückhalten können: Hier entscheidet sich das Wesentliche. Ein nicht zurückgehaltener Austritt in der Nähe einer Trinkwasserfassung oder eines Gewässers ist das Szenario, das die Prüfbehörden beunruhigt.</li>
<li><strong>Was bei den Probeläufen aus dem Auspuff kommt.</strong> Stickoxide und Feinstaub, auf Dachhöhe, während der Arbeitszeiten.</li>
</ul>
<p>Was ist also vorbildlich? <strong>Weniger Volumen, besser zurückgehalten</strong>, und ein emissionsärmerer Kraftstoff. Hydriertes Pflanzenöl senkt die Emissionen deutlich und ist nicht fossilen Ursprungs – aber es brennt und wird in denselben Tanks gelagert: Es verbessert die Bilanz, es beseitigt nicht das Risiko.</p>` },

    { icone: "water", h2: "Das Wasser: die Menge, aber auch die Einleitung",
      corps: `<p>Mit Wasser zu kühlen kostet viel weniger Strom als mit Luft – es ist dieselbe Abwägung wie oben, von der anderen Seite betrachtet. Zwei Fragen stellen sich dann: <strong>wie viel</strong> entnommen wird und <strong>aus welcher Ressource</strong>. Eine bescheidene Menge aus einem Einzugsgebiet, das im Sommer bereits unter Druck steht, wiegt schwerer als eine große Menge anderswo.</p>
<p>Die Einleitung ist die vergessene Hälfte des Themas: Das Wasser fließt <strong>wärmer</strong> zurück, salzhaltiger und gegen Kalkablagerungen und Legionellen behandelt. Die Frage für eine Gemeinde lautet also nicht nur „wie viel“, sondern „<strong>wohin, mit welcher Temperatur, mit welcher Behandlung</strong>“.</p>` },

    { icone: "energy", h2: "Der Strom: die unsichtbare Belastung",
      corps: `<p>Man hört und riecht ihn nicht, aber oft gibt er den Ausschlag. Ein Netzanschluss mit hoher Leistung belegt Netzkapazität, die anderen Nutzungen in der Region – Industrie, Wohnen, Verkehr – über Jahre fehlen wird, und die Warteschlange dafür zählt in Jahren. Er erklärt auch, warum die Zahl der Aggregate so groß ist: Je leistungsstärker der Standort, desto umfangreicher seine Notstromversorgung.</p>` },

    { icone: "hidden", h2: "Das „Verborgene“",
      corps: `<p>Ein Betreiber präsentiert sich über seine Energieeffizienz. Seine Notstromaggregate, seine Tanks oder die Schallprognose, die die Umweltbehörde von ihm verlangt, stellt er selten heraus. <strong>Der Abstand zwischen einer Werbebroschüre und dem Inhalt einer Umweltprüfungsunterlage ist für sich genommen eine Information</strong> – und das Material dieser Seite.</p>` },

    { icone: "hazard", h2: "Wenn der Standort selbst ein Risiko darstellt",
      corps: `<p>Manche Projekte lagern vor Ort große Mengen Kraftstoff, Lithium-Ionen-Batterien oder sogar Wasserstoff. Der Standort <strong>trägt</strong> dann eine Gefahr, statt ihr nur ausgesetzt zu sein – das ist keine Belästigung mehr, sondern ein Risiko, und es wird in der Sicherheitsanalyse (étude de dangers) behandelt. Wir veröffentlichen diese Elemente <strong>zur Information, neben der Bewertung</strong>, solange die Abdeckung es nicht erlaubt, sie zu bewerten, ohne den Vergleich zwischen Standorten zu verzerren.</p>` },

    { icone: "measure", h2: "Wo unsere Messung steht",
      corps: `<p>{mesure} Die Einzelheiten zu den Belästigungen stammen dagegen aus den <strong>41 ausgewerteten Umweltstellungnahmen</strong>: aus Projekten, die eine Umweltprüfung durchlaufen haben, <strong>nicht aus dem gesamten Bestand</strong>. Diese Fakten werden <strong>neben der Bewertung veröffentlicht, nicht in ihr</strong>.</p>
<p>Siehe <a href='${cheminDePage("de", "acceptabilite")}'>die gesellschaftliche Akzeptanz von Rechenzentren</a>, <a href='${cheminDePage("de", "carte")}'>die Karte der Standorte</a> und <a href='${cheminDePage("de", "methodologie")}'>die Methode</a>.</p>` },
  ],

  details: [
    { resume: "Mehr erfahren – was ist die Stellungnahme der französischen Umweltbehörde wert?",
      corps: `<p>Für Projekte dieser Größe muss der Projektträger einen <strong>UVP-Bericht (étude d'impact)</strong> vorlegen. Eine von der genehmigenden Stelle getrennte Behörde prüft ihn und gibt eine <strong>öffentliche Stellungnahme</strong> ab: die <a href="${AE}" target="_blank" rel="noopener">Umweltbehörde (autorité environnementale)</a>, in den Regionen meist eine <a href="${MRAE}" target="_blank" rel="noopener">regionale Umweltbehörde (MRAe)</a>.</p>
<p>Was diese Stellungnahme <strong>ist</strong>: eine fachliche Prüfung der <em>Qualität der Unterlagen</em> und der Art, wie das Projekt die Umwelt berücksichtigt, mit Empfehlungen. Was sie <strong>nicht ist</strong>: eine Genehmigung oder eine Ablehnung. Die Stellungnahme entscheidet nicht über das Projekt.</p>
<p>Dennoch ist sie kein Beiwerk. Der Projektträger muss <strong>schriftlich darauf antworten</strong>, und Stellungnahme wie Antwort werden <strong>den öffentlich ausgelegten Unterlagen beigefügt</strong>; die genehmigende Behörde muss ihre Entscheidung mit Blick auf diese Elemente begründen. In der Praxis zwingt eine Stellungnahme, die eine Lücke benennt, zur Ergänzung der Unterlagen und dient Mandatsträgern und Anwohnern während der Beteiligung als Grundlage. <strong>Sie ist das nützlichste Dokument, das man lesen kann, bevor man sich eine Meinung zu einem Projekt bildet</strong> – und unser Ausgangsmaterial.</p>` },

    { resume: "Mehr erfahren – wie der Lärm eines Projekts beurteilt wird",
      corps: `<p>Vor Baubeginn misst ein Akustiker das <strong>vorhandene Hintergrundgeräusch</strong>, tagsüber und nachts, an den nächstgelegenen Wohnhäusern. Anschließend modelliert er den Standort im Betrieb und vergleicht: Beurteilt wird der <strong>Abstand</strong> zwischen beiden, nicht der Pegel der Maschine. Daraus folgen Zusagen – Schallschutzwände, Einhausungen, nachts gedrosselte Ventilatoren, eingeschränkte Probeläufe am Abend –, und eine <strong>Kontrollmessung nach Inbetriebnahme</strong> wird in der Regel verlangt.</p>
<p>Zwei klassische Schwachstellen, die beim Lesen der Stellungnahmen sichtbar werden: ein außerhalb der Saison oder an einem ungünstig gewählten Tag gemessenes Hintergrundgeräusch, das den verfügbaren Spielraum vergrößert; und eine Modellierung bei Nennleistung der Lüftung, obwohl die tatsächlichen Spitzen bei Hitzewellen auftreten. Daher der Wert der <strong>Messungen nach Inbetriebnahme</strong> und der Entfernung zu den Wohnhäusern: Über sie wird zumindest nicht nachverhandelt.</p>` },
  ],
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  title: "El ruido de un centro de datos — cuánto, a qué distancia, lo que está escrito",
  metaDescription: "El ruido de un centro de datos: refrigeración continua, grupos electrógenos en pruebas, depósitos de combustible, agua extraída. Cuánto, a qué distancia, y lo que los dictámenes ambientales documentan de verdad.",
  tagline: "Observatorio independiente",
  h1: "Las molestias de los centros de datos",
  lead: `Un centro de datos se discute a menudo por su balance global — la electricidad, el clima. Lo que se vive desde la calle es más concreto: <strong>ruido</strong> continuo, <strong>grupos electrógenos</strong> en pruebas, <strong>depósitos de combustible</strong>, <strong>agua</strong> extraída y luego vertida. En los 41 dictámenes de la <a href="${AE}" target="_blank" rel="noopener">autoridad ambiental francesa (autorité environnementale)</a> que hemos examinado uno a uno, son los grupos electrógenos los que más se repiten, por delante de los depósitos de combustible y del ruido.`,
  questionsH2: "Las preguntas que nos hacen",
  questions: [
    {
      q: "¿A qué distancia de un centro de datos se puede vivir tranquilo?",
      r: `<p>En Francia no existe <strong>ninguna distancia reglamentaria</strong> entre un centro de datos y las viviendas. Lo que la regulación encuadra no es el alejamiento sino la <strong>emergencia acústica</strong>: cuánto sube el ruido en casa del vecino cuando la instalación funciona. La orden francesa (arrêté) de 23 de enero de 1997 admite en casa del vecino <strong>+6&nbsp;dB(A) de día y +4&nbsp;dB(A) de noche</strong> cuando el ruido ambiente está entre 35 y 45&nbsp;dB(A), +5 y +3 por encima; por debajo de 35&nbsp;dB(A), la emergencia no se aplica y solo cuentan los niveles fijados en el límite del recinto.</p>
<p>La consecuencia es contraintuitiva: <strong>la misma máquina no tiene el mismo efecto en todas partes</strong>. En un campo muy tranquilo, una máquina se nota mucho más, incluso cumpliendo la regla, mientras que una zona industrial la absorbe. Dos casas a igual distancia de dos emplazamientos idénticos no viven, pues, lo mismo.</p>
<p>Por eso publicamos la <strong>distancia a las primeras viviendas</strong> en cada ficha cuando la tenemos: es el único parámetro que nadie puede corregir después, y se lee con el resto del expediente. <a href='${cheminDePage("es", "carte")}'>Busque el emplazamiento cercano a su casa en el mapa</a>.</p>` },
    {
      q: "Vivir cerca de un centro de datos, ¿es arriesgado para la salud?",
      r: `<p>No somos una autoridad sanitaria y <strong>no medimos ningún efecto sobre la salud</strong> — afirmarlo o negarlo sería igual de deshonesto. Lo que podemos decir se atiene a los hechos aportados a los expedientes.</p>
<p>Lo que más se repite en los dictámenes de la autoridad ambiental que hemos examinado: los <strong>grupos electrógenos</strong>, los <strong>depósitos de combustible</strong> y el <strong>ruido</strong>. El ruido nocturno es el tema más constante, porque es continuo y no da tregua — es lo que distingue un centro de datos de una obra o de una carretera.</p>
<p>Publicamos estos elementos <strong>junto a la calificación, nunca dentro</strong>, y decimos en qué se apoyan. Para entender en qué momento se plantean estas preguntas en un procedimiento, véase <a href='${cheminDePage("es", "comprendre")}#droits'>Derechos y calendario</a>.</p>` },
  ],
  mesure: {
    avec: `Nuestro corpus cuenta <strong>{sites} emplazamientos</strong>. Una medición de la <strong>distancia a las primeras viviendas</strong> está disponible en <strong>{habitations}</strong> de ellos — es el único indicador de exposición que calculamos nosotros mismos, en todas partes de la misma manera.`,
    sans: `La <strong>distancia a las primeras viviendas</strong> es el único indicador de exposición que calculamos nosotros mismos, en todas partes de la misma manera; la publicamos en cada ficha donde la tenemos.`,
  },
  locale: "es-ES",
  sections: [
    { icone: "noise", h2: "El ruido, la molestia de todos los días",
      corps: `<p>Un centro de datos no se detiene nunca: evacúa en permanencia el calor de sus máquinas. El ruido no viene, pues, del edificio sino de lo que está puesto encima y alrededor — <strong>ventiladores, aerorrefrigeradores, enfriadoras</strong> — y es <strong>continuo, de día y de noche</strong>. Es lo que lo distingue de una obra o de una carretera: no hay pausas.</p>
<p>Tres cosas cuentan más que el nivel bruto:</p>
<ul>
<li><strong>La diferencia con el ruido de fondo</strong>, y no el decibelio absoluto. El derecho francés de las instalaciones clasificadas (ICPE) razona en «emergencia»: la orden de 23 de enero de 1997 admite en casa del vecino <strong>+6 dB(A) de día y +4 dB(A) de noche</strong> cuando el ruido ambiente está entre 35 y 45 dB(A), +5 y +3 por encima; por debajo de 35 dB(A), la emergencia no se aplica y solo cuentan los niveles fijados en el límite del recinto (70 dB(A) de día y 60 dB(A) de noche como máximo). Consecuencia: en un campo muy tranquilo, una máquina se nota mucho más, incluso cumpliendo la regla, mientras que desaparece en un polígono de actividades. <strong>El mismo equipo no es aceptable en todas partes.</strong></li>
<li><strong>La distancia a las primeras viviendas.</strong> Es el único parámetro que nadie puede corregir después, y por esa razón lo medimos emplazamiento a emplazamiento.</li>
<li><strong>La tonalidad.</strong> Un silbido o un zumbido en una frecuencia marcada se nota, a igual nivel, mucho más que un soplo difuso; la regulación lo trata, de hecho, aparte.</li>
</ul>
<p>La tecnología de refrigeración cambia el panorama: un emplazamiento refrigerado por aire seca sobre grandes bancadas de ventiladores, que <strong>aceleran precisamente durante las olas de calor</strong> — cuando las ventanas están abiertas. Un emplazamiento adiabático o por agua sopla menos fuerte, pero consume agua. La refrigeración líquida pegada a los chips reduce aún más los ventiladores. <strong>No existe una elección sin contrapartida</strong>: el ruido, el agua y la electricidad se intercambian entre sí.</p>` },
    { icone: "engine", h2: "Los grupos electrógenos de emergencia: por qué son una molestia",
      corps: `<p>Estos motores no producen nada en tiempo normal. Existen para que el emplazamiento sobreviva a un corte de la red — y un centro de datos dimensiona su flota para sostener <strong>la totalidad</strong> de su carga, refrigeración incluida, con redundancia. En orden de magnitud, un emplazamiento de varias decenas de megavatios alinea por tanto <strong>varias decenas de motores</strong> del tamaño de los de un barco. Es una central eléctrica de emergencia, puesta al borde de la ciudad.</p>
<p>El vecindario no los oye en las averías, que son raras. Los oye en las <strong>pruebas periódicas</strong>, obligatorias para garantizar que arrancarán: típicamente una prueba al mes por máquina, más una prueba en carga más larga una vez al año. Un emplazamiento que alinea treinta motores tiene, pues, pruebas <strong>muy regularmente</strong>, y es con diferencia el primer motivo de crispación en los expedientes que leemos.</p>
<p>¿A partir de cuándo es «mucho»? Dos referencias antes que una cifra: la <strong>potencia acumulada</strong> de la flota — por encima de cierto umbral térmico, hace pasar la instalación a un régimen de autorización más exigente en el derecho francés de las instalaciones clasificadas (ICPE) — y la <strong>relación entre esa potencia y el tamaño del municipio</strong>. Es esta segunda relación la que explica que un mismo proyecto pase sin ruido en una zona industrial y se bloquee en otro lugar.</p>` },
    { icone: "fuel", h2: "Los depósitos de combustible: la cantidad antes que la materia",
      corps: `<p>Quien dice grupos dice reserva: los motores deben poder funcionar varias horas, a veces varios días, sin suministro. Un expediente declara por tanto un <strong>volumen de almacenamiento</strong>, y es ese volumen el que registramos.</p>
<p>El combustible declarado varía: algunos dictámenes declaran aceite vegetal hidrotratado, otros fuel o gasóleo.</p>
<p>¿Y entonces? La materia cuenta menos que tres cosas:</p>
<ul>
<li><strong>La cantidad almacenada.</strong> Es ella la que mide el riesgo: unos metros cúbicos y varios centenares no se gestionan de la misma manera, y son umbrales de volumen — no la naturaleza del producto — los que activan las obligaciones más pesadas.</li>
<li><strong>El confinamiento.</strong> Depósitos de doble pared, cubetos de retención capaces de retener a la vez el combustible y las aguas de extinción de un incendio: ahí se juega lo esencial. Un derrame no retenido cerca de una captación de agua potable o de un curso de agua es el escenario que inquieta a los servicios instructores.</li>
<li><strong>Lo que sale por el escape durante las pruebas.</strong> Óxidos de nitrógeno y partículas, a la altura del tejado, en horario laboral.</li>
</ul>
<p>¿Qué es lo virtuoso, entonces? <strong>Menos volumen, mejor confinado</strong>, y un combustible menos emisor. El aceite vegetal hidrotratado reduce claramente las emisiones y no es de origen fósil — pero arde y se almacena en los mismos depósitos: mejora el balance, no suprime el riesgo.</p>` },
    { icone: "water", h2: "El agua: el volumen, pero también el vertido",
      corps: `<p>Refrigerar con agua cuesta mucha menos electricidad que refrigerar con aire — es el mismo arbitraje de más arriba, visto desde el otro lado. Dos preguntas se plantean entonces: <strong>cuánto</strong> se extrae, y <strong>de qué recurso</strong>. Un volumen modesto tomado de una cuenca ya bajo presión en verano pesa más que un volumen importante tomado en otro lugar.</p>
<p>El vertido es la mitad olvidada del asunto: el agua vuelve <strong>más caliente</strong>, más concentrada en sales, y tratada contra la cal y las legionelas. La pregunta para un municipio no es, pues, solo «cuánto», sino «<strong>hacia dónde, a qué temperatura, con qué tratamiento</strong>».</p>` },
    { icone: "energy", h2: "La electricidad: la molestia que no se ve",
      corps: `<p>No se oye ni se huele, pero a menudo es ella la que decide. Una conexión de gran potencia consume una capacidad de red que los demás usos del territorio — industria, vivienda, transporte — ya no tendrán durante años, y su cola de espera se cuenta en años. Es también lo que hace tan grande la flota de grupos: cuanto más potente es el emplazamiento, más imponente es su respaldo.</p>` },
    { icone: "hidden", h2: "Lo «oculto»",
      corps: `<p>Un operador se presenta por su eficiencia energética. Rara vez pone por delante sus grupos electrógenos, sus depósitos o la modelización acústica que la autoridad ambiental le exige. <strong>La distancia entre un folleto de comunicación y el contenido de un expediente de evaluación es, en sí misma, una información</strong> — y es el material de esta página.</p>` },
    { icone: "hazard", h2: "Cuando el emplazamiento porta él mismo un riesgo",
      corps: `<p>Algunos proyectos almacenan in situ combustible en cantidad, baterías de ion-litio, incluso hidrógeno. El emplazamiento <strong>porta</strong> entonces un riesgo, en lugar de solo sufrirlo — ya no es una molestia, es un riesgo, y se trata en el estudio de peligros (étude de dangers). Publicamos estos elementos <strong>como información, junto a la calificación</strong>, mientras la cobertura no permita calificarlos sin falsear la comparación entre emplazamientos.</p>` },
    { icone: "measure", h2: "En qué punto está la medición, en nuestra casa",
      corps: `<p>{mesure} El detalle de las molestias, por su parte, viene de los <strong>41 dictámenes ambientales examinados</strong>: los proyectos que pasaron por evaluación, <strong>no el conjunto del parque</strong>. Estos hechos se publican <strong>junto a la calificación, no dentro</strong>.</p>
<p>Véase <a href='${cheminDePage("es", "acceptabilite")}'>la aceptación social de los centros de datos</a>, <a href='${cheminDePage("es", "carte")}'>el mapa de los emplazamientos</a> y <a href='${cheminDePage("es", "methodologie")}'>el método</a>.</p>` },
  ],
  details: [
    { resume: "Saber más — el dictamen de la autoridad ambiental francesa, ¿qué vale?",
      corps: `<p>Para los proyectos de este tamaño, el promotor debe producir un <strong>estudio de impacto ambiental (étude d'impact)</strong>. Un organismo distinto del servicio que concederá la autorización lo examina y emite un <strong>dictamen público</strong>: la <a href="${AE}" target="_blank" rel="noopener">autoridad ambiental (autorité environnementale)</a>, la mayoría de las veces, en las regiones, una <a href="${MRAE}" target="_blank" rel="noopener">misión regional de autoridad ambiental (MRAe)</a>.</p>
<p>Lo que este dictamen <strong>es</strong>: una pericia sobre la <em>calidad del expediente</em> y sobre la manera en que el proyecto tiene en cuenta el medio ambiente, acompañada de recomendaciones. Lo que <strong>no es</strong>: una autorización, ni una denegación. El dictamen no decide el proyecto.</p>
<p>Y sin embargo no es decorativo. El promotor debe <strong>responderle por escrito</strong>, y su dictamen como su respuesta se <strong>adjuntan al expediente sometido al público</strong>; la autoridad que concede la licencia debe motivar su decisión a la vista de estos elementos. En la práctica, un dictamen que señala una laguna obliga a completar el expediente, y sirve de apoyo a los cargos electos y a los vecinos durante la consulta. <strong>Es el documento más útil que leer antes de formarse una opinión sobre un proyecto</strong> — y es nuestra materia prima.</p>` },
    { resume: "Saber más — cómo se evalúa el ruido de un proyecto",
      corps: `<p>Antes de las obras, un acústico mide el <strong>ruido de fondo existente</strong>, de día y de noche, en las viviendas más cercanas. Luego modeliza el emplazamiento en funcionamiento y compara: lo que se juzga es la <strong>diferencia</strong> entre los dos, no el nivel de la máquina. Se toman compromisos en consecuencia — pantallas, carenados, ventiladores a velocidad reducida por la noche, limitación de las pruebas de grupos al atardecer — y en principio se exige una <strong>campaña de control tras la puesta en servicio</strong>.</p>
<p>Dos fallos clásicos, visibles al leer los dictámenes: un ruido de fondo medido fuera de temporada o un día mal elegido, que infla el margen disponible; y una modelización hecha a potencia nominal de ventilación, cuando las puntas reales llegan con la ola de calor. De ahí el interés de las <strong>mediciones tras la puesta en servicio</strong>, y de la distancia a las viviendas: ella, al menos, no se renegocia.</p>` },
  ],
};

/** La table servie au gabarit : `NUISANCES[lang]`. */
export const NUISANCES: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };

/**
 * La table avec sa phrase de mesure remplie — `nuisances(lang, sites, habitations)`.
 *
 * Les deux comptes viennent du corpus (accesseurs de `config/stats`) et valent `null` quand
 * le build n'a pas de corpus : la variante SANS chiffre sort alors, et la page reste juste.
 * Le remplacement traverse `sections` sans savoir laquelle porte le trou — sur une chaîne
 * qui ne le contient pas, c'est un passage à vide.
 */
export function nuisances(lang: Langue, sites: number | null, habitations: number | null) {
  const t = NUISANCES[lang];
  const phrase =
    sites !== null && habitations !== null
      ? t.mesure.avec
          .replace("{sites}", sites.toLocaleString(t.locale))
          .replace("{habitations}", habitations.toLocaleString(t.locale))
      : t.mesure.sans;
  return {
    ...t,
    sections: t.sections.map((s) => ({ ...s, corps: s.corps.replace("{mesure}", phrase) })),
  };
}
