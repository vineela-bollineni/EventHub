-- EventHub Database Schema
-- Run once against your PostgreSQL database to initialise all tables.
-- psql -U <user> -d eventhub_db -f src/config/schema.sql

-- ─────────────────────────────────────────────
-- Admins
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL       PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,          -- bcrypt hash
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Seed a default admin (password: admin123)
-- Generate a fresh hash with: node -e "console.log(require('bcryptjs').hashSync('admin123', 10))"
INSERT INTO admins (full_name, email, password_hash)
VALUES (
  'Admin',
  'admin@eventhub.com',
  '$2b$10$daN6F.U7KZQSDR0HROZIJOPDLlrUGoXE3sFRvJx7nBbyeRTcxH3ru'   -- admin123
)
ON CONFLICT (email) DO NOTHING;

-- ─────────────────────────────────────────────
-- Events
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id                 SERIAL       PRIMARY KEY,
  title              VARCHAR(200) NOT NULL,
  description        TEXT         NOT NULL,
  event_date         TIMESTAMPTZ  NOT NULL,
  venue              VARCHAR(255) NOT NULL,
  registration_limit INTEGER      NOT NULL CHECK (registration_limit > 0),
  registered_count   INTEGER      NOT NULL DEFAULT 0
                       CHECK (registered_count >= 0),
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- Registrations
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS registrations (
  id                SERIAL       PRIMARY KEY,
  registration_code VARCHAR(20)  NOT NULL UNIQUE,
  event_id          INTEGER      NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_name  VARCHAR(120) NOT NULL,
  participant_email VARCHAR(255) NOT NULL,
  participant_phone VARCHAR(30),
  registered_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  -- One email per event
  CONSTRAINT unique_email_per_event UNIQUE (event_id, participant_email)
);

CREATE INDEX IF NOT EXISTS idx_registrations_event_id
  ON registrations(event_id);

CREATE INDEX IF NOT EXISTS idx_registrations_email
  ON registrations(LOWER(participant_email));
