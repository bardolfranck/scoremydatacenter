import { LANGUES_DECLAREES, TABLES_EN_ATTENTE, type Langue, type LangueDeclaree } from "../content/langues";
import { fmtInt, fmtDec, type Lang } from "./stats";
// Libellés lisibles des valeurs catégorielles et des unités.
//
// POURQUOI. La fiche affichait la clé technique du moteur — `saturated`,
// `artificialized`, `no_stress` — en anglais, sur le site français. Une clé n'est pas
// une phrase : le lecteur doit lire ce que la donnée dit. La raison est la LISIBILITÉ,
// rien d'autre ; les clés quittent le HTML au passage, mais ce n'est pas un motif
// (le barème n'est pas publié, et « réseau saturé » se remappe aussi bien que
// `saturated`).
//
// DEUX RÈGLES D'ÉCRITURE.
// 1. Décrire le FAIT, jamais le juger — la note porte déjà le jugement (G6).
// 2. Une absence se dit « à notre connaissance » (Franck, 2026-10-05). On ne peut
//    pas prouver qu'aucun site n'existe ; on peut dire qu'un registre qui les
//    recense n'en déclare aucun. Sans cette réserve aucun A ne serait attribuable,
//    et avec elle la phrase reste vraie si un site non recensé apparaît plus tard.
//    Elle ne va QUE sur une absence : `none_within_5km`, `distant_over_5km`.
//
// Formulations validées par Franck le 2026-10-05, y compris les trois cas qu'il a
// tranchés lui-même : le profil social d'une commune (favorable / intermédiaire /
// fragile), le dossier de l'opérateur, et les retombées annoncées.

// 🔴 LE TYPE DISAIT DEUX LANGUES ET LE FICHIER EN PORTAIT TROIS. `FACTEUR_DOMINANT` était
// déclaré `{ fr; en }` alors que ses entrées portent déjà `nl` : le type mentait, et
// `astro build` ne lance pas `astro check` — donc personne ne le voyait. Une langue de plus
// est une clé OPTIONNELLE : tant qu'elle manque, `libelleValeur` rend la valeur BRUTE, pas
// l'anglais, et c'est la barrière de langue servie qui compte le trou.
//
// 🔴 ET LA BARRIÈRE N'A RIEN COMPTÉ (2026-12-03). L'allemand est arrivé sans colonne ici :
// `no_stress`, `near_1_to_5km`, `artificialized` partaient BRUTS sur 207 à 370 portraits
// /de/, et aucun contrôle ne cherchait un code — seulement « undefined » et NaN. Relevé par
// la relecture native L6. Désormais chaque libellé porte TOUTES les langues DÉCLARÉES
// (vivantes et en préparation), et un trou arrête le BUILD au chargement de ce module —
// même forme que `copie()`. La valeur brute reste le repli de `libelleValeur` pour une
// valeur que la table ne connaît pas du tout, pas pour une langue oubliée.
//
// 🔴 SAUF UNE LANGUE DONT CETTE TABLE EST DÉCLARÉE EN ATTENTE (2027-01-01, l'espagnol) :
// `TABLES_EN_ATTENTE` (content/langues.ts) dit quelle langue en préparation n'a pas encore ses
// libellés ici. Le garde la tolère tant que l'entrée court — une dette DÉCLARÉE, qui bloque
// sa mise en ligne — et réclame toutes les autres. Sans ce relevé, déclarer `es` arrêtait le
// build au chargement de ce module.
type Libelle = Record<Langue, string> & Partial<Record<LangueDeclaree, string>>;

const L = (fr: string, en: string, nl: string, de: string): Libelle => ({ fr, en, nl, de });

function exigerToutesLesLangues(nom: string, table: Record<string, Record<string, Libelle>>): void {
  const trous: string[] = [];
  for (const [indicateur, valeurs] of Object.entries(table))
    for (const [valeur, libelle] of Object.entries(valeurs))
      for (const lg of LANGUES_DECLAREES)
        if (!TABLES_EN_ATTENTE[lg]?.includes("indicatorValues") && !libelle[lg]?.trim())
          trous.push(`${indicateur}/${valeur}:${lg}`);
  if (trous.length)
    throw new Error(`${nom} : ${trous.length} libellé(s) manquant(s) — ${trous.join(", ")}`);
}

export const VALEURS: Record<string, Record<string, Libelle>> = {
  // ——— Énergie ———
  E2: {
    ample: L("capacité de raccordement largement disponible", "ample connection capacity", "ruim beschikbare aansluitcapaciteit", "Anschlusskapazität reichlich verfügbar"),
    adequate: L("capacité de raccordement suffisante", "adequate connection capacity", "voldoende aansluitcapaciteit", "ausreichende Anschlusskapazität"),
    constrained: L("capacité de raccordement contrainte", "constrained connection capacity", "beperkte aansluitcapaciteit", "eingeschränkte Anschlusskapazität"),
    saturated: L("réseau saturé au point de raccordement", "grid saturated at the connection point", "net verzadigd op het aansluitpunt", "Netz am Anschlusspunkt ausgelastet"),
  },
  E3: {
    low: L("réseau local peu encombré", "little local grid congestion", "weinig congestie op het lokale net", "geringe lokale Netzengpässe"),
    moderate: L("réseau local moyennement encombré", "moderate local grid congestion", "matige congestie op het lokale net", "mäßige lokale Netzengpässe"),
    high: L("réseau local très encombré", "heavy local grid congestion", "zware congestie op het lokale net", "starke lokale Netzengpässe"),
    critical: L("réseau local en congestion critique", "critical local grid congestion", "kritieke congestie op het lokale net", "kritische lokale Netzengpässe"),
  },
  E6: {
    raccordable: L("raccordable à un réseau de chaleur existant", "connectable to an existing heat network", "aansluitbaar op een bestaand warmtenet", "an ein bestehendes Wärmenetz anschließbar"),
    proche: L("réseau de chaleur à proximité", "heat network nearby", "warmtenet in de buurt", "Wärmenetz in der Nähe"),
    eloigne: L("aucun réseau de chaleur à proximité", "no heat network nearby", "geen warmtenet in de buurt", "kein Wärmenetz in der Nähe"),
  },
  E7: {
    realise: L("récupération de chaleur réalisée", "heat recovery in operation", "warmteterugwinning gerealiseerd", "Abwärmenutzung umgesetzt"),
    contrat_signe: L("contrat de récupération de chaleur signé", "heat-recovery contract signed", "contract voor warmteterugwinning ondertekend", "Vertrag zur Abwärmenutzung unterzeichnet"),
    etude: L("récupération de chaleur à l'étude", "heat recovery under study", "warmteterugwinning in onderzoek", "Abwärmenutzung in Prüfung"),
    intention: L("intention annoncée, sans engagement", "stated intention, no commitment", "aangekondigde intentie, zonder verbintenis", "Absicht angekündigt, ohne Verpflichtung"),
    aucun: L("aucune récupération de chaleur annoncée", "no heat recovery announced", "geen warmteterugwinning aangekondigd", "keine Abwärmenutzung angekündigt"),
  },

  // ——— Eau ———
  W1: {
    no_stress: L("zone sans stress hydrique mesuré", "no measured water stress in the area", "geen gemeten waterstress in het gebied", "kein gemessener Wasserstress im Gebiet"),
    moderate: L("stress hydrique modéré", "moderate water stress", "matige waterstress", "mäßiger Wasserstress"),
    high: L("stress hydrique élevé", "high water stress", "hoge waterstress", "hoher Wasserstress"),
    zre_or_crisis: L("zone de répartition des eaux ou arrêté de crise", "water-allocation zone or drought order", "waterverdelingszone of droogtebesluit", "Wassermangelgebiet (ZRE) oder Krisenerlass bei Dürre"),
  },
  W2: {
    very_good: L("masse d'eau en très bon état", "water body in very good status", "waterlichaam in zeer goede toestand", "Wasserkörper in sehr gutem Zustand"),
    good: L("masse d'eau en bon état", "water body in good status", "waterlichaam in goede toestand", "Wasserkörper in gutem Zustand"),
    moderate: L("masse d'eau en état moyen", "water body in moderate status", "waterlichaam in matige toestand", "Wasserkörper in mäßigem Zustand"),
    poor: L("masse d'eau en état médiocre", "water body in poor status", "waterlichaam in ontoereikende toestand", "Wasserkörper in unbefriedigendem Zustand"),
    bad: L("masse d'eau en mauvais état", "water body in bad status", "waterlichaam in slechte toestand", "Wasserkörper in schlechtem Zustand"),
  },
  W3: {
    low: L("prélèvements faibles sur le bassin", "low abstraction in the basin", "lage onttrekkingen uit het stroomgebied", "geringe Entnahmen im Einzugsgebiet"),
    moderate: L("prélèvements modérés sur le bassin", "moderate abstraction in the basin", "matige onttrekkingen uit het stroomgebied", "mäßige Entnahmen im Einzugsgebiet"),
    high: L("prélèvements élevés sur le bassin", "high abstraction in the basin", "hoge onttrekkingen uit het stroomgebied", "hohe Entnahmen im Einzugsgebiet"),
    very_high: L("prélèvements très élevés sur le bassin", "very high abstraction in the basin", "zeer hoge onttrekkingen uit het stroomgebied", "sehr hohe Entnahmen im Einzugsgebiet"),
  },
  W4: {
    closed_loop_dry: L("refroidissement en circuit fermé, sans eau", "dry closed-loop cooling", "koeling in gesloten kringloop, zonder water", "Kühlung im geschlossenen Kreislauf, ohne Wasser"),
    hybrid_adiabatic: L("refroidissement hybride adiabatique", "hybrid adiabatic cooling", "hybride adiabatische koeling", "hybride adiabatische Kühlung"),
    evaporative_open: L("refroidissement évaporatif en circuit ouvert", "open-circuit evaporative cooling", "verdampingskoeling in open kringloop", "Verdunstungskühlung im offenen Kreislauf"),
    unknown: L("technologie de refroidissement non communiquée", "cooling technology not disclosed", "koeltechniek niet bekendgemaakt", "Kühltechnik nicht angegeben"),
  },

  // ——— Foncier & biodiversité ———
  F1: {
    overlap: L("recoupe une zone naturelle protégée", "overlaps a protected natural area", "overlapt een beschermd natuurgebied", "überschneidet sich mit einem geschützten Naturgebiet"),
    adjacent_under_1km: L("zone naturelle protégée à moins de 1 km", "protected natural area within 1 km", "beschermd natuurgebied binnen 1 km", "geschütztes Naturgebiet in weniger als 1 km"),
    near_1_to_5km: L("zone naturelle protégée entre 1 et 5 km", "protected natural area 1–5 km away", "beschermd natuurgebied tussen 1 en 5 km", "geschütztes Naturgebiet in 1–5 km Entfernung"),
    distant_over_5km: L("aucune zone naturelle protégée recensée à moins de 5 km, à notre connaissance", "no protected natural area on record within 5 km, to our knowledge", "geen beschermd natuurgebied geregistreerd binnen 5 km, voor zover ons bekend", "kein geschütztes Naturgebiet im Umkreis von 5 km erfasst, nach unserem Kenntnisstand"),
  },
  F7: {
    oui: L(
      "procédure de mise en compatibilité du document d'urbanisme engagée",
      "a procedure is under way to align the planning document with the project",
      "procedure gestart om het bestemmingsplan aan het project aan te passen",
      "Verfahren zur Anpassung des Bauleitplans eingeleitet",
    ),
  },
  F2: {
    artificialized: L("terrain déjà artificialisé", "previously developed land", "reeds verhard terrein", "bereits baulich genutztes Gelände"),
    transitional: L("terrain en transition", "transitional land", "terrein in overgang", "Gelände im Übergangszustand"),
    agricultural: L("terre agricole", "farmland", "landbouwgrond", "landwirtschaftliche Fläche"),
    natural_or_enaf: L("espace naturel, agricole ou forestier", "natural, agricultural or forest land", "natuur-, landbouw- of bosgrond", "natürliche, landwirtschaftliche oder forstwirtschaftliche Fläche"),
  },
  // F3 — servi par le seul producteur SUISSE (inventaire OFEV des corridors faunistiques
  // d'importance SUPRARÉGIONALE ; régionaux et locaux non inclus), paliers fixés : dans /
  // ≤ 300 m / ≤ 1 000 m. 🔴 SANS TABLE jusqu'au 2026-12-03 : `no_interference` partait brut
  // sur 46 fiches CH, en toutes langues — vu par la relecture native L6.
  F3: {
    corridor_crossed: L("site dans un corridor faunistique suprarégional", "site inside a supra-regional wildlife corridor", "locatie in een bovenregionale faunacorridor", "Standort in einem überregionalen Wildtierkorridor"),
    corridor_nearby: L("corridor faunistique suprarégional à moins de 300 m", "supra-regional wildlife corridor within 300 m", "bovenregionale faunacorridor binnen 300 m", "überregionaler Wildtierkorridor in weniger als 300\u00a0m"),
    marginal: L("corridor faunistique suprarégional entre 300 m et 1 km", "supra-regional wildlife corridor 300 m–1 km away", "bovenregionale faunacorridor op 300 m tot 1 km", "überregionaler Wildtierkorridor in 300\u00a0m–1\u00a0km Entfernung"),
    no_interference: L("aucun corridor faunistique suprarégional à moins de 1 km", "no supra-regional wildlife corridor within 1 km", "geen bovenregionale faunacorridor binnen 1 km", "kein überregionaler Wildtierkorridor im Umkreis von 1\u00a0km"),
  },
  // F6 et F7 posent DEUX questions différentes et reçoivent la même valeur `oui` — le
  // terrain est-il déjà désigné à l'urbanisation (F6), et une procédure est-elle engagée
  // pour rendre le document compatible (F7). Un seul libellé pour les deux aurait fait
  // dire au second ce que dit le premier : c'est pourquoi la table est indexée par PAIRE
  // (indicateur, valeur) et non par valeur seule.
  F6: {
    oui: L(
      "terrain désigné à l'urbanisation dans un plan supra-communal",
      "land designated for urban development in a supra-municipal plan",
      "terrein aangewezen voor verstedelijking in een bovengemeentelijk plan",
      "Gelände in einem überörtlichen Plan als Siedlungsbereich ausgewiesen",
    ),
  },
  F5: {
    erc_complet: L("mesures éviter-réduire-compenser complètes", "full avoid-reduce-offset measures", "volledige maatregelen om te vermijden, te beperken en te compenseren", "vollständige Maßnahmen zur Vermeidung, Verminderung und zum Ausgleich"),
    partiel: L("mesures éviter-réduire-compenser partielles", "partial avoid-reduce-offset measures", "gedeeltelijke maatregelen om te vermijden, te beperken en te compenseren", "teilweise Maßnahmen zur Vermeidung, Verminderung und zum Ausgleich"),
    aucun: L("aucune mesure éviter-réduire-compenser", "no avoid-reduce-offset measures", "geen maatregelen om te vermijden, te beperken en te compenseren", "keine Maßnahmen zur Vermeidung, Verminderung oder zum Ausgleich"),
  },

  // ——— Impact local ———
  L1: {
    strong_fit: L("profil social de la commune : favorable", "municipality's social profile: favourable", "sociaal profiel van de gemeente: gunstig", "Sozialprofil der Gemeinde: günstig"),
    neutral: L("profil social de la commune : intermédiaire", "municipality's social profile: intermediate", "sociaal profiel van de gemeente: gemiddeld", "Sozialprofil der Gemeinde: mittel"),
    sensitive: L("profil social de la commune : fragile", "municipality's social profile: fragile", "sociaal profiel van de gemeente: kwetsbaar", "Sozialprofil der Gemeinde: verwundbar"),
  },
  L3: {
    none_within_5km: L("aucun site à risque technologique recensé dans un rayon de 5 km, à notre connaissance", "no technological-risk site on record within 5 km, to our knowledge", "geen industriële risicosite geregistreerd binnen een straal van 5 km, voor zover ons bekend", "keine Anlage mit technologischem Risiko im Umkreis von 5 km erfasst, nach unserem Kenntnisstand"),
    seveso_low_within_5km: L("un établissement Seveso recensé à moins de 5 km", "a Seveso establishment on record within 5 km", "een Seveso-inrichting geregistreerd binnen 5 km", "ein Seveso-Betrieb (Störfallbetrieb) in weniger als 5 km erfasst"),
    seveso_high_within_2km: L("un établissement Seveso seuil haut recensé à moins de 2 km", "an upper-tier Seveso establishment on record within 2 km", "een Seveso-inrichting met hoge drempel geregistreerd binnen 2 km", "ein Seveso-Betrieb der oberen Klasse in weniger als 2 km erfasst"),
    // v0.7.0 (2026-12-04) : zonage réglementaire officiel, prioritaire sur les bandes de distance.
    in_pprt_perimeter: L("dans le périmètre réglementaire d'un PPRT (plan de prévention des risques technologiques)", "inside a technological-risk prevention plan (PPRT) zone", "binnen de reglementaire zone van een preventieplan voor technologische risico's (PPRT)", "innerhalb der Regelungszone eines Plans zur Vorbeugung technologischer Risiken (PPRT)"),
  },
  L5: {
    documented_significant: L("retombées fiscales documentées", "documented tax revenue", "gedocumenteerde belastingopbrengsten", "belegte Steuereinnahmen"),
    announced_unquantified: L("retombées annoncées sans chiffrage", "revenue announced without figures", "aangekondigde baten, zonder bedragen", "Einnahmen angekündigt, ohne Bezifferung"),
    none: L("aucune retombée fiscale annoncée", "no tax revenue announced", "geen belastingopbrengsten aangekondigd", "keine Steuereinnahmen angekündigt"),
  },

  // ——— Transparence & gouvernance ———
  T2: {
    full_dossier_online: L("dossier complet publié en ligne", "full dossier published online", "volledig dossier online gepubliceerd", "vollständige Unterlagen online veröffentlicht"),
    partial: L("dossier partiellement publié", "dossier partially published", "dossier gedeeltelijk gepubliceerd", "Unterlagen teilweise veröffentlicht"),
    minimal: L("dossier minimal", "minimal dossier", "minimaal dossier", "minimale Unterlagen"),
    unavailable: L("dossier non accessible", "dossier not accessible", "dossier niet toegankelijk", "Unterlagen nicht zugänglich"),
  },
};
exigerToutesLesLangues("VALEURS", VALEURS);



// ─────────────────────────────────────────────────────────────────────────────────────────
// LES VALEURS DU DOSSIER ENVIRONNEMENTAL — une autre famille, un autre nommage.
//
// 🔴 Celles-là sortaient BRUTES dans les trois langues : « Carburant des groupes
// fuel_oil_or_diesel », « Valorisation de la chaleur under_study ». 43 pages servies, en
// production, en français comme en anglais. Le composant du dossier affiche `String(value)`
// — ce qui va pour un nombre et publie une clé de moteur pour une chaîne.
//
// Ce ne sont PAS les valeurs de `VALEURS` : elles sont indexées par le nom du champ extrait
// du dossier (`backup_generator_fuel`), pas par l'identifiant d'un indicateur noté. Deux
// familles de clés, deux tables — les confondre ferait chercher `adiabatic` sous « W4 ».
//
// Règle tenue sur les champs déclaratifs : le libellé dit ce que le DOCUMENT dit, pas ce
// qu'on en conclut. `closed_loop` ne reçoit donc pas le « sans eau » de `closed_loop_dry`,
// que le dossier ne dit pas.
export const VALEURS_DOSSIER: Record<string, Record<string, Libelle>> = {
  backup_generator_fuel: {
    fuel_oil_or_diesel: L("fioul ou gazole", "fuel oil or diesel", "stookolie of diesel", "Heizöl oder Diesel"),
    domestic_fuel_oil: L("fioul domestique", "domestic heating oil", "huisbrandolie", "Heizöl extra leicht"),
    hvo: L("HVO (gazole d'origine végétale)", "HVO (hydrotreated vegetable oil)", "HVO (gehydrogeneerde plantaardige olie)", "HVO (hydriertes Pflanzenöl)"),
  },
  waste_heat_recovery_status: {
    under_study: L("valorisation de la chaleur à l'étude", "heat reuse under study", "warmtebenutting in onderzoek", "Abwärmenutzung in Prüfung"),
  },
  cooling_technology: {
    adiabatic: L("refroidissement adiabatique", "adiabatic cooling", "adiabatische koeling", "adiabatische Kühlung"),
    free_cooling: L("free cooling (refroidissement par l'air extérieur)", "free cooling (outside-air cooling)", "free cooling (koeling met buitenlucht)", "Free Cooling (Kühlung mit Außenluft)"),
    closed_loop: L("refroidissement en circuit fermé", "closed-loop cooling", "koeling in gesloten kringloop", "Kühlung im geschlossenen Kreislauf"),
  },
};
exigerToutesLesLangues("VALEURS_DOSSIER", VALEURS_DOSSIER);


/** Le libellé d'une valeur du dossier, ou la valeur brute si elle n'en a pas. */
export function libelleFait(indicateur: string, valeur: string, lang: string): string {
  const l = VALEURS_DOSSIER[indicateur]?.[valeur];
  // Même règle que `libelleValeur` : un libellé qui manque rend la valeur BRUTE, jamais
  // l'anglais — une langue à moitié remplie se lirait sinon comme une langue complète.
  return l?.[lang as keyof typeof l] ?? valeur;
}

// Unités : on traduit ce qui est une PHRASE, on garde ce qui est une notation standard
// (gCO2e/kWh, PUE, L/kWh se lisent pareil dans toutes les langues).
//
// 🔴 La table ne portait que le français, et la fonction disait `if (lang !== "fr") return
// unite` : toute langue qui n'est pas le français recevait donc l'ANGLAIS. Un portrait
// néerlandais affichait « 0,59 MW per 1000 inhabitants » — le nombre dans la bonne langue,
// l'unité dans une autre. Une unité réécrite est un fait faux, et une unité pas réécrite
// est une phrase anglaise au milieu d'une phrase néerlandaise.
//
// La table est donc indexée PAR LANGUE, et l'anglais y est la clé d'origine : l'unité telle
// que la méthodologie l'écrit. Une langue absente rend la notation inchangée.
const UNITES: Record<string, Partial<Record<LangueDeclaree, string>>> = {
  hectares: { fr: "hectares", nl: "hectare", de: "Hektar", es: "hectáreas" },
  "% renewable": { fr: "% renouvelable", nl: "% hernieuwbaar", de: "% erneuerbar", es: "% renovable" },
  "MW per 1000 inhabitants": {
    fr: "MW pour 1000 habitants", nl: "MW per 1000 inwoners", de: "MW pro 1000 Einwohner", es: "MW por 1000 habitantes",
  },
  "kW per 1000 inhabitants": {
    fr: "kW pour 1 000 habitants", en: "kW per 1,000 inhabitants", nl: "kW per 1.000 inwoners", de: "kW pro 1.000 Einwohner", es: "kW por 1.000 habitantes",
  },
  "permanent jobs per 100 MW": {
    fr: "emplois permanents pour 100 MW", nl: "vaste banen per 100 MW", de: "dauerhafte Arbeitsplätze pro 100 MW", es: "empleos permanentes por 100 MW",
  },
};

// ÉCHELLE D'AFFICHAGE (Franck 2026-11-16). L2 se calcule en MW pour 1 000 habitants ; près
// d'une grande ville, 40 MW sur 3,3 M d'habitants font 0,012, que l'arrondi à une décimale
// affichait « 0.0 MW » — une puissance nulle aux yeux du lecteur. On AFFICHE en kW (×1000) :
// valeur ET unité changent ensemble, la donnée et le calcul restent en MW.
const ECHELLE_AFFICHAGE: Record<string, { facteur: number; unite: string }> = {
  L2: { facteur: 1000, unite: "kW per 1000 inhabitants" },
};

/** La valeur numérique telle qu'on l'affiche (échelle d'affichage appliquée, arrondie). */
export function valeurAffichee(indicateur: string, valeur: number): number {
  const e = ECHELLE_AFFICHAGE[indicateur];
  if (!e) return valeur;
  const v = valeur * e.facteur;
  return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
}

/** L'unité telle qu'on l'affiche pour cet indicateur, dans la langue de la page. */
export function uniteAffichee(indicateur: string, unite: string, lang: string): string {
  const u = ECHELLE_AFFICHAGE[indicateur]?.unite ?? unite;
  return u ? libelleUnite(u, lang) : "";
}

/** Le libellé d'une valeur, ou la valeur brute si elle n'en a pas encore. */
export function libelleValeur(indicateur: string, valeur: unknown, lang: string): string {
  // 🔴 UN NOMBRE S'ÉCRIT SELON LA LANGUE QUI LE LIT. `String(valeur)` rendait « 59.9 » et
  // « 3264 » au milieu d'une page néerlandaise — point décimal anglais, milliers sans
  // séparateur — relevé par la relecture native. Le français et le néerlandais écrivent
  // « 59,9 », et les milliers prennent une espace fine en français, un point en néerlandais.
  if (typeof valeur === "number") {
    valeur = valeurAffichee(indicateur, valeur);
    return Number.isInteger(valeur)
      ? fmtInt(valeur, lang as Lang)
      : fmtDec(valeur, lang as Lang);
  }
  if (typeof valeur !== "string") return String(valeur);
  const l = VALEURS[indicateur]?.[valeur];
  if (!l) return valeur;
  // 🔴 Un libellé qui MANQUE dans la langue rend la valeur BRUTE, jamais l'anglais : une
  // langue à moitié remplie se lirait sinon comme une langue complète, et le trou ne se
  // verrait nulle part. Même règle que « données insuffisantes » plutôt qu'une lettre.
  return l[lang as keyof typeof l] ?? valeur;
}

/** L'unité dans la langue de la page ; inchangée si c'est une notation. */
export function libelleUnite(unite: string, lang: string): string {
  return UNITES[unite]?.[lang as LangueDeclaree] ?? unite;
}

// « CE QUI PÈSE LE PLUS ICI » — les mots d'habitant du facteur dominant.
//
// Le moteur rend un ID et une part (`dominant_drag` dans l'artefact) ; la phrase se fabrique
// ici. Ce ne sont PAS les étiquettes d'indicateur : « Capacité / proximité de raccordement »
// ne dit rien à un riverain, « un réseau électrique saturé au raccordement » lui dit tout.
// Libellés arrêtés avec R&D le 2026-10-07.
//
// Une entrée ABSENTE signifie « on n'affiche pas le bloc » — pas « on improvise une
// formulation ». Les huit indicateurs de tier 1 qui peuvent dominer sont tous couverts ;
// E6 n'y est pas parce que le moteur écarte les tiers 2 de cette position (un tier 2 qui
// domine est le drapeau d'une couverture tier 1 trop mince, pas un signal).
const FACTEUR_DOMINANT: Record<string, Libelle> = {
  E1: { fr: "un mix électrique national très carboné", en: "a carbon-heavy national electricity mix", nl: "een zeer koolstofrijke nationale stroommix", de: "ein sehr CO₂-intensiver nationaler Strommix", es: "un mix eléctrico nacional muy intensivo en carbono" },
  E2: { fr: "un réseau électrique saturé au raccordement", en: "a saturated local power-grid connection", nl: "een verzadigd elektriciteitsnet op het aansluitpunt", de: "ein am Anschlusspunkt ausgelastetes Stromnetz", es: "una red eléctrica saturada en el punto de conexión" },
  E3: { fr: "une capacité réseau déjà largement réservée", en: "grid capacity already heavily reserved", nl: "al grotendeels gereserveerde netcapaciteit", de: "bereits weitgehend reservierte Netzkapazität", es: "una capacidad de red ya ampliamente reservada" },
  W1: { fr: "un bassin d'eau sous tension", en: "a water-stressed basin", nl: "een stroomgebied onder waterstress", de: "ein Einzugsgebiet unter Wasserstress", es: "una cuenca de agua bajo presión" },
  W2: { fr: "la proximité d'un milieu aquatique fragile", en: "closeness to a fragile water body", nl: "de nabijheid van een kwetsbaar waterlichaam", de: "die Nähe zu einem empfindlichen Gewässer", es: "la proximidad de un medio acuático frágil" },
  F1: { fr: "la proximité d'une zone naturelle protégée", en: "closeness to a protected natural area", nl: "de nabijheid van een beschermd natuurgebied", de: "die Nähe zu einem Schutzgebiet", es: "la proximidad de una zona natural protegida" },
  F2: { fr: "la consommation de terres agricoles ou naturelles", en: "building on farmland or natural land", nl: "het bebouwen van landbouwgrond of natuur", de: "die Inanspruchnahme landwirtschaftlicher oder natürlicher Flächen", es: "el consumo de tierras agrícolas o naturales" },
  W3: { fr: "de forts prélèvements d'eau sur le bassin", en: "heavy water abstraction on the basin", nl: "zware wateronttrekkingen uit het stroomgebied", de: "hohe Wasserentnahmen im Einzugsgebiet", es: "fuertes extracciones de agua en la cuenca" },
  L3: { fr: "la proximité d'un site industriel à risque (Seveso)", en: "closeness to a major-hazard (Seveso) site", nl: "de nabijheid van een industriële risicosite (Seveso)", de: "die Nähe zu einem Störfallbetrieb (Seveso)", es: "la proximidad de un establecimiento industrial de riesgo (Seveso)" },
};

const GENTILES: Record<string, { fr: string; en: string; nl?: string; de?: string; es?: string }> = {
  FR: { fr: "français", en: "French", nl: "Franse", de: "französischen", es: "franceses" },
  NL: { fr: "néerlandais", en: "Dutch", nl: "Nederlandse", de: "niederländischen", es: "neerlandeses" },
  DE: { fr: "allemands", en: "German", nl: "Duitse", de: "deutschen", es: "alemanes" },
  GB: { fr: "britanniques", en: "British", nl: "Britse", de: "britischen", es: "británicos" },
  IT: { fr: "italiens", en: "Italian", nl: "Italiaanse", de: "italienischen", es: "italianos" },
  ES: { fr: "espagnols", en: "Spanish", nl: "Spaanse", de: "spanischen", es: "españoles" },
  PL: { fr: "polonais", en: "Polish", nl: "Poolse", de: "polnischen", es: "polacos" },
  BE: { fr: "belges", en: "Belgian", nl: "Belgische", de: "belgischen", es: "belgas" },
  CH: { fr: "suisses", en: "Swiss", nl: "Zwitserse", de: "Schweizer", es: "suizos" },
  SE: { fr: "suédois", en: "Swedish", nl: "Zweedse", de: "schwedischen", es: "suecos" },
  NO: { fr: "norvégiens", en: "Norwegian", nl: "Noorse", de: "norwegischen", es: "noruegos" },
  DK: { fr: "danois", en: "Danish", nl: "Deense", de: "dänischen", es: "daneses" },
  FI: { fr: "finlandais", en: "Finnish", nl: "Finse", de: "finnischen", es: "finlandeses" },
};

/** Les deux phrases du bloc « ce qui tire la note », un motif par langue.
 *
 *  🔴 Elles étaient en ternaire dans la fonction : deux phrases entières invisibles à qui
 *  cherche les textes du site. Les trous `{facteur}` `{pct}` `{gentile}` laissent l'ORDRE
 *  libre — une langue peut placer le gentilé avant le chiffre.
 *
 *  ⚠️ L'espace avant le `%` est ici une espace ORDINAIRE, alors que `config/stats.ts` met
 *  une espace fine insécable (U+202F) au même endroit. L'incohérence est ANTÉRIEURE et
 *  recopiée telle quelle : la corriger changerait ce qui est affiché, et ce lot ne doit rien
 *  changer. À trancher à part.
 */
// `Partial` depuis le 2026-12-01 : l'allemand est DÉCLARÉ (en préparation) sans ses mots
// d'habitant — ni ici, ni dans FACTEUR_DOMINANT, ni dans GENTILES. Le type le dit au lieu de
// mentir : pas de mots dans cette langue = pas de phrase (voir `phraseFacteurDominant`),
// jamais l'anglais au milieu d'une page allemande. Les unités suivent la même règle : une
// langue absente de UNITES rend la notation d'origine.
const PHRASES: Partial<Record<LangueDeclaree, { ici: string; part: string }>> = {
  fr: { ici: "Ce qui pèse le plus ici : {facteur}.", part: "{base} Premier facteur pour {pct} % des sites {gentile} que nous avons notés." },
  en: { ici: "What weighs most here: {facteur}.", part: "{base} Leading factor for {pct}% of the {gentile} sites we have graded." },
  // Néerlandais : pas d'espace avant le `%`, comme l'anglais. Et les gentilés-adjectifs
  // prennent la MAJUSCULE en néerlandais (« Nederlandse ») — ce n'est pas une coquille.
  nl: { ici: "Wat hier het zwaarst weegt: {facteur}.", part: "{base} Belangrijkste factor voor {pct}% van de {gentile} sites die we hebben beoordeeld." },
  // Allemand : le gentilé suit « der » (génitif pluriel), il est donc FLÉCHI (« deutschen »,
  // « französischen »), sauf « Schweizer », invariable. Espace insécable avant `%`, comme
  // `FORMES.de` de stats.ts. Agent natif, 2026-12-03.
  de: { ici: "Was hier am schwersten wiegt: {facteur}.", part: "{base} Wichtigster Faktor bei {pct}\u00a0% der {gentile} Standorte, die wir bewertet haben." },
  es: { ici: "Lo que más pesa aquí: {facteur}.", part: "{base} Factor más importante en el {pct}\u00a0% de los emplazamientos {gentile} que hemos calificado." },
};

/** La phrase « ce qui pèse le plus ici », ou null si on n'a pas de mots sûrs pour ce facteur. */
export function phraseFacteurDominant(
  drag: { indicator?: string; country?: string; country_share?: number } | null | undefined,
  lang: string,
): string | null {
  const mots = drag?.indicator ? FACTEUR_DOMINANT[drag.indicator] : undefined;
  if (!mots) return null;
  const lg = lang as LangueDeclaree;
  // 🔴 PAS DE MOTS DANS CETTE LANGUE = PAS DE PHRASE, comme pour un facteur sans mots sûrs.
  // Les trois tables de ce fichier (FACTEUR_DOMINANT, GENTILES, PHRASES) s'arrêtent au
  // français et à l'anglais. `PHRASES[lg].ici` sur une troisième langue ne rendait pas une
  // phrase bancale : il FAISAIT ÉCHOUER LE BUILD de la page (vu sur la fiche néerlandaise,
  // « Cannot read properties of undefined (reading 'ici') »). Se taire est ici la bonne
  // sortie — ce bloc dit au lecteur ce qui tire SA note, en mots d'habitant ; le servir en
  // anglais au milieu d'une page néerlandaise serait pire que ne pas le servir.
  const phrases = PHRASES[lg];
  const facteur = mots[lg];
  if (!phrases || !facteur) return null;
  const base = phrases.ici.replace("{facteur}", facteur);
  // La part n'est servie que si le pays a assez de fiches pour qu'elle veuille dire quelque
  // chose (le moteur l'omet sinon). Elle ne révèle rien des seuils : c'est la distribution
  // des faiblesses dans le pays, et elle dit au lecteur la chose utile — la contrainte est
  // systémique, elle n'est pas le fait de ce projet-là.
  const g = drag?.country ? GENTILES[drag.country] : undefined;
  if (drag?.country_share === undefined || !g || !g[lg]) return base;
  const pct = Math.round(drag.country_share * 100);
  // ON DONNE LE CHIFFRE, ON NE LE QUALIFIE PAS. Première version : « C'est AUSSI le premier
  // facteur sur X % » — qui marche à 83 % et devient une non-information à 1 % (cas réel : les
  // 5 fiches W3 françaises). Caractériser aurait demandé des paliers arbitraires (« systémique »
  // au-dessus de tant, « peu fréquent » en dessous) ; la formulation neutre est vraie aux deux
  // bouts et laisse le lecteur conclure — 83 % se lit comme une contrainte de pays, 1 % comme
  // une singularité. Décrire le fait, ne pas le juger : la même règle que partout ailleurs.
  return phrases.part
    .replace("{base}", base)
    .replace("{pct}", String(pct))
    .replace("{gentile}", g[lg]);
}
