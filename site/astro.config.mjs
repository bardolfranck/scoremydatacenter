// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';

// lastmod par fiche : la date du dernier build où le CONTENU de la fiche a bougé, pas la
// date du build. Un lastmod qui change à chaque build annoncerait 1 438 pages modifiées
// tous les jours — Google finit par l'ignorer, et on perdrait exactement ce qu'on cherche :
// déclencher un recrawl quand une note bouge vraiment (cas vécu : Fouju E→D).
// Date de l'ÉCHANGE D'ADRESSES (lot 2) : le portrait passe à /dc/<id>/, la fiche technique à
// /dc/<id>/tech/. Les deux adresses changent de contenu ce jour-là (l'une naît, l'autre change
// de page). Ce n'est pas une date de contenu ; constante, donc stable d'un build à l'autre.
// Elle remplace la borne « portraits publiés le 2026-10-25 », qu'elle dépasse.
const ADRESSES_ECHANGEES = "2026-12-10";

const lastmodById = Object.fromEntries(
  fs.readdirSync('public/data/dc')
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const d = JSON.parse(fs.readFileSync(`public/data/dc/${f}`, 'utf-8'));
      return [d.id, d.content_changed_at ?? d.updated_at];
    })
    .filter(([, when]) => when),
);

export default defineConfig({
  site: 'https://scoremydatacenter.org',
  // 🔴 PAS D'EXPORTS NOMMÉS POUR LES JSON (2026-11-28). Par défaut, Vite transforme chaque clé
  // de premier niveau d'un JSON importé en `const` exportée. Les 3 512 fiches sont importées en
  // `import.meta.glob(..., { eager: true })` et finissent dans UN module de ~61 Mo : ~30 clés ×
  // 3 512 fiches de déclarations. L'ajout d'UNE clé à l'artefact (`permit_state`) a fait passer ce
  // module au-delà de la pile de Node — « Maximum call stack size exceeded » au build, déploiement
  // bloqué. Toutes les lectures passent par `.default` (vérifié par test) : les exports nommés ne
  // servaient à rien et coûtaient une déclaration par clé et par fiche.
  vite: { json: { namedExports: false } },
  // The dev toolbar floats over the footer and hides the legal/contact links
  // during reviews; nobody here uses it. Dev-only — production never has it.
  devToolbar: { enabled: false },
  integrations: [sitemap({
    // Les enquêtes sont des documents autonomes servis depuis public/ : Astro ne les voit pas
    // comme des pages, il faut donc les déclarer pour qu'elles entrent au sitemap.
    customPages: [
      'https://scoremydatacenter.org/fr/enquetes/colossus-2/',
      'https://scoremydatacenter.org/fr/enquetes/colossus-2/en-bref/',
      'https://scoremydatacenter.org/fr/enquetes/colossus-2/annexes/',
      'https://scoremydatacenter.org/investigations/colossus-2/',
      'https://scoremydatacenter.org/investigations/colossus-2/full/',
      'https://scoremydatacenter.org/investigations/colossus-2/full/annexes/',
    ],
    serialize(item) {
      // Le portrait lit le MÊME artefact que la fiche : il bouge quand elle bouge, donc il
      // porte la même date. Sans ce `(?:tech\/)?` (hier `portrait\/`), une des deux pages partait sans
      // lastmod — soit la moitié du site, et justement la moitié toute neuve, celle qu'on a
      // le plus besoin de faire explorer.
      const m = item.url.match(/\/dc\/([^/]+)\/(?:tech\/)?$/) ?? item.url.match(/\/dc\/([^/]+)$/);
      let when = m && lastmodById[m[1]];
      // 🔴 UNE PAGE NEUVE NE PEUT PAS PORTER UNE VIEILLE DATE. Un portrait hérite de la date
      // de CONTENU de sa fiche — c'est juste pour ses données, et faux pour son existence :
      // les 6 566 portraits sont nés le 25 octobre et annonçaient « modifié le 17 ». Pire,
      // l'index de sitemap prend le MAXIMUM de ces dates : il déclarait « rien n'a bougé
      // depuis le 20 octobre » le jour où le site doublait de taille. Un explorateur qui fait
      // confiance à cette date ne redemande jamais le sitemap, et les pages neuves attendent.
      // La borne s'efface d'elle-même : dès qu'une fiche bouge après cette date, c'est sa
      // date de contenu qui reprend la main.
      if (m && (!when || when < ADRESSES_ECHANGEES)) {
        when = ADRESSES_ECHANGEES;
      }
      if (when) item.lastmod = new Date(`${when}T00:00:00Z`).toISOString();
      return item;
    },
  })],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
  },
});
