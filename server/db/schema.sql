-- 德国精神之旅 · SQLite schema (server source of truth)
-- Times are UTC epoch milliseconds. IDs of user data are client-generated UUID v7.
-- Every synced table has: id, child_id, device_id, created_at, updated_at, deleted_at, server_seq.
-- Content (map, chapters, questions, crests) is NOT here: it ships with the app as static files
-- and is referenced by stable string ids such as 'city:weimar' or 'q:ch1:04'.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT OR IGNORE INTO meta (key, value) VALUES ('seq', '0'), ('schema_version', '1');

CREATE TABLE IF NOT EXISTS children (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  birth_year  INTEGER,
  avatar      TEXT,                 -- emoji or photo id
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS devices (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,      -- 'iPad', 'Papa iPhone'
  token_hash    TEXT NOT NULL UNIQUE, -- sha256 of the bearer token
  created_at    INTEGER NOT NULL,
  last_seen_at  INTEGER,
  revoked_at    INTEGER
);

-- AI spending, one row per Claude call; the server refuses /api/ask once today's
-- (Europe/Berlin) sum passes DAILY_AI_BUDGET_USD. See docs/DEPLOY-V1.md.
CREATE TABLE IF NOT EXISTS ai_usage (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  day           TEXT NOT NULL,      -- '2026-12-24'
  route         TEXT NOT NULL,      -- 'ask' | 'diary' | 'photo-check'
  model         TEXT NOT NULL,
  input_tokens  INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  cache_read_tokens INTEGER NOT NULL DEFAULT 0,
  usd           REAL NOT NULL,
  at            INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ai_usage_day ON ai_usage(day);

-- Shared columns are repeated per table (SQLite has no inheritance).
CREATE TABLE IF NOT EXISTS visits (
  id          TEXT PRIMARY KEY,
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  feature_id  TEXT NOT NULL,
  visited_at  INTEGER NOT NULL,
  lat         REAL,
  lon         REAL,
  note        TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS photos (
  id          TEXT PRIMARY KEY,
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  kind        TEXT NOT NULL DEFAULT 'photo' CHECK (kind IN ('photo','audio','drawing')),  -- audio = the child's own recorded words
  feature_id  TEXT,                 -- may be null: photo not tied to a place
  qa_id       TEXT,                 -- photo attached to a note / question
  taken_at    INTEGER,
  caption     TEXT,
  file_path   TEXT,                 -- relative to DATA_DIR, set after upload
  thumb_path  TEXT,
  sha256      TEXT,
  width       INTEGER,
  height      INTEGER,
  uploaded    INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

-- Ids of photos, recordings, drawings and questions the family deleted. The content itself is
-- gone; the id stays so a late upload or answer can't bring it back.
CREATE TABLE IF NOT EXISTS deleted_items (
  id          TEXT PRIMARY KEY,
  deleted_at  INTEGER NOT NULL
);

-- Every "问问小扫" question and its answer. These ARE the child's notes.
CREATE TABLE IF NOT EXISTS qa (
  id                   TEXT PRIMARY KEY,
  child_id             TEXT REFERENCES children(id),
  device_id            TEXT,
  feature_id           TEXT,        -- what was tapped ('state:by'), null for free questions
  intent               TEXT NOT NULL CHECK (intent IN ('pronounce','what','history','meaning','free','note')),
  question             TEXT,        -- typed or transcribed text (may be generated from intent)
  question_audio_path  TEXT,        -- the child's own recording, optional
  context_json         TEXT,        -- tap context: chapter, cue, label, recent questions
  answer_zh            TEXT,
  answer_de            TEXT,
  answer_audio_path    TEXT,
  status               TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','answered','failed','local')),
  model                TEXT,
  pinned               INTEGER NOT NULL DEFAULT 0, -- kid marked it as favourite
  created_at           INTEGER NOT NULL,
  updated_at           INTEGER NOT NULL,
  deleted_at           INTEGER,
  server_seq           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quiz_answers (
  id           TEXT PRIMARY KEY,
  child_id     TEXT REFERENCES children(id),
  device_id    TEXT,
  question_id  TEXT NOT NULL,
  chapter      INTEGER NOT NULL,
  choice       INTEGER NOT NULL,
  correct      INTEGER NOT NULL,    -- recorded for the diary, never shown as a score
  answered_at  INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL,
  deleted_at   INTEGER,
  server_seq   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS crests (
  id          TEXT PRIMARY KEY,     -- 'crest:<child_id>:<state_id>'
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  state_id    TEXT NOT NULL,
  passed_at   INTEGER,
  lit_at      INTEGER,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pages (
  id          TEXT PRIMARY KEY,     -- 'page:<child_id>:<chapter>'
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  chapter     INTEGER NOT NULL,
  method      TEXT NOT NULL DEFAULT 'clues' CHECK (method IN ('clues','parent')),
  found_at    INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

-- Main line: one row per trip day once its star is lit.
-- Photo treasure hunt: one row per clue a child has found (see src/content/quests.ts).
CREATE TABLE IF NOT EXISTS clue_finds (
  id          TEXT PRIMARY KEY,     -- 'clue:<child_id>:<clue_id>'
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  clue_id     TEXT NOT NULL,        -- content id, e.g. 'clue:ch1:tower'
  chapter     INTEGER NOT NULL,
  photo_id    TEXT REFERENCES photos(id),
  method      TEXT NOT NULL CHECK (method IN ('ai','parent','spotted','pending')),  -- parent = passed by a parent (maybe not visited); spotted = seen from the car; pending = offline, AI check later
  visited     INTEGER NOT NULL DEFAULT 1,   -- 0 when a parent passed it without going there (diary says so)
  verdict     TEXT CHECK (verdict IN ('yes','no','unsure')),
  found_at    INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS clue_finds_child ON clue_finds(child_id, chapter);

-- Friends moments (src/content/moments.ts): small optional per-day tasks with the friends
-- we stay with (photo together, a card game, ...). Friends' names never go in content/repo.
CREATE TABLE IF NOT EXISTS moments (
  id          TEXT PRIMARY KEY,     -- 'moment:<child_id>:<date>:<moment_id>'
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  day         TEXT NOT NULL,        -- '2026-12-24' (Europe/Berlin)
  moment_id   TEXT NOT NULL,        -- 'm:cards'
  photo_id    TEXT REFERENCES photos(id),
  done_at     INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS moments_child ON moments(child_id, day);

-- Where the car is (from the iPhone tracker page). Only the latest fix is kept.
CREATE TABLE IF NOT EXISTS location_latest (
  id          INTEGER PRIMARY KEY CHECK (id = 1),   -- single row
  device_id   TEXT,
  lat         REAL NOT NULL,
  lon         REAL NOT NULL,
  accuracy_m  REAL,
  speed_mps   REAL,
  at          INTEGER NOT NULL      -- UTC ms of the fix
);

-- Saved track, ONLY when a parent turns on "save today's route" (for the diary map).
CREATE TABLE IF NOT EXISTS track_points (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  day         TEXT NOT NULL,        -- YYYY-MM-DD Europe/Berlin
  lat         REAL NOT NULL,
  lon         REAL NOT NULL,
  at          INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS track_points_day ON track_points(day, at);

CREATE TABLE IF NOT EXISTS day_progress (
  id          TEXT PRIMARY KEY,     -- 'day:<child_id>:<YYYY-MM-DD>'
  child_id    TEXT REFERENCES children(id),
  device_id   TEXT,
  date        TEXT NOT NULL,        -- trip day from src/content/trip.ts
  arrived_at  INTEGER,
  story_done_at INTEGER,
  star_at     INTEGER,              -- star lit when the day's task is complete
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  server_seq  INTEGER NOT NULL DEFAULT 0
);

-- Achievements unlocked (rules live in src/content/achievements.ts).
CREATE TABLE IF NOT EXISTS achievements (
  id              TEXT PRIMARY KEY, -- 'ach:<child_id>:<achievement_id>'
  child_id        TEXT REFERENCES children(id),
  device_id       TEXT,
  achievement_id  TEXT NOT NULL,
  unlocked_at     INTEGER NOT NULL,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,
  deleted_at      INTEGER,
  server_seq      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS diary_entries (
  id              TEXT PRIMARY KEY,
  child_id        TEXT REFERENCES children(id),
  device_id       TEXT,
  date            TEXT NOT NULL,    -- local date in Europe/Berlin, 'YYYY-MM-DD'
  title_zh        TEXT,
  title_de        TEXT,
  body_zh         TEXT,
  body_de         TEXT,
  cover_photo_id  TEXT,
  route_json      TEXT,             -- the day's route for the mini map
  generated_by    TEXT,             -- 'ai:<model>' or 'manual'
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,
  deleted_at      INTEGER,
  server_seq      INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_visits_seq  ON visits(server_seq);
CREATE INDEX IF NOT EXISTS idx_photos_seq  ON photos(server_seq);
CREATE INDEX IF NOT EXISTS idx_qa_seq      ON qa(server_seq);
CREATE INDEX IF NOT EXISTS idx_quiz_seq    ON quiz_answers(server_seq);
CREATE INDEX IF NOT EXISTS idx_crests_seq  ON crests(server_seq);
CREATE INDEX IF NOT EXISTS idx_pages_seq   ON pages(server_seq);
CREATE INDEX IF NOT EXISTS idx_diary_seq   ON diary_entries(server_seq);
CREATE INDEX IF NOT EXISTS idx_day_seq     ON day_progress(server_seq);
CREATE INDEX IF NOT EXISTS idx_ach_seq     ON achievements(server_seq);
CREATE INDEX IF NOT EXISTS idx_qa_feature  ON qa(feature_id);
CREATE INDEX IF NOT EXISTS idx_photos_feature ON photos(feature_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_diary_day ON diary_entries(child_id, date) WHERE deleted_at IS NULL;
