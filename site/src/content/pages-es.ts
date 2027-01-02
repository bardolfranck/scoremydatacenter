// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// LA COPIE ESPAGNOLE DES PAGES QUI PORTENT LEUR TEXTE DANS LE .astro (2027-01-01).
//
// Même rôle que `pages-de.ts` : classement, carte, mentions légales, contact, bibliothèque,
// qui-sommes-nous et trois libellés divers, une constante par page, dans la structure de la
// copie allemande. 🔴 RIEN NE LA SERT : `es` est dans `LANGUES_EN_PREPARATION`. Les routes /es/
// sont bâties depuis le 2027-01-02 (`pages/es/[...ruta].astro` lit ce fichier), derrière le
// portillon d'édition : elles ne rendent rien tant que `es` n'est pas vivante.
//
// Rédigé par l'agent natif ES (lot B, `echange-es/site-b/pages.es.json`), contrôlé par script :
// clés ES = clés DE, placeholders, balises, nombres. Aucune traduction machine.
// 🔴 LIENS : le rédacteur a proposé des slugs espagnols (/es/mapa/, /es/quienes-somos/…). Ils ne
// sont PAS écrits ici : chaque chemin interne passe par `cheminDePage("es", …)`, qui rend la
// colonne `es` de `FAMILLES` (ces slugs-là, relus) — ou la page ANGLAISE de la même famille
// quand la colonne manque. `regles`, `dcwatch` et `nav` sont des EXPRESSIONS.
import { ES_NAV } from "../config/nav";
import { cheminDePage, reglesDeLien } from "../config/routes";
import { CHROME } from "./chrome";
import { FICHE } from "./fiche";

export const CLASSEMENT_ES = {
  pageTitle: "¿Qué centros de datos salen bien parados, y cuáles no?",
  metaDescription: "La calificación de aceptación A–E, emplazamiento a emplazamiento: energía, agua, suelo, impacto local. Con fuentes, pública, gratuita. Ordene por operador, pilar o país y encuentre el que está cerca de su casa.",
  tagline: "Observatorio independiente",
  title: "Clasificación de los proyectos calificados",
  lede: "Ordene por calificación, pilar o confianza — cada vista tiene una dirección compartible. Una calificación nunca se muestra sin su nivel de confianza.",
  mapCta: "Ver todos los proyectos en el mapa",
  searchSr: "Buscar un municipio o un proyecto",
  searchPlaceholder: "Buscar un municipio, un proyecto…",
  // 🔴 Vu en préviz (2027-01-02) : sans cette clé, `Ranking` retombe sur son repli FRANÇAIS
  // (« position connue à la ville seulement ») pour chaque site à fourchette de localité. Pas
  // de phrase neuve : c'est le libellé de la fiche espagnole, livré par l'agent natif.
  locality: FICHE.es.localityLabel,
  lieu: {
    none: "Ningún centro de datos en {lieu}.",
    nearest: "Los más cercanos, por distancia:",
    away: "a {km} km",
    ambiguous: "{n} otro(s) lugar(es) llevan este nombre:",
    inhabitants: "hab.",
    notMeasured: "no medido",
    docLevel: "nivel de documentación de la calificación",
    gradeDoc: "calificación · doc.",
    onMap: "Ver {lieu} en el mapa",
    mapPath: `${cheminDePage("es", "carte")}`,
    source: "Municipios: GeoNames (CC BY 4.0). La búsqueda se hace en su navegador — no se envía nada.",
    decimal: ",",
  },
  sortBy: "Ordenar por",
  sortSite: "Calificación del emplazamiento",
  sortOperator: "Calificación del proyecto",
  pillarPrefix: "Pilar: ",
  sortConfidence: "Confianza",
  sortPower: "Potencia (MW)",
  sortCountry: "País",
  order: "Orden",
  orderBest: "Mejor calificados primero",
  orderWorst: "Peor calificados primero",
  statusLabel: "Estado",
  statusAll: "Todos",
  status: { announced: "Anunciado", permitting: "En tramitación", under_construction: "En construcción", operational: "En funcionamiento", decommissioned: "Fuera de servicio", withdrawn: "Denegado o retirado", unknown: "Estado no determinado" },
  statusHelpLabel: "Los estados",
  statusHelpTitre: "Qué significa cada estado",
  statusHelp: {
    announced: "proyecto hecho público, aún no autorizado",
    permitting: "expediente en examen por las autoridades (licencia, información pública)",
    under_construction: "las obras han comenzado",
    operational: "el emplazamiento está en funcionamiento",
    decommissioned: "emplazamiento fuera de servicio: la calificación se conserva como archivo",
    withdrawn: "proyecto denegado o retirado: la calificación se conserva como archivo",
    unknown: "fase no determinada: ninguna fuente pública dice en qué punto está este emplazamiento",
  },
  thProject: "Proyecto",
  thCountry: "País",
  thYear: "Puesta en servicio",
  sortYear: "Puesta en servicio",
  yearUnknown: "año no comunicado",
  thStatus: "Estado",
  thPower: "Potencia",
  thSite: "Emplazamiento",
  thOperator: "Proyecto y proceso",
  thRails: "Calificación",
  railSite: "EMPLAZAMIENTO",
  railOperator: "PROYECTO Y PROCESO",
  railUnproven: "no probado — faltan los datos del proyecto",
  reference: "Percentiles calculados sobre {n} proyectos calificados · metodología v{version}",
  srSummary: "Cada proyecto se sitúa en la distribución de las calificaciones observadas, por eje emplazamiento y proyecto, con su nivel de confianza. Los percentiles describen una posición, nunca un juicio.",
  pct: {
    top: "top {p} %",
    bottom: "entre el {p} % peor calificado",
    upperQuartile: "cuarto superior",
    lowerQuartile: "cuarto inferior",
    median: "mediana",
    belowMedian: "bajo la mediana",
    aboveMedian: "sobre la mediana",
  },
  driver: {
    low: {
      energy: "red eléctrica con limitaciones",
      water: "recurso hídrico bajo presión",
      land_biodiversity: "suelo sensible",
      local_impact: "tejido local bajo presión",
      transparency_governance: "expediente poco accesible",
    },
    high: {
      energy: "contexto eléctrico favorable",
      water: "contexto hídrico favorable",
      land_biodiversity: "suelo ya artificializado",
      local_impact: "arraigo local documentado",
      transparency_governance: "expediente accesible al público",
    },
  },
  opBand: {
    proven: "compromisos verificados en explotación",
    documented: "algunos compromisos declarados",
    partial: "compromisos parciales, poco documentados",
  },
  thConfidence: "Confianza",
  pillarShort: { energy: "Energía", water: "Agua", land_biodiversity: "Suelo", local_impact: "Local", transparency_governance: "Transp." },
  confidence: { high: "confianza: alta", medium: "confianza: media", low: "confianza: baja" },
  naLabel: "datos insuficientes",
  enAttenteLabel: "calificación pendiente",
  probable: "probable",
  range: "horquilla",
  reserved: "A reservada",
  fixture: "datos de prueba ficticios",
  viewPortrait: "Retrato del emplazamiento",
  viewOnMap: "Ver en el mapa",
  powerUnknown: "potencia no comunicada",
  note: "«–» = datos insuficientes: no calificamos lo desconocido.",
};

// carte : mêmes champs que CARTE_DE. `regles` et `dcwatch` sont des EXPRESSIONS, avec la langue
// "es" : `reglesDeLien("es")` dit, fiche par fiche, si l'édition la couvre (Espagne, États-Unis).
export const CARTE_ES = {
  title: "Mapa de los centros de datos: ¿cuál está cerca de su casa?",
  description: "Cada centro de datos censado en un mapa: haga zoom sobre su municipio, abra el emplazamiento y lea su calificación de aceptación A–E — energía, agua, suelo, impacto local, con fuentes.",
  tagline: "Observatorio independiente",
  labels: {
    site: "Emplazamiento",
    operator: "Proyecto y proceso",
    confidence: { high: "confianza: alta", medium: "confianza: media", low: "confianza: baja" },
    insufficient: "datos insuficientes",
    fixture: "Datos de prueba ficticios",
    reserved: "· A reservada",
    probable: "probable",
    range: "horquilla",
    // Même repli français que le classement, côté bulle de carte (`MapIsland`) : même libellé.
    locality: FICHE.es.localityLabel,
    // 🔴 Un ACCESSEUR, pas une valeur : `reglesDeLien` refuse une langue sans colonne dans
    // `FAMILLES`, et tant que `es` n'a pas ses routes, l'appeler ici ferait lever le module
    // entier à son chargement. L'appel attend qu'une page le lise — ce jour-là, la colonne
    // existera. (Elle existe depuis le 2027-01-02 ; l'accesseur reste, il ne coûte rien.)
    get regles() { return reglesDeLien("es"); },
    dcwatch: CHROME.es.dcwatch,
    mapPath: `${cheminDePage("es", "carte")}`,
    viewPortrait: "Ver el retrato →",
    viewFiche: "Ver la ficha técnica →",
    powerUnknown: "potencia no comunicada",
    search: {
      label: "Buscar un municipio o un proyecto en el mapa",
      placeholder: "Municipio, proyecto, operador…",
      project: "Proyecto",
      town: "Municipio",
      none: "Ningún municipio ni proyecto con ese nombre.",
    },
    legendGraded: "Calificaciones de emplazamiento",
    legendDonut: "Anillo = distribución de las calificaciones · Centro = número de emplazamientos",
    legendPower: "Tamaño = potencia (MW) · punto pequeño = no comunicada",
    legendWatch: "En seguimiento — observado, aún no calificado",
    legendWatchOpp: "Oposición ciudadana local",
    legendWatchMor: "Moratoria (acto oficial 🏛️)",
    watch: {
      badge: "En seguimiento",
      note: "Proyecto en seguimiento; aún no calificado.",
      source: "Fuente:",
      press: "Prensa: ",
      selfReported: "autodeclarado",
      aria: "Proyecto en seguimiento — oposición",
      title: "Proyecto en seguimiento; aún no calificado",
      lang: "es",
      typeOpposition: "Oposición local",
      typeMoratorium: "Moratoria",
      filterLabel: "En seguimiento:",
      filterAll: "Todos",
      filterOppositions: "Oposiciones",
      filterMoratoria: "Moratorias",
      filterAria: "Filtrar la capa de proyectos en seguimiento",
      viewWorld: "🌍 Mundo",
      viewEurope: "🇪🇺 Europa",
      watchlistNote: "Los proyectos «en seguimiento» no se califican. Esta sección solo describe hechos públicos de fuentes identificadas.",
      extSourceNote: "Fuente externa, citada a título documental.",
      status: { announced: "Anunciado", permitting: "En tramitación", under_construction: "En construcción", operational: "En funcionamiento", decommissioned: "Fuera de servicio", withdrawn: "Denegado o retirado", unknown: "Estado no determinado" },
    },
  },
};

export const MENTIONS_ES = {
  title: "Aviso legal — ScoreMyDataCenter",
  metaDescription: "Aviso legal de ScoreMyDataCenter: editor, alojamiento, licencias, datos personales, advertencia sobre la calificación, independencia y derecho de réplica.",
  tagline: "Observatorio independiente",
  h1: "Aviso legal",
  sections: [
    {
      h2: "Editor",
      html: ["<p>ScoreMyDataCenter, observatorio independiente fundado por <strong>Franck Bardol</strong>. Contacto: <a href=\"mailto:contact@scoremydatacenter.org\">contact@scoremydatacenter.org</a>. La forma jurídica del editor y su dirección se precisarán en el momento de la publicación.</p>"],
    },
    {
      h2: "Alojamiento",
      html: ["<p>Sitio estático alojado por Cloudflare, Inc. (Cloudflare Pages), 101 Townsend Street, San Francisco, CA 94107, Estados Unidos.</p>"],
    },
    {
      h2: "Propiedad intelectual y licencias",
      html: [
        "<p>El proyecto es abierto por diseño («abrimos la verdad»):</p>",
        "<ul><li>Motor de cálculo y parsers: <strong>AGPL-3.0</strong>.</li><li>Datos: <strong>licencia según la fuente</strong> — OpenStreetMap y DCWatch (Hubblo) bajo ODbL, datos institucionales bajo Licence Ouverte o licencia propia; cada valor mostrado cita su fuente.</li><li>Metodología y contenidos editoriales: <strong>CC BY-SA 4.0</strong>.</li></ul>",
        "<p>El código y los datos son públicos en <a href=\"https://github.com/bardolfranck/scoremydatacenter\" target=\"_blank\" rel=\"noopener\">GitHub</a>. Los artículos de prensa citados no se reproducen nunca: solo se publican el enlace, su fecha y el hecho extraído, con un enlace a un archivo público si la página ha desaparecido. Nuestra propia copia archivada queda interna.</p>",
      ],
    },
    {
      h2: "Datos personales",
      html: [
        "<p>El sitio no utiliza ningún rastreador publicitario. La medición de audiencia (Google Analytics 4) solo se activa con su consentimiento: no se deposita ninguna cookie de medición mientras no haya hecho clic en «Aceptar» en el banner, y rechazar no cambia nada en su navegación. Su elección se conserva como máximo 6 meses, y luego la pregunta se vuelve a plantear. Puede modificarla en cualquier momento: <button type=\"button\" class=\"linklike\" onclick=\"window.smdcConsentReset && window.smdcConsentReset()\">volver a mostrar el banner de consentimiento</button>. Las calificaciones no contienen ningún dato personal: la posición de los cargos electos solo se registra en forma de hechos votados (acuerdos de pleno), nunca con el nombre de una persona.</p>",
        "<p>El formulario «Su opinión» transmite sus respuestas (mensaje, nombre y cargo) a un formulario de Google Forms gestionado por nosotros. Un testimonio solo se publica si usted ha marcado la casilla de acuerdo explícito; sin ella, queda privado. Para retirar un testimonio publicado: contact@scoremydatacenter.org.</p>",
        "<p>Cuando aparecen datos personales en nuestros contenidos, se limitan a hechos públicos y profesionales (acuerdos de pleno, votaciones, tomas de posición públicas de personas que intervienen en un proyecto). Finalidad: informar sobre la aceptación social de los proyectos de centros de datos. Base: el interés legítimo, ponderado con los derechos de las personas. No constituimos ningún perfil personal y no inferimos ninguna intención. Para ejercer sus derechos (acceso, rectificación, oposición): contact@scoremydatacenter.org.</p>",
      ],
    },
    {
      h2: "Advertencia — sobre la calificación",
      html: [
        "<p>ScoreMyDataCenter es un observatorio independiente que evalúa el <strong>riesgo de aceptación social</strong> de los proyectos de centros de datos. Las calificaciones publicadas constituyen una <strong>apreciación metódica fundada en hechos públicos y con fuentes</strong>. La calificación es una evaluación que resulta de aplicar la metodología publicada a los datos disponibles. No constituye ni una certificación reglamentaria, ni una medida de la conformidad jurídica del proyecto, ni una recomendación de inversión o de boicot. Se publican <strong>como contribución al debate de interés general</strong>.</p>",
        "<p><strong>Método abierto.</strong> La metodología (indicadores, pesos, umbrales, fuentes) es pública, fechada y versionada: cualquiera puede verificar y rehacer una calificación. Una calificación expresa la aceptación estimada según el estado del arte en su fecha; puede evolucionar con el proyecto o con la revisión del método.</p>",
        "<p><strong>Hechos, no intenciones.</strong> La información relativa a las personas (en particular los cargos electos) se limita a hechos públicos (votaciones, acuerdos de pleno, tomas de posición públicas); no se imputa ninguna intención.</p>",
        "<p><strong>Neutralidad.</strong> ScoreMyDataCenter no llama a ningún boicot ni a acción alguna contra una empresa.</p>",
      ],
    },
    {
      h2: "Independencia, corrección y respuesta",
      html: [
        "<p><strong>Ayudamos al proyecto, nunca a la calificación.</strong> Las entidades calificadas nunca pagan su calificación pública. Un operador puede hacer analizar su proyecto (palancas de mejora); pero la calificación pública solo se mueve si el <strong>proyecto real</strong> cambia — nuevos hechos con fuentes, recalificación trazada en el registro de auditoría. «Paga, la calificación sube» está estructuralmente excluido (sería la captura que mató la credibilidad de las agencias de calificación).</p>",
        "<p><strong>Corrección de los datos.</strong> ScoreMyDataCenter publica sus calificaciones a partir de la información disponible en la fecha indicada. Cualquier persona puede señalar una información inexacta o incompleta adjuntando una fuente o un justificante verificable. Tras verificación, las correcciones se integran y se fechan. Cuando la modificación afecta al cálculo, la calificación se recalcula según la misma versión del método.</p>",
        "<p><strong>Respuesta de los operadores.</strong> El operador afectado puede transmitir una respuesta relativa a una ficha. Esa respuesta puede publicarse en un espacio dedicado, claramente atribuida y fechada. ScoreMyDataCenter puede rechazar o acortar un contenido sin relación con la ficha, manifiestamente ilícito, inútilmente injurioso, publicitario o que contenga información confidencial o personal no necesaria. La publicación de una respuesta no modifica automáticamente la calificación: esta solo evoluciona cuando hechos nuevos o corregidos cambian el resultado obtenido por el método.</p>",
        "<p>Ante una información particularmente sensible o incierta, ScoreMyDataCenter puede consultar al operador antes de la publicación. Este espacio voluntario de respuesta es distinto de una eventual solicitud formal de derecho de réplica prevista por la ley, que se trataría como tal.</p>",
      ],
    },
  ],
  backHref: `${cheminDePage("es", "accueil")}`,
  backLabel: "← Volver a la portada",
};

export const CONTACT_ES = {
  title: "Contacto — ScoreMyDataCenter",
  metaDescription: "Contactar con el observatorio: sugerir un proyecto para calificar, señalar una corrección de datos, escribir al equipo.",
  tagline: "Observatorio independiente",
  h1: "Contacto",
  sections: [
    {
      h2: "Escríbanos",
      html: [
        "<p>¿Una pregunta, un proyecto que seguir, un dato que corregir? Escríbanos.</p>",
        "<p><a href=\"mailto:contact@scoremydatacenter.org\">contact@scoremydatacenter.org</a></p>",
      ],
    },
    {
      h2: "Sugerir un proyecto para calificar",
      html: ["<p>Indique el proyecto y, si es posible, sus fuentes. Priorizamos los expedientes mejor documentados y más discutidos. Precisión de independencia: nunca calificamos por encargo de una parte, ni a favor ni en contra — la calificación sigue al método, no al solicitante.</p>"],
    },
    {
      h2: "Señalar una corrección",
      html: ["<p>Todo dato puede corregirse con prueba. Lo más eficaz es abrir una <a href=\"https://github.com/bardolfranck/scoremydatacenter/issues\" target=\"_blank\" rel=\"noopener\">issue de GitHub</a> (fuente obligatoria, declaración de interés solicitada); la validación la relee una persona mantenedora. Si no, escríbanos por correo electrónico.</p>"],
    },
  ],
  backHref: `${cheminDePage("es", "accueil")}`,
  backLabel: "← Volver a la portada",
};

// `nav` est une expression (ES_NAV), pas une chaîne.
export const BIBLIOTHEQUE_ES = {
  title: "Los informes — ScoreMyDataCenter",
  description:
    "Los informes de ScoreMyDataCenter: Francia, los gigantes de la nube y de la IA, los bancos. Vista previa libre, informe completo gratuito por correo electrónico. Cada edición dice la fecha de sus cifras.",
  tagline: "Observatorio independiente",
  nav: ES_NAV,
  nameplateTitle: "Los informes",
  lead:
    "Cada informe es una foto del corpus en el día de su cierre. El sitio web, en cambio, se recalcula con cada actualización: para la calificación de hoy, la que da fe es la ficha del emplazamiento.",
  freeLabel: "Gratuito · vista previa libre",
  withdrawnLabel: "Informe retirado · la calificación es pública",
  readCta: "Leer →",
  editionNote:
    "Una edición se archiva seis meses después de su cierre, o antes si el corpus europeo se ha doblado desde entonces. Sigue siendo descargable: sus cifras son las de su fecha.",
  footLine: "Los informes · ScoreMyDataCenter · metodología abierta · datos ODbL · scoremydatacenter.org",
};

// qui-sommes-nous : props de <Base> et quatre champs du JSON-LD ; le corps de la page vient
// de ES_ABOUT (config/about.ts) et du composant RaisonDetre.
export const QUI_SOMMES_NOUS_ES = {
  title: "Franck Bardol — fundador de ScoreMyDataCenter",
  description: "Franck Bardol, fundador de ScoreMyDataCenter, el observatorio independiente de la aceptación social de los centros de datos. En la intersección de la infraestructura de IA, la ética y la decisión pública.",
  tagline: "Observatorio independiente",
  jsonLd: {
    organizationDescription: "Observatorio independiente del riesgo de aceptación social de los centros de datos: una calificación A–E por emplazamiento, fuentes, nivel de confianza y método abierto.",
    jobTitle: "Fundador",
    personUrl: `${cheminDePage("es", "qui-sommes-nous")}`,
    pageId: `${cheminDePage("es", "qui-sommes-nous")}#page`,
    pageUrl: `${cheminDePage("es", "qui-sommes-nous")}`,
    pageName: "Quiénes somos — ScoreMyDataCenter",
    inLanguage: "es",
  },
};

// Les libellés que les pages écrivent en dur dans leur appel de composant (one-pager, vidéo).
export const DIVERS_ES = {
  onePager: { printButton: "Imprimir / PDF", backLabel: "Entender los centros de datos" },
  videoTagline: "Observatorio independiente",
};
