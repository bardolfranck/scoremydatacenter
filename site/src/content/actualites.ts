// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// « Dans l'actualité » (Franck 2026-12-01) : les articles de presse qui citent CE site, retenus
// par le gate du fil actu, sur le portrait (les 3 derniers) et sur la fiche technique (tous).
// Le titre de l'article et son éditeur sont des DONNÉES (headline_i18n, publisher) ; ce module
// ne porte que l'habillage. Rien de ce bloc n'entre dans la note.
//
// NL et DE : rédigés par codeur-site, relus par l'agent natif d'EU le 2026-12-01 (« fiche technique »
// = « technische fiche » NL et « technisches Profil » DE, les noms déjà servis par le portrait).

import type { LangueDeclaree } from "./langues";

const FR = {
  titre: "Dans l'actualité",
  intro: "Les articles de presse qui citent ce site, retenus par notre fil d'actualité. Ils renvoient à l'article chez son éditeur et ne comptent pas dans la note.",
  introPortrait: "Les dernières nouvelles de ce site, dans la presse. Elles ne comptent pas dans la note.",
  incident: "Incident",
  incidentTitre: "Incident d'exploitation signalé par l'article (incendie, panne, fuite, accident)",
  toutes: "Toutes les nouvelles de ce site, sur la fiche technique",
  datePattern: "{j}/{m}/{a}",
};

const EN: typeof FR = {
  titre: "In the news",
  intro: "Press articles that mention this site, selected by our news feed. Each links to the article on its publisher's site; none of them counts in the grade.",
  introPortrait: "The latest news about this site, from the press. It does not count in the grade.",
  incident: "Incident",
  incidentTitre: "Operational incident reported by the article (fire, outage, leak, accident)",
  toutes: "All news about this site, on the technical sheet",
  datePattern: "{a}-{m}-{j}",
};

const NL: typeof FR = {
  titre: "In het nieuws",
  intro: "Persartikelen die deze locatie noemen, geselecteerd door onze nieuwsfeed. Elk artikel linkt naar het artikel bij de uitgever; geen ervan telt mee in het cijfer.",
  introPortrait: "Het laatste nieuws over deze locatie, uit de pers. Het telt niet mee in het cijfer.",
  incident: "Incident",
  incidentTitre: "Door het artikel gemeld bedrijfsincident (brand, storing, lek, ongeval)",
  toutes: "Al het nieuws over deze locatie, op de technische fiche",
  datePattern: "{j}-{m}-{a}",
};

const DE: typeof FR = {
  titre: "In den Nachrichten",
  intro: "Presseartikel, die diesen Standort erwähnen, ausgewählt von unserem Nachrichten-Feed. Jeder Link führt zum Artikel beim Verlag; keiner fließt in die Bewertung ein.",
  introPortrait: "Die neuesten Nachrichten zu diesem Standort aus der Presse. Sie fließen nicht in die Bewertung ein.",
  incident: "Vorfall",
  incidentTitre: "Im Artikel gemeldeter Betriebsvorfall (Brand, Ausfall, Leck, Unfall)",
  toutes: "Alle Nachrichten zu diesem Standort im technischen Profil",
  datePattern: "{j}.{m}.{a}",
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  titre: "En la actualidad",
  intro: "Los artículos de prensa que citan este emplazamiento, seleccionados por nuestro hilo de actualidad. Cada enlace lleva al artículo en el medio que lo publicó; ninguno cuenta en la calificación.",
  introPortrait: "Las últimas noticias de este emplazamiento, en la prensa. No cuentan en la calificación.",
  incident: "Incidente",
  incidentTitre: "Incidente de explotación señalado por el artículo (incendio, avería, fuga, accidente)",
  toutes: "Todas las noticias de este emplazamiento, en la ficha técnica",
  datePattern: "{j}/{m}/{a}",
};

/** L'habillage du bloc « Dans l'actualité » : `ACTUALITES[lang]`. */
export const ACTUALITES: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };
