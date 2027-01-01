// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
// Inline SVG flags for the « N pays » hero signature. Real SVG (not emoji —
// emoji flags render as letter codes on Windows/Chrome), tiny, crisp,
// theme-independent. Each entry is the INNER markup of a 30×20 viewBox; the
// component clips to rounded corners. A country the corpus reaches without a
// flag here falls back to an ISO chip (never breaks) — adding a country =
// add its flag below. The set covers the current 17 + the likely-next
// European countries so the ring grows without a code change.

export const FLAG_SVG: Record<string, string> = {
  // — current corpus (17) —
  // Hors Europe — l'international est dans la mission, pas une extension (Franck).
  IS: '<rect width="30" height="20" fill="#02529C"/><rect y="7.4" width="30" height="5.2" fill="#fff"/><rect x="9.4" width="5.2" height="20" fill="#fff"/><rect y="8.8" width="30" height="2.4" fill="#DC1E35"/><rect x="10.8" width="2.4" height="20" fill="#DC1E35"/>',
  IL: '<rect width="30" height="20" fill="#fff"/><rect y="2.4" width="30" height="2.6" fill="#0038B8"/><rect y="15" width="30" height="2.6" fill="#0038B8"/><path d="M15 6.6 12.2 11.4h5.6zM15 13.4 12.2 8.6h5.6z" fill="none" stroke="#0038B8" stroke-width="0.75"/>',
  US: '<rect width="30" height="20" fill="#B22234"/><rect y="1.54" width="30" height="1.54" fill="#fff"/><rect y="4.62" width="30" height="1.54" fill="#fff"/><rect y="7.70" width="30" height="1.54" fill="#fff"/><rect y="10.78" width="30" height="1.54" fill="#fff"/><rect y="13.86" width="30" height="1.54" fill="#fff"/><rect y="16.94" width="30" height="1.54" fill="#fff"/><rect width="12" height="10.77" fill="#3C3B6E"/><circle cx="1.4" cy="1.4" r="0.45" fill="#fff"/><circle cx="3.5" cy="1.4" r="0.45" fill="#fff"/><circle cx="5.6" cy="1.4" r="0.45" fill="#fff"/><circle cx="7.7" cy="1.4" r="0.45" fill="#fff"/><circle cx="9.8" cy="1.4" r="0.45" fill="#fff"/><circle cx="1.4" cy="3.5" r="0.45" fill="#fff"/><circle cx="3.5" cy="3.5" r="0.45" fill="#fff"/><circle cx="5.6" cy="3.5" r="0.45" fill="#fff"/><circle cx="7.7" cy="3.5" r="0.45" fill="#fff"/><circle cx="9.8" cy="3.5" r="0.45" fill="#fff"/><circle cx="1.4" cy="5.6" r="0.45" fill="#fff"/><circle cx="3.5" cy="5.6" r="0.45" fill="#fff"/><circle cx="5.6" cy="5.6" r="0.45" fill="#fff"/><circle cx="7.7" cy="5.6" r="0.45" fill="#fff"/><circle cx="9.8" cy="5.6" r="0.45" fill="#fff"/><circle cx="1.4" cy="7.7" r="0.45" fill="#fff"/><circle cx="3.5" cy="7.7" r="0.45" fill="#fff"/><circle cx="5.6" cy="7.7" r="0.45" fill="#fff"/><circle cx="7.7" cy="7.7" r="0.45" fill="#fff"/><circle cx="9.8" cy="7.7" r="0.45" fill="#fff"/>',
  MA: '<rect width="30" height="20" fill="#C1272D"/><path d="M15 6.4 16.8 11.9 12.1 8.5h5.8L13.2 11.9z" fill="none" stroke="#006233" stroke-width="0.8"/>',
  TN: '<rect width="30" height="20" fill="#E70013"/><circle cx="15" cy="10" r="6" fill="#fff"/><circle cx="15.6" cy="10" r="4.1" fill="#E70013"/><circle cx="17.2" cy="10" r="3.3" fill="#fff"/><path d="M16.2 8.2 16.9 10.3 15.1 9h2.2L15.5 10.3z" fill="#E70013"/>',
  DZ: '<rect width="30" height="20" fill="#fff"/><rect width="15" height="20" fill="#006233"/><circle cx="15" cy="10" r="5.4" fill="#D21034"/><circle cx="16.4" cy="10" r="4.4" fill="#fff"/><path d="M17.4 7.9 18.2 10.3 16.2 8.8h2.5L16.7 10.3z" fill="#D21034"/>',
  FR: '<rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ED2939"/>',
  DE: '<rect width="30" height="6.67" fill="#000"/><rect width="30" height="6.67" y="6.67" fill="#D00"/><rect width="30" height="6.66" y="13.33" fill="#FFCE00"/>',
  IT: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/>',
  BE: '<rect width="10" height="20" fill="#000"/><rect x="10" width="10" height="20" fill="#FDDA24"/><rect x="20" width="10" height="20" fill="#EF3340"/>',
  NL: '<rect width="30" height="6.67" fill="#AE1C28"/><rect width="30" height="6.67" y="6.67" fill="#fff"/><rect width="30" height="6.66" y="13.33" fill="#21468B"/>',
  ES: '<rect width="30" height="20" fill="#AA151B"/><rect width="30" height="10" y="5" fill="#F1BF00"/>',
  PT: '<rect width="12" height="20" fill="#060"/><rect x="12" width="18" height="20" fill="#F00"/><circle cx="12" cy="10" r="3.2" fill="#FFCC4D" stroke="#fff" stroke-width=".6"/>',
  AT: '<rect width="30" height="6.67" fill="#ED2939"/><rect width="30" height="6.67" y="6.67" fill="#fff"/><rect width="30" height="6.66" y="13.33" fill="#ED2939"/>',
  PL: '<rect width="30" height="10" fill="#fff"/><rect width="30" height="10" y="10" fill="#DC143C"/>',
  LU: '<rect width="30" height="6.67" fill="#ED2939"/><rect width="30" height="6.67" y="6.67" fill="#fff"/><rect width="30" height="6.66" y="13.33" fill="#00A1DE"/>',
  IE: '<rect width="10" height="20" fill="#169B62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#FF883E"/>',
  CH: '<rect width="30" height="20" fill="#D52B1E"/><rect x="12.5" y="5" width="5" height="10" fill="#fff"/><rect x="10" y="7.5" width="10" height="5" fill="#fff"/>',
  DK: '<rect width="30" height="20" fill="#C60C30"/><rect x="9" width="4" height="20" fill="#fff"/><rect y="8" width="30" height="4" fill="#fff"/>',
  SE: '<rect width="30" height="20" fill="#006AA7"/><rect x="9" width="4" height="20" fill="#FECC00"/><rect y="8" width="30" height="4" fill="#FECC00"/>',
  NO: '<rect width="30" height="20" fill="#EF2B2D"/><rect x="8" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="9.5" width="3" height="20" fill="#002868"/><rect y="8.5" width="30" height="3" fill="#002868"/>',
  FI: '<rect width="30" height="20" fill="#fff"/><rect x="9" width="4" height="20" fill="#003580"/><rect y="8" width="30" height="4" fill="#003580"/>',
  GB: '<rect width="30" height="20" fill="#012169"/><path d="M0,0 30,20 M30,0 0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 30,20 M30,0 0,20" stroke="#C8102E" stroke-width="2"/><rect x="12" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="13" width="4" height="20" fill="#C8102E"/><rect y="8" width="30" height="4" fill="#C8102E"/>',
  CA: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#D80621"/><rect x="22.5" width="7.5" height="20" fill="#D80621"/><path d="M15.00 5.25 L15.95 6.96 L16.90 6.58 L16.52 8.86 L18.61 7.53 L18.32 8.48 L19.56 8.29 L18.80 10.19 L19.37 10.57 L16.90 12.28 L17.18 13.23 L15.29 12.95 L15.29 14.75 L14.71 14.75 L14.71 12.95 L12.82 13.23 L13.10 12.28 L10.63 10.57 L11.20 10.19 L10.44 8.29 L11.68 8.48 L11.39 7.53 L13.48 8.86 L13.10 6.58 L14.05 6.96Z" fill="#D80621"/>',
  SG: '<rect width="30" height="10" fill="#EF3340"/><rect y="10" width="30" height="10" fill="#fff"/><circle cx="5.8" cy="5" r="3.3" fill="#fff"/><circle cx="7" cy="5" r="3" fill="#EF3340"/><path d="M9.30 2.85 L9.43 3.26 L9.87 3.26 L9.52 3.52 L9.65 3.94 L9.30 3.68 L8.95 3.94 L9.08 3.52 L8.73 3.26 L9.17 3.26Z" fill="#fff"/><path d="M10.96 4.06 L11.10 4.47 L11.53 4.47 L11.18 4.73 L11.32 5.14 L10.96 4.89 L10.61 5.14 L10.75 4.73 L10.39 4.47 L10.83 4.47Z" fill="#fff"/><path d="M10.33 6.02 L10.46 6.43 L10.90 6.43 L10.55 6.69 L10.68 7.10 L10.33 6.84 L9.98 7.10 L10.11 6.69 L9.76 6.43 L10.19 6.43Z" fill="#fff"/><path d="M8.27 6.02 L8.41 6.43 L8.84 6.43 L8.49 6.69 L8.62 7.10 L8.27 6.84 L7.92 7.10 L8.05 6.69 L7.70 6.43 L8.14 6.43Z" fill="#fff"/><path d="M7.64 4.06 L7.77 4.47 L8.21 4.47 L7.85 4.73 L7.99 5.14 L7.64 4.89 L7.28 5.14 L7.42 4.73 L7.07 4.47 L7.50 4.47Z" fill="#fff"/>',
  AE: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#00732F"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect width="7.5" height="20" fill="#FF0000"/>',
  SA: '<rect width="30" height="20" fill="#006C35"/><rect x="8" y="13.2" width="14" height="0.9" fill="#fff"/><rect x="7" y="12.7" width="1.2" height="1.9" fill="#fff"/>',
  QA: '<rect width="30" height="20" fill="#fff"/><polygon points="30,0 8,0 11,1.111 8,2.222 11,3.333 8,4.444 11,5.556 8,6.667 11,7.778 8,8.889 11,10.0 8,11.111 11,12.222 8,13.333 11,14.444 8,15.556 11,16.667 8,17.778 11,18.889 8,20.0 30,20" fill="#8A1538"/>',
  BH: '<rect width="30" height="20" fill="#fff"/><polygon points="30,0 7.5,0 11,2.0 7.5,4.0 11,6.0 7.5,8.0 11,10.0 7.5,12.0 11,14.0 7.5,16.0 11,18.0 7.5,20.0 30,20" fill="#CE1126"/>',
  OM: '<rect width="30" height="20" fill="#DB161B"/><rect x="7.5" width="22.5" height="6.67" fill="#fff"/><rect x="7.5" y="13.33" width="22.5" height="6.67" fill="#008000"/>',
  KW: '<rect width="30" height="6.67" fill="#007A3D"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#CE1126"/><polygon points="0,0 7.5,6.67 7.5,13.33 0,20" fill="#000"/>',
  IQ: '<rect width="30" height="6.67" fill="#CE1126"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect x="9" y="9.4" width="12" height="1.2" fill="#007A3D"/>',
  CL: '<rect width="30" height="20" fill="#D52B1E"/><rect width="30" height="10" fill="#fff"/><rect width="10" height="10" fill="#0039A6"/><polygon points="5.00,2.00 5.71,4.03 7.85,4.07 6.14,5.37 6.76,7.43 5.00,6.20 3.24,7.43 3.86,5.37 2.15,4.07 4.29,4.03" fill="#fff"/>',
  NZ: '<rect width="30" height="20" fill="#012169"/><g transform="scale(0.5)"><rect width="30" height="20" fill="#012169"/><path d="M0,0 30,20 M30,0 0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 30,20 M30,0 0,20" stroke="#C8102E" stroke-width="2"/><rect x="12" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="13" width="4" height="20" fill="#C8102E"/><rect y="8" width="30" height="4" fill="#C8102E"/></g><path d="M22.50 3.30 L22.79 4.20 L23.74 4.20 L22.97 4.75 L23.26 5.65 L22.50 5.10 L21.74 5.65 L22.03 4.75 L21.26 4.20 L22.21 4.20Z" fill="#C8102E" stroke="#fff" stroke-width="0.4"/><path d="M19.60 7.50 L19.89 8.40 L20.84 8.40 L20.07 8.95 L20.36 9.85 L19.60 9.30 L18.84 9.85 L19.13 8.95 L18.36 8.40 L19.31 8.40Z" fill="#C8102E" stroke="#fff" stroke-width="0.4"/><path d="M25.40 6.90 L25.65 7.66 L26.45 7.66 L25.80 8.13 L26.05 8.89 L25.40 8.42 L24.75 8.89 L25.00 8.13 L24.35 7.66 L25.15 7.66Z" fill="#C8102E" stroke="#fff" stroke-width="0.4"/><path d="M22.50 13.70 L22.84 14.74 L23.93 14.74 L23.04 15.38 L23.38 16.41 L22.50 15.77 L21.62 16.41 L21.96 15.38 L21.07 14.74 L22.16 14.74Z" fill="#C8102E" stroke="#fff" stroke-width="0.4"/>',
  AU: '<rect width="30" height="20" fill="#012169"/><g transform="scale(0.5)"><rect width="30" height="20" fill="#012169"/><path d="M0,0 30,20 M30,0 0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 30,20 M30,0 0,20" stroke="#E4002B" stroke-width="2"/><rect x="12" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="13" width="4" height="20" fill="#E4002B"/><rect y="8" width="30" height="4" fill="#E4002B"/></g><path d="M7.50 12.00 L8.09 13.78 L9.85 13.13 L8.82 14.70 L10.42 15.67 L8.56 15.84 L8.80 17.70 L7.50 16.35 L6.20 17.70 L6.44 15.84 L4.58 15.67 L6.18 14.70 L5.15 13.13 L6.91 13.78Z" fill="#fff"/><path d="M22.50 15.17 L22.78 16.08 L23.67 15.73 L23.13 16.53 L23.96 17.00 L23.01 17.08 L23.15 18.02 L22.50 17.32 L21.85 18.02 L21.99 17.08 L21.04 17.00 L21.87 16.53 L21.33 15.73 L22.22 16.08Z" fill="#fff"/><path d="M18.33 7.17 L18.61 8.08 L19.50 7.73 L18.96 8.53 L19.79 9.00 L18.84 9.08 L18.98 10.02 L18.33 9.32 L17.68 10.02 L17.82 9.08 L16.87 9.00 L17.70 8.53 L17.16 7.73 L18.05 8.08Z" fill="#fff"/><path d="M22.50 1.83 L22.78 2.74 L23.67 2.39 L23.13 3.19 L23.96 3.66 L23.01 3.74 L23.15 4.68 L22.50 3.98 L21.85 4.68 L21.99 3.74 L21.04 3.66 L21.87 3.19 L21.33 2.39 L22.22 2.74Z" fill="#fff"/><path d="M25.83 6.00 L26.11 6.91 L27.00 6.56 L26.46 7.36 L27.29 7.83 L26.34 7.91 L26.48 8.85 L25.83 8.15 L25.18 8.85 L25.32 7.91 L24.37 7.83 L25.20 7.36 L24.66 6.56 L25.55 6.91Z" fill="#fff"/><path d="M23.75 9.85 L24.01 10.39 L24.61 10.47 L24.18 10.89 L24.28 11.48 L23.75 11.20 L23.22 11.48 L23.32 10.89 L22.89 10.47 L23.49 10.39Z" fill="#fff"/>',
  // — likely-next European countries (ring grows without a code change) —
  CZ: '<rect width="30" height="10" fill="#fff"/><rect width="30" height="10" y="10" fill="#D7141A"/><path d="M0,0 15,10 0,20Z" fill="#11457E"/>',
  SK: '<rect width="30" height="6.67" fill="#fff"/><rect width="30" height="6.67" y="6.67" fill="#0B4EA2"/><rect width="30" height="6.66" y="13.33" fill="#EE1C25"/>',
  HU: '<rect width="30" height="6.67" fill="#CD2A3E"/><rect width="30" height="6.67" y="6.67" fill="#fff"/><rect width="30" height="6.66" y="13.33" fill="#436F4D"/>',
  RO: '<rect width="10" height="20" fill="#002B7F"/><rect x="10" width="10" height="20" fill="#FCD116"/><rect x="20" width="10" height="20" fill="#CE1126"/>',
  BG: '<rect width="30" height="6.67" fill="#fff"/><rect width="30" height="6.67" y="6.67" fill="#00966E"/><rect width="30" height="6.66" y="13.33" fill="#D62612"/>',
  GR: '<rect width="30" height="20" fill="#0D5EAF"/><rect y="2.2" width="30" height="2.2" fill="#fff"/><rect y="6.6" width="30" height="2.2" fill="#fff"/><rect y="11" width="30" height="2.2" fill="#fff"/><rect y="15.4" width="30" height="2.2" fill="#fff"/><rect width="12.1" height="11" fill="#0D5EAF"/><rect x="4.4" width="3.3" height="11" fill="#fff"/><rect y="3.9" width="12.1" height="3.3" fill="#fff"/>',
  HR: '<rect width="30" height="6.67" fill="#FF0000"/><rect width="30" height="6.67" y="6.67" fill="#fff"/><rect width="30" height="6.66" y="13.33" fill="#171796"/>',
  SI: '<rect width="30" height="6.67" fill="#fff"/><rect width="30" height="6.67" y="6.67" fill="#0000A0"/><rect width="30" height="6.66" y="13.33" fill="#ED1C24"/>',
  EE: '<rect width="30" height="6.67" fill="#0072CE"/><rect width="30" height="6.67" y="6.67" fill="#000"/><rect width="30" height="6.66" y="13.33" fill="#fff"/>',
  LV: '<rect width="30" height="20" fill="#9E3039"/><rect y="8" width="30" height="4" fill="#fff"/>',
  LT: '<rect width="30" height="6.67" fill="#FDB913"/><rect width="30" height="6.67" y="6.67" fill="#006A44"/><rect width="30" height="6.66" y="13.33" fill="#C1272D"/>',
  RS: '<rect width="30" height="6.67" fill="#C6363C"/><rect width="30" height="6.67" y="6.67" fill="#0C4076"/><rect width="30" height="6.66" y="13.33" fill="#fff"/>',
  UA: '<rect width="30" height="10" fill="#0057B7"/><rect width="30" height="10" y="10" fill="#FFD700"/>',
};

// `de` (2026-12-01, en préparation) : la forme NUE, sans article (« Schweiz », « Niederlande »)
// — un nom à côté d'un drapeau. Le datif d'une phrase est dans `config/indices.ts`.
// Le Maroc, la Tunisie et l'Algérie n'y étaient pas : pas de nom allemand inventé ici — le
// lecteur verra le code ISO, comme pour toute langue sans le nom, jusqu'à la livraison.
export const COUNTRY_NAME: Record<string, { fr: string; en: string; de?: string; es?: string }> = {
  IS: { fr: "Islande", en: "Iceland", de: "Island", es: "Islandia" },
  IL: { fr: "Israël", en: "Israel", de: "Israel", es: "Israel" },
  US: { fr: "États-Unis", en: "United States", de: "Vereinigte Staaten", es: "Estados Unidos" },
  MA: { fr: "Maroc", en: "Morocco" },
  TN: { fr: "Tunisie", en: "Tunisia" },
  DZ: { fr: "Algérie", en: "Algeria" },
  CA: { fr: "Canada", en: "Canada", de: "Kanada", es: "Canadá" },
  SG: { fr: "Singapour", en: "Singapore", de: "Singapur", es: "Singapur" },
  AE: { fr: "Émirats arabes unis", en: "United Arab Emirates", de: "Vereinigte Arabische Emirate", es: "Emiratos Árabes Unidos" },
  SA: { fr: "Arabie saoudite", en: "Saudi Arabia", de: "Saudi-Arabien", es: "Arabia Saudí" },
  QA: { fr: "Qatar", en: "Qatar", de: "Katar", es: "Catar" },
  BH: { fr: "Bahreïn", en: "Bahrain", de: "Bahrain", es: "Baréin" },
  OM: { fr: "Oman", en: "Oman", de: "Oman", es: "Omán" },
  KW: { fr: "Koweït", en: "Kuwait", de: "Kuwait", es: "Kuwait" },
  IQ: { fr: "Irak", en: "Iraq", de: "Irak", es: "Irak" },
  CL: { fr: "Chili", en: "Chile", de: "Chile", es: "Chile" },
  NZ: { fr: "Nouvelle-Zélande", en: "New Zealand", de: "Neuseeland", es: "Nueva Zelanda" },
  AU: { fr: "Australie", en: "Australia", de: "Australien", es: "Australia" },
  // CZ, HU, RO (2026-12-04) : posés AVANT le versement des sondes.
  CZ: { fr: "Tchéquie", en: "Czechia", de: "Tschechien", es: "Chequia" },
  HU: { fr: "Hongrie", en: "Hungary", de: "Ungarn", es: "Hungría" },
  RO: { fr: "Roumanie", en: "Romania", de: "Rumänien", es: "Rumanía" },
  FR: { fr: "France", en: "France", de: "Frankreich", es: "Francia" }, DE: { fr: "Allemagne", en: "Germany", de: "Deutschland", es: "Alemania" },
  IT: { fr: "Italie", en: "Italy", de: "Italien", es: "Italia" }, BE: { fr: "Belgique", en: "Belgium", de: "Belgien", es: "Bélgica" },
  NL: { fr: "Pays-Bas", en: "Netherlands", de: "Niederlande", es: "Países Bajos" }, ES: { fr: "Espagne", en: "Spain", de: "Spanien", es: "España" },
  PT: { fr: "Portugal", en: "Portugal", de: "Portugal", es: "Portugal" }, AT: { fr: "Autriche", en: "Austria", de: "Österreich", es: "Austria" },
  PL: { fr: "Pologne", en: "Poland", de: "Polen", es: "Polonia" }, LU: { fr: "Luxembourg", en: "Luxembourg", de: "Luxemburg", es: "Luxemburgo" },
  IE: { fr: "Irlande", en: "Ireland", de: "Irland", es: "Irlanda" }, CH: { fr: "Suisse", en: "Switzerland", de: "Schweiz", es: "Suiza" },
  DK: { fr: "Danemark", en: "Denmark", de: "Dänemark", es: "Dinamarca" }, SE: { fr: "Suède", en: "Sweden", de: "Schweden", es: "Suecia" },
  NO: { fr: "Norvège", en: "Norway", de: "Norwegen", es: "Noruega" }, FI: { fr: "Finlande", en: "Finland", de: "Finnland", es: "Finlandia" },
  GB: { fr: "Royaume-Uni", en: "United Kingdom", de: "Vereinigtes Königreich", es: "Reino Unido" },
};

/** A 30×20 rounded flag, or null when the country has no flag yet (→ ISO chip fallback). */
export function flagInner(iso: string): string | null {
  return FLAG_SVG[iso.toUpperCase()] ?? null;
}
