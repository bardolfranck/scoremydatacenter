// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Bloc « État en direct (exploitant) » de la fiche technique (Franck 2026-12-14, « fais 2 »).
// 🔴 LIBELLÉ À TENIR : une baie OVH qui n'est pas au vert compte des SERVEURS CLIENTS qui ne
// répondent plus — jamais « panne du datacenter ». Informationnel, jamais noté.
import type { LangueDeclaree } from "./langues";

const FR = {
  titre: "État en direct (exploitant)",
  intro: "L'exploitant publie en direct l'état de ce bâtiment. C'est une information à côté de la note : elle n'entre pas dans le calcul.",
  batiment: "Bâtiment {code} sur la page d'état de {exploitant}.",
  baies: "Baies au vert : {vert} sur {total} ({pct}).",
  baiesNote: "Une baie qui n'est pas au vert signale des serveurs clients qui ne répondent plus, pas une panne du data center.",
  lien: "Voir la page en direct de l'exploitant",
  releve: "Relevé le {date}, mis à jour chaque semaine.",
  // Élision : « de Scaleway », mais « d'OVHcloud » (voyelle ; pas de h : « de Hetzner »).
  elision: (s: string): string => s.replace(/\bde ([AEIOUYaeiouyÉÈÊé])/u, "d'$1"),
};

const EN: typeof FR = {
  titre: "Live status (operator)",
  intro: "The operator publishes the live status of this building. It sits next to the grade: it is not part of the calculation.",
  batiment: "Building {code} on the {exploitant} status page.",
  baies: "Racks in the green: {vert} of {total} ({pct}).",
  baiesNote: "A rack that is not in the green reports customer servers that stopped responding, not a data center outage.",
  lien: "See the operator's live page",
  releve: "Read on {date}, updated every week.",
  elision: (s: string): string => s,
};

const NL: typeof FR = {
  titre: "Live-status (exploitant)",
  intro: "De exploitant publiceert live de status van dit gebouw. Het staat naast de score: het telt niet mee in de berekening.",
  batiment: "Gebouw {code} op de statuspagina van {exploitant}.",
  baies: "Racks in het groen: {vert} van {total} ({pct}).",
  baiesNote: "Een rack dat niet in het groen staat, meldt klantservers die niet meer reageren, geen storing van het datacenter.",
  lien: "Bekijk de livepagina van de exploitant",
  releve: "Afgelezen op {date}, elke week bijgewerkt.",
  elision: (s: string): string => s,
};

const DE: typeof FR = {
  titre: "Live-Status (Betreiber)",
  intro: "Der Betreiber veröffentlicht den Live-Status dieses Gebäudes. Die Angabe steht neben der Note und fließt nicht in die Berechnung ein.",
  batiment: "Gebäude {code} auf der Statusseite von {exploitant}.",
  baies: "Racks im grünen Bereich: {vert} von {total} ({pct}).",
  baiesNote: "Ein Rack außerhalb des grünen Bereichs meldet Kundenserver, die nicht mehr antworten, keinen Ausfall des Rechenzentrums.",
  lien: "Live-Seite des Betreibers ansehen",
  releve: "Abgelesen am {date}, wöchentlich aktualisiert.",
  elision: (s: string): string => s,
};

// ── ESPAGNOL — EN PRÉPARATION (2027-01-01). Rédigé par un agent natif (livraison `echange-es`),
// câblé ici dans la structure de l'allemand ; l'édition couvrira l'Espagne et les États-Unis.
// AUCUNE page ne le sert : `es` est dans `LANGUES_EN_PREPARATION`, et sa mise en ligne est la
// décision de Franck. Ses liens passent par `cheminDePage("es", …)`, qui retombe sur la page
// ANGLAISE de la même famille tant que `FAMILLES` n'a pas de colonne `es`.
const ES: typeof FR = {
  titre: "Estado en directo (operador)",
  intro: "El operador publica en directo el estado de este edificio. Es una información junto a la calificación: no entra en el cálculo.",
  batiment: "Edificio {code} en la página de estado de {exploitant}.",
  baies: "Racks en verde: {vert} de {total} ({pct}).",
  baiesNote: "Un rack que no está en verde señala servidores de clientes que han dejado de responder, no una avería del centro de datos.",
  lien: "Ver la página en directo del operador",
  releve: "Consultado el {date}, actualizado cada semana.",
  elision: (s: string): string => s,
};

export const ETAT_EN_DIRECT: Record<LangueDeclaree, typeof FR> = { fr: FR, en: EN, nl: NL, de: DE, es: ES };

// Nom d'affichage de l'exploitant de la page d'état (une marque, pas une traduction).
export const EXPLOITANT_LIVE: Record<string, string> = { ovh: "OVHcloud", scaleway: "Scaleway" };
