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
