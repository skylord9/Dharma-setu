-- Migration 003: Complete Schema
-- Adds all tables specified in the ERD (Part 7 of Master Documentation)
-- that are missing from the initial schema.
-- These tables are used when DATABASE_URL is set (PostgreSQL mode).
-- In JSON/SQLite dev mode, the dual-driver abstracts away the schema.

-- ============================================================
-- Temples (structured from JSONB payload → relational columns)
-- ============================================================
CREATE TABLE IF NOT EXISTS temples (
  id            BIGINT PRIMARY KEY,
  name          TEXT NOT NULL,
  location      TEXT NOT NULL DEFAULT '',
  history       TEXT DEFAULT '',
  image_url     TEXT DEFAULT '',
  lat           NUMERIC(10,7),
  lng           NUMERIC(10,7),
  crowd_level   TEXT DEFAULT 'Low',
  darshan_timings TEXT DEFAULT '',
  deity         TEXT DEFAULT '',
  tags          JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_cost INTEGER DEFAULT 0,
  estimated_days INTEGER DEFAULT 1,
  featured_order INTEGER DEFAULT 0,
  extra         JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Poojas
-- ============================================================
CREATE TABLE IF NOT EXISTS poojas (
  id            BIGINT PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  cost          INTEGER DEFAULT 0,
  duration      TEXT DEFAULT '',
  image_url     TEXT DEFAULT '',
  service_type  TEXT DEFAULT 'offline',
  temple_ids    JSONB NOT NULL DEFAULT '[]'::jsonb,
  deity         TEXT DEFAULT '',
  benefits      JSONB NOT NULL DEFAULT '[]'::jsonb,
  samagri       JSONB NOT NULL DEFAULT '[]'::jsonb,
  procedure     TEXT DEFAULT '',
  is_online     BOOLEAN DEFAULT FALSE,
  extra         JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Pandits
-- ============================================================
CREATE TABLE IF NOT EXISTS pandits (
  id                    BIGINT PRIMARY KEY,
  name                  TEXT NOT NULL,
  location              TEXT DEFAULT '',
  specialization        TEXT DEFAULT '',
  specialties           JSONB NOT NULL DEFAULT '[]'::jsonb,
  services              JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience            INTEGER DEFAULT 0,
  rating                NUMERIC(3,2) DEFAULT 0,
  cost                  INTEGER DEFAULT 0,
  image_url             TEXT DEFAULT '',
  status                TEXT NOT NULL DEFAULT 'pending',
  availability          JSONB NOT NULL DEFAULT '{}'::jsonb,
  coordinates           JSONB DEFAULT NULL,
  is_rural              BOOLEAN DEFAULT FALSE,
  transport_cost_per_km INTEGER DEFAULT 0,
  event_id              INTEGER,
  extra                 JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Remote Sevas
-- ============================================================
CREATE TABLE IF NOT EXISTS remote_sevas (
  id              BIGINT PRIMARY KEY,
  temple_id       INTEGER REFERENCES temples(id),
  temple_name     TEXT DEFAULT '',
  temple_location TEXT DEFAULT '',
  name            TEXT NOT NULL,
  description     TEXT DEFAULT '',
  category        TEXT DEFAULT '',
  cost            INTEGER DEFAULT 0,
  duration        TEXT DEFAULT '',
  pooja_id        INTEGER,
  is_rural_temple BOOLEAN DEFAULT FALSE,
  deliverables    JSONB NOT NULL DEFAULT '[]'::jsonb,
  pandit_ids      JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url       TEXT DEFAULT '',
  extra           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Sankalpas (enhanced with Proof-of-Sankalpa™ columns)
-- ============================================================
CREATE TABLE IF NOT EXISTS sankalpas (
  id              BIGINT PRIMARY KEY,
  sankalpa_uid    TEXT UNIQUE,
  user_id         BIGINT REFERENCES users(id) ON DELETE CASCADE,
  user_email      TEXT NOT NULL,
  seva_id         INTEGER NOT NULL,
  devotee_name    TEXT NOT NULL,
  gotra           TEXT NOT NULL,
  rashi           TEXT,
  nakshatra       TEXT,
  address         TEXT NOT NULL,
  pincode         TEXT NOT NULL,
  phone           TEXT NOT NULL,
  seva_date       DATE NOT NULL,
  pandit_id       INTEGER,
  status          TEXT NOT NULL DEFAULT 'Pending',
  proof_video_url TEXT,
  tracking_id     TEXT,
  pandit_notes    TEXT,
  -- Proof-of-Sankalpa™ verification columns
  sankalpa_hash       TEXT,
  certificate_id      TEXT,
  trust_score         INTEGER DEFAULT 0,
  spatial_distance_m  NUMERIC(10,2),
  spatial_valid       BOOLEAN DEFAULT FALSE,
  temporal_valid      BOOLEAN DEFAULT FALSE,
  acoustic_confidence NUMERIC(4,3),
  verification_qr     TEXT,
  verified_at         TIMESTAMPTZ,
  extra           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Books
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id          BIGINT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT DEFAULT '',
  image_url   TEXT DEFAULT '',
  content_key TEXT DEFAULT '',
  tags        JSONB NOT NULL DEFAULT '[]'::jsonb,
  extra       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Products (Dharma Mart)
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id              BIGINT PRIMARY KEY,
  name            TEXT NOT NULL,
  description     TEXT DEFAULT '',
  price           NUMERIC(12,2) NOT NULL DEFAULT 0,
  category        TEXT DEFAULT '',
  image_url       TEXT DEFAULT '',
  in_stock        BOOLEAN DEFAULT TRUE,
  rating          NUMERIC(3,2) DEFAULT 0,
  origin          TEXT DEFAULT '',
  eco_certified   BOOLEAN DEFAULT FALSE,
  satvik_verified BOOLEAN DEFAULT FALSE,
  extra           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Donations
-- ============================================================
CREATE TABLE IF NOT EXISTS donations (
  id          BIGINT PRIMARY KEY,
  user_id     BIGINT REFERENCES users(id) ON DELETE SET NULL,
  temple_id   INTEGER,
  amount      NUMERIC(12,2) NOT NULL,
  purpose     TEXT DEFAULT 'General',
  status      TEXT NOT NULL DEFAULT 'completed',
  receipt_url TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id          BIGINT PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'info',
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  action_url  TEXT,
  meta        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Achievements / Badges
-- ============================================================
CREATE TABLE IF NOT EXISTS achievements (
  id          BIGINT PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_key   TEXT NOT NULL,
  badge_name  TEXT NOT NULL,
  description TEXT DEFAULT '',
  xp_reward   INTEGER DEFAULT 0,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Chat Rooms (structured from JSONB payload)
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_rooms (
  id            BIGINT PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  icon          TEXT DEFAULT '🙏',
  members_count INTEGER DEFAULT 0,
  last_active   TEXT DEFAULT '',
  category      TEXT DEFAULT 'general',
  tags          JSONB NOT NULL DEFAULT '[]'::jsonb,
  type          TEXT DEFAULT 'public',
  extra         JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Satsang Messages
-- ============================================================
CREATE TABLE IF NOT EXISTS satsang_messages (
  id          BIGINT PRIMARY KEY,
  room_id     INTEGER NOT NULL,
  user_id     BIGINT NOT NULL,
  user_name   TEXT NOT NULL,
  user_avatar TEXT DEFAULT '',
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Spiritual Growth
-- ============================================================
CREATE TABLE IF NOT EXISTS spiritual_growth (
  id                   BIGINT PRIMARY KEY,
  user_id              BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  xp                   INTEGER NOT NULL DEFAULT 0,
  level                INTEGER NOT NULL DEFAULT 1,
  xp_for_next_level    INTEGER NOT NULL DEFAULT 100,
  xp_for_current_level INTEGER NOT NULL DEFAULT 0,
  streak               INTEGER NOT NULL DEFAULT 0,
  daily_tasks          JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_update          DATE DEFAULT CURRENT_DATE
);

-- ============================================================
-- Chat History (AI conversations)
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_history (
  id           BIGINT PRIMARY KEY,
  user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  messages     JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Bookmarks
-- ============================================================
CREATE TABLE IF NOT EXISTS bookmarks (
  id         BIGINT PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  context    TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AI Activity Log
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_activity_log (
  id          BIGINT PRIMARY KEY,
  type        TEXT NOT NULL DEFAULT 'query',
  endpoint    TEXT DEFAULT '',
  model       TEXT DEFAULT '',
  requester   TEXT DEFAULT '',
  success     BOOLEAN DEFAULT TRUE,
  duration_ms INTEGER DEFAULT 0,
  input_size  INTEGER DEFAULT 0,
  output_size INTEGER DEFAULT 0,
  extra       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Yatra Quotes
-- ============================================================
CREATE TABLE IF NOT EXISTS yatra_quotes (
  id             BIGINT PRIMARY KEY,
  user_id        BIGINT REFERENCES users(id) ON DELETE SET NULL,
  yatra_id       INTEGER NOT NULL,
  group_size     INTEGER DEFAULT 1,
  preferred_date DATE,
  message        TEXT DEFAULT '',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Pending Pandits
-- ============================================================
CREATE TABLE IF NOT EXISTS pending_pandits (
  id                   BIGINT PRIMARY KEY,
  name                 TEXT NOT NULL,
  specialization       TEXT DEFAULT '',
  phone                TEXT DEFAULT '',
  location             TEXT DEFAULT '',
  submitted_by_user_id BIGINT,
  status               TEXT NOT NULL DEFAULT 'pending',
  rating               NUMERIC(3,2) DEFAULT 0,
  extra                JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Indexes for common query patterns
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_temples_deity ON temples(deity);
CREATE INDEX IF NOT EXISTS idx_temples_location ON temples(location);
CREATE INDEX IF NOT EXISTS idx_poojas_deity ON poojas(deity);
CREATE INDEX IF NOT EXISTS idx_pandits_status ON pandits(status);
CREATE INDEX IF NOT EXISTS idx_pandits_location ON pandits(location);
CREATE INDEX IF NOT EXISTS idx_sankalpas_user ON sankalpas(user_id);
CREATE INDEX IF NOT EXISTS idx_sankalpas_status ON sankalpas(status);
CREATE INDEX IF NOT EXISTS idx_sankalpas_pandit ON sankalpas(pandit_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_achievements_user ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_satsang_messages_room ON satsang_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_spiritual_growth_user ON spiritual_growth(user_id);
CREATE INDEX IF NOT EXISTS idx_donations_user ON donations(user_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
