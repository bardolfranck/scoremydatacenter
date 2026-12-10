-- SPDX-License-Identifier: AGPL-3.0-or-later
-- Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
-- D1 : connexion par lien e-mail (lot 1, fiche technique sous inscription, décision Franck
-- 2026-12). Même base que les rapports (smdc-leads), tables à part.
-- Appliquer :  npx wrangler d1 execute smdc-leads --file=functions/schema-acces.sql --remote
-- Idempotent (IF NOT EXISTS) : le rejouer ne touche à rien.
--
-- Minimal : l'adresse, la langue, les dates. Aucune IP en clair, aucun jeton en clair
-- (on stocke le SHA-256), aucun suivi de navigation (c'est le lot 4, et il sera déclaré).

CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT    NOT NULL UNIQUE,
  lang        TEXT    NOT NULL DEFAULT 'en',
  created_at  INTEGER NOT NULL,          -- epoch ms
  last_seen   INTEGER NOT NULL
);

-- Un lien de connexion : 32 octets aléatoires, stockés HACHÉS, usage unique, 15 minutes.
-- L'adresse n'y vit que le temps du lien ; les lignes de plus d'un jour sont purgées.
CREATE TABLE IF NOT EXISTS login_tokens (
  token_hash  TEXT    PRIMARY KEY,
  email       TEXT    NOT NULL,
  lang        TEXT    NOT NULL,
  retour      TEXT    NOT NULL,
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL,
  used_at     INTEGER
);
CREATE INDEX IF NOT EXISTS idx_login_tokens_created ON login_tokens (created_at);

-- Une session par personne ET par appareil. Le cookie porte le jeton, la base son hachage.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT    PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL,
  last_seen   INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL,
  device      TEXT    NOT NULL DEFAULT ''   -- « Firefox · macOS », tiré de l'agent utilisateur
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

-- Anti-abus des demandes de lien : 5 par heure par IP, 3 par heure par adresse. La clé est
-- un HACHAGE (« ip:… », « mail:… »), jamais la valeur ; les lignes de plus d'une heure sont
-- purgées à chaque demande.
CREATE TABLE IF NOT EXISTS login_attempts (
  cle         TEXT    NOT NULL,
  at          INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_cle_at ON login_attempts (cle, at);

-- ── Lot 4 (décisions Franck 2026-12-10) ─────────────────────────────────────────────────
-- QUOTA : N fiches techniques DISTINCTES par compte et par mois civil (N = MAX_SHEET, réglage
-- du Worker, 10 au départ). Une ligne par (compte, mois, site) : rouvrir une fiche déjà vue
-- dans le mois ne compte pas. C'est aussi l'HISTORIQUE que l'inscrit voit sur « Mon compte »
-- et l'instrument anti-aspiration (fiches nouvelles par jour). Conservation : 13 mois au plus
-- (purge au fil des écritures) ; supprimé avec le compte. Annoncé à l'inscription.
CREATE TABLE IF NOT EXISTS consultations (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  mois        TEXT    NOT NULL,          -- « AAAA-MM », UTC
  site_id     TEXT    NOT NULL,          -- identifiant du site (pas l'adresse ni la langue)
  premier_at  INTEGER NOT NULL,          -- première ouverture dans le mois (epoch ms)
  dernier_at  INTEGER NOT NULL,
  vues        INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, mois, site_id)
);
CREATE INDEX IF NOT EXISTS idx_consultations_premier ON consultations (premier_at);
CREATE INDEX IF NOT EXISTS idx_consultations_dernier ON consultations (dernier_at);

-- Refus du quota (compte, site, instant) : l'instrument anti-aspiration. Un inscrit qui
-- insiste au-delà du quota, ou qui ouvre beaucoup de fiches en un jour, apparaît en tête de
-- la page admin. Lignes de plus de 2 jours purgées à chaque refus.
CREATE TABLE IF NOT EXISTS quota_refus (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  site_id     TEXT    NOT NULL,
  at          INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_quota_refus_user_at ON quota_refus (user_id, at);

-- Comptes bloqués par Franck (aspiration). Par ADRESSE : un compte bloqué ne peut ni se
-- reconnecter ni redemander un lien. Débloquer = supprimer la ligne.
CREATE TABLE IF NOT EXISTS comptes_bloques (
  email       TEXT    PRIMARY KEY,
  at          INTEGER NOT NULL,
  raison      TEXT    NOT NULL DEFAULT ''
);

-- « Offre Pro → » : une demande par clic, depuis l'écran « quota atteint » ou « Mon compte ».
-- En attendant l'offre (agent-comm-mkg-business), chaque ligne est une demande mesurée.
CREATE TABLE IF NOT EXISTS demandes_pro (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER REFERENCES users (id) ON DELETE SET NULL,
  email       TEXT    NOT NULL,
  site_id     TEXT    NOT NULL DEFAULT '',
  at          INTEGER NOT NULL
);
