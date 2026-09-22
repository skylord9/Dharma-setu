-- =====================================================================
-- Dharma Setu — Unified Schema (PostgreSQL + LibSQL/Turso compatible)
-- Run via:  npm run db:migrate
-- =====================================================================

-- ── Extensions (PostgreSQL only — ignored by LibSQL) ──────────────────────
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- uncomment for PG

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- USERS & AUTH
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER     PRIMARY KEY,
    name          TEXT        NOT NULL,
    email         TEXT        UNIQUE,
    password      TEXT        NOT NULL DEFAULT '',
    phone         TEXT        DEFAULT '',
    role          TEXT        NOT NULL DEFAULT 'user',   -- user | admin | pandit | temple_admin
    avatar_url    TEXT        DEFAULT '',
    bio           TEXT        DEFAULT '',
    auth_provider TEXT        DEFAULT 'local',           -- local | google
    following     TEXT        NOT NULL DEFAULT '[]',     -- JSON array of user IDs
    followers     TEXT        NOT NULL DEFAULT '[]',
    extra         TEXT        NOT NULL DEFAULT '{}',
    created_at    TEXT        NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT        NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role  ON users(role);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TEMPLES  (core content)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS temples (
    id                  INTEGER PRIMARY KEY,
    name                TEXT    NOT NULL,
    location            TEXT,
    history             TEXT,                 -- rich long-form text / HTML
    image_url           TEXT,
    lat                 REAL,
    lng                 REAL,
    crowd_level         TEXT    DEFAULT 'Medium',
    darshan_timings     TEXT,
    deity               TEXT,
    tags                TEXT    DEFAULT '[]', -- JSON array
    estimated_cost      INTEGER DEFAULT 0,
    estimated_days      INTEGER DEFAULT 1,
    featured_order      INTEGER DEFAULT 0,
    verification_status TEXT    DEFAULT 'community', -- verified | pending | community
    state               TEXT,
    district            TEXT,
    significance        TEXT,                -- 1-2 sentence excerpt shown on cards
    official_website    TEXT,
    booking_url         TEXT,
    phone               TEXT,
    dress_code          TEXT,
    facilities          TEXT    DEFAULT '[]', -- JSON array
    nearby_temples      TEXT    DEFAULT '[]', -- JSON array of temple IDs
    circuit_order       TEXT    DEFAULT '{}', -- JSON: { "char_dham": 1, ... }
    extra               TEXT    DEFAULT '{}',
    created_at          TEXT    DEFAULT (datetime('now')),
    updated_at          TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_temples_deity    ON temples(deity);
CREATE INDEX IF NOT EXISTS idx_temples_state    ON temples(state);
CREATE INDEX IF NOT EXISTS idx_temples_verified ON temples(verification_status);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TEMPLE HISTORY ENTRIES  (separate rich content blocks)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS temple_history (
    id          INTEGER PRIMARY KEY,
    temple_id   INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
    era         TEXT,          -- e.g. "Ancient", "Medieval", "Modern"
    period      TEXT,          -- e.g. "400-700 CE"
    title       TEXT NOT NULL,
    content     TEXT NOT NULL, -- long-form markdown / plain text
    image_url   TEXT,
    source      TEXT,          -- archaeological / textual reference
    created_at  TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_temple_history_temple ON temple_history(temple_id);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- POOJAS / RITUALS
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS poojas (
    id            INTEGER PRIMARY KEY,
    name          TEXT    NOT NULL,
    description   TEXT,
    cost          INTEGER DEFAULT 0,
    duration      TEXT,
    image_url     TEXT,
    service_type  TEXT    DEFAULT 'General',  -- General | Temple | Home | Online
    temple_ids    TEXT    DEFAULT '[]',        -- JSON array
    deity         TEXT,
    benefits      TEXT,
    samagri       TEXT,                        -- materials list (text or JSON)
    procedure     TEXT,                        -- step-by-step
    is_online     INTEGER DEFAULT 0,           -- 0 | 1
    tags          TEXT    DEFAULT '[]',
    extra         TEXT    DEFAULT '{}',
    created_at    TEXT    DEFAULT (datetime('now')),
    updated_at    TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_poojas_deity        ON poojas(deity);
CREATE INDEX IF NOT EXISTS idx_poojas_service_type ON poojas(service_type);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- BOOKS / SCRIPTURES
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS books (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL,
    description TEXT,
    image_url   TEXT,
    content_key TEXT,          -- short slug used to load book chapters
    author      TEXT,          -- original author / compiler
    language    TEXT DEFAULT 'Sanskrit',
    tradition   TEXT,          -- Vedanta | Vaishnavism | Shaivism | Yoga | etc.
    category    TEXT DEFAULT 'scripture', -- scripture | commentary | devotional | philosophy
    chapters    TEXT DEFAULT '[]',  -- JSON array of chapter objects
    tags        TEXT DEFAULT '[]',
    extra       TEXT DEFAULT '{}',
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_books_category  ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_tradition ON books(tradition);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- BOOK CHAPTERS  (dynamic, per-book)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS book_chapters (
    id          INTEGER PRIMARY KEY,
    book_id     INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    chapter_no  INTEGER NOT NULL,
    title       TEXT NOT NULL,
    content     TEXT NOT NULL,  -- full text / markdown
    summary     TEXT,
    verse_count INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_chapters_book ON book_chapters(book_id);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- YATRAS / PILGRIMAGES
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS yatras (
    id             INTEGER PRIMARY KEY,
    name           TEXT    NOT NULL,
    description    TEXT,
    itinerary      TEXT    DEFAULT '[]', -- JSON array of day-objects
    image_url      TEXT,
    tiers          TEXT    DEFAULT '[]', -- JSON: [{name,price,includes}, ...]
    duration_days  INTEGER DEFAULT 1,
    group_size     TEXT,
    region         TEXT,
    difficulty     TEXT    DEFAULT 'Easy',
    best_season    TEXT,
    start_point    TEXT,
    end_point      TEXT,
    highlights     TEXT    DEFAULT '[]',
    tags           TEXT    DEFAULT '[]',
    extra          TEXT    DEFAULT '{}',
    created_at     TEXT    DEFAULT (datetime('now')),
    updated_at     TEXT    DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- EVENTS  (festivals, special occasions, live events)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY,
    name        TEXT    NOT NULL,
    description TEXT,
    dates       TEXT,           -- human-readable, e.g. "Jan 14-15"
    start_date  TEXT,           -- ISO 8601
    end_date    TEXT,
    location    TEXT,
    image_url   TEXT,
    crowd_level TEXT    DEFAULT 'Medium',
    temple_id   INTEGER,        -- optional FK (not enforced for flexibility)
    category    TEXT    DEFAULT 'festival',  -- festival | ceremony | yatra | cultural
    is_recurring INTEGER DEFAULT 1,
    tags        TEXT    DEFAULT '[]',
    extra       TEXT    DEFAULT '{}',
    created_at  TEXT    DEFAULT (datetime('now')),
    updated_at  TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_events_start ON events(start_date);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FESTIVALS  (separate calendar table)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS festivals (
    id          INTEGER PRIMARY KEY,
    name        TEXT    NOT NULL,
    date        TEXT,           -- "2025-10-02" or "Kartik Shukla Chaturdashi"
    description TEXT,
    image_url   TEXT,
    deity       TEXT,
    significance TEXT,
    traditions  TEXT    DEFAULT '[]',
    extra       TEXT    DEFAULT '{}',
    updated_at  TEXT    DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- PANDITS
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS pandits (
    id                    INTEGER PRIMARY KEY,
    name                  TEXT    NOT NULL,
    location              TEXT,
    specialization        TEXT,
    specialties           TEXT    DEFAULT '[]',
    services              TEXT    DEFAULT '[]',  -- ["Online", "Offline"]
    experience            INTEGER DEFAULT 0,
    rating                REAL    DEFAULT 4.5,
    cost                  INTEGER DEFAULT 0,
    image_url             TEXT,
    status                TEXT    DEFAULT 'pending', -- verified | pending | rejected
    availability          TEXT    DEFAULT '{}',
    coordinates           TEXT    DEFAULT '{}',
    is_rural              INTEGER DEFAULT 0,
    transport_cost_per_km INTEGER DEFAULT 0,
    event_id              INTEGER,
    bio                   TEXT,
    languages             TEXT    DEFAULT '[]',
    extra                 TEXT    DEFAULT '{}',
    created_at            TEXT    DEFAULT (datetime('now')),
    updated_at            TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_pandits_status   ON pandits(status);
CREATE INDEX IF NOT EXISTS idx_pandits_location ON pandits(location);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- REMOTE SEVAS
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS remote_sevas (
    id                INTEGER PRIMARY KEY,
    temple_id         INTEGER,
    temple_name       TEXT,
    temple_location   TEXT,
    name              TEXT    NOT NULL,
    description       TEXT,
    category          TEXT,
    cost              INTEGER DEFAULT 0,
    duration          TEXT,
    pooja_id          INTEGER,
    is_rural_temple   INTEGER DEFAULT 0,
    deliverables      TEXT    DEFAULT '[]',
    pandit_ids        TEXT    DEFAULT '[]',
    image_url         TEXT,
    extra             TEXT    DEFAULT '{}',
    created_at        TEXT    DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- PRODUCTS  (Dharma Mart)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS products (
    id           INTEGER PRIMARY KEY,
    name         TEXT    NOT NULL,
    description  TEXT,
    price        INTEGER DEFAULT 0,
    image_url    TEXT,
    category     TEXT    DEFAULT 'general',
    stock        INTEGER DEFAULT 999,
    rating       REAL    DEFAULT 4.5,
    reviews      INTEGER DEFAULT 0,
    tags         TEXT    DEFAULT '[]',
    is_certified INTEGER DEFAULT 0,  -- lab-tested / temple-sourced
    vendor       TEXT,
    extra        TEXT    DEFAULT '{}',
    created_at   TEXT    DEFAULT (datetime('now')),
    updated_at   TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SPIRITUAL QUOTES / YATRA QUOTES
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS spiritual_quotes (
    id         INTEGER PRIMARY KEY,
    text       TEXT    NOT NULL,
    author     TEXT,
    source     TEXT,     -- book / scripture reference
    language   TEXT    DEFAULT 'en',
    category   TEXT    DEFAULT 'general',
    tags       TEXT    DEFAULT '[]',
    created_at TEXT    DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- BOOKINGS
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS bookings (
    id              INTEGER PRIMARY KEY,
    user_id         INTEGER NOT NULL,
    user_name       TEXT    NOT NULL,
    user_email      TEXT    NOT NULL,
    type            TEXT    NOT NULL,    -- darshan | pooja | yatra | pandit
    item_id         INTEGER NOT NULL,
    item_name       TEXT    NOT NULL,
    cost            REAL    DEFAULT 0,
    details         TEXT    DEFAULT '{}',
    tier_name       TEXT,
    duration        INTEGER,
    status          TEXT    DEFAULT 'confirmed',
    booking_date    TEXT,
    time_slot       TEXT,
    cancelled_at    TEXT,
    cancel_reason   TEXT,
    rescheduled_at  TEXT,
    created_at      TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bookings_user   ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- POSTS  (community feed)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS posts (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL,
    user_name  TEXT    NOT NULL,
    image_url  TEXT    DEFAULT '',
    caption    TEXT    NOT NULL,
    likes      TEXT    DEFAULT '[]',
    comments   TEXT    DEFAULT '[]',
    created_at TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SATSANG / CHAT
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS chat_rooms (
    id             INTEGER PRIMARY KEY,
    name           TEXT    NOT NULL,
    description    TEXT,
    icon           TEXT,
    members_count  INTEGER DEFAULT 0,
    last_active    TEXT,
    category       TEXT,
    tags           TEXT    DEFAULT '[]',
    type           TEXT    DEFAULT 'public',
    extra          TEXT    DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS satsang_messages (
    id          INTEGER PRIMARY KEY,
    room_id     INTEGER NOT NULL,
    user_id     INTEGER NOT NULL,
    user_name   TEXT    NOT NULL,
    user_avatar TEXT,
    text        TEXT    NOT NULL,
    created_at  TEXT    DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_satsang_room ON satsang_messages(room_id);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SANKALPAS (remote seva orders)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS sankalpas (
    id                   INTEGER PRIMARY KEY,
    sankalpa_uid         TEXT    UNIQUE,
    user_id              INTEGER,
    user_email           TEXT,
    seva_id              INTEGER,
    devotee_name         TEXT,
    gotra                TEXT,
    rashi                TEXT,
    nakshatra            TEXT,
    address              TEXT,
    pincode              TEXT,
    phone                TEXT,
    seva_date            TEXT,
    pandit_id            INTEGER,
    status               TEXT    DEFAULT 'pending',
    proof_video_url      TEXT,
    tracking_id          TEXT,
    pandit_notes         TEXT,
    extra                TEXT    DEFAULT '{}',
    created_at           TEXT    DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- ACTIVITY LOGS
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS activity_log (
    id         INTEGER PRIMARY KEY,
    type       TEXT DEFAULT 'general',
    message    TEXT NOT NULL,
    user_id    INTEGER,
    user_name  TEXT,
    meta       TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activity_type ON activity_log(type);

CREATE TABLE IF NOT EXISTS ai_activity_log (
    id           INTEGER PRIMARY KEY,
    type         TEXT,
    endpoint     TEXT,
    model        TEXT,
    requester    TEXT DEFAULT '{}',
    success      INTEGER DEFAULT 1,
    duration_ms  INTEGER,
    input_size   INTEGER,
    output_size  INTEGER,
    error        TEXT,
    extra        TEXT DEFAULT '{}',
    created_at   TEXT DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- USER DATA
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS user_preferences (
    id          INTEGER PRIMARY KEY,
    user_id     INTEGER UNIQUE NOT NULL,
    preferences TEXT DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS spiritual_growth (
    id                    INTEGER PRIMARY KEY,
    user_id               INTEGER UNIQUE NOT NULL,
    xp                    INTEGER DEFAULT 0,
    level                 INTEGER DEFAULT 1,
    xp_for_next_level     INTEGER DEFAULT 100,
    xp_for_current_level  INTEGER DEFAULT 0,
    streak                INTEGER DEFAULT 0,
    daily_tasks           TEXT    DEFAULT '[]',
    last_update           TEXT
);

CREATE TABLE IF NOT EXISTS bookmarks (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL,
    text       TEXT,
    context    TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);

CREATE TABLE IF NOT EXISTS chat_history (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL,
    messages     TEXT    DEFAULT '[]',
    last_updated TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS yatra_quotes (
    id             INTEGER PRIMARY KEY,
    user_id        INTEGER,
    yatra_id       INTEGER,
    group_size     INTEGER,
    preferred_date TEXT,
    message        TEXT,
    created_at     TEXT DEFAULT (datetime('now'))
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- PENDING SUBMISSIONS (awaiting admin approval)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS pending_temples (
    id                    INTEGER PRIMARY KEY,
    name                  TEXT,
    location              TEXT,
    deity                 TEXT,
    description           TEXT,
    image_url             TEXT,
    lat                   REAL,
    lng                   REAL,
    crowd_level           TEXT,
    submitted_by          TEXT,
    submitted_by_user_id  INTEGER,
    status                TEXT DEFAULT 'pending',
    estimated_cost        INTEGER,
    estimated_days        INTEGER,
    extra                 TEXT DEFAULT '{}',
    created_at            TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pending_pandits (
    id                    INTEGER PRIMARY KEY,
    name                  TEXT,
    specialization        TEXT,
    phone                 TEXT,
    location              TEXT,
    submitted_by_user_id  INTEGER,
    status                TEXT    DEFAULT 'pending',
    rating                REAL    DEFAULT 0,
    extra                 TEXT    DEFAULT '{}',
    created_at            TEXT    DEFAULT (datetime('now'))
);
