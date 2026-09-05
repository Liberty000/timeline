-- Local reset only. Do not run this file with `--remote`.
-- Remote database changes must go through `database/migrations/`.

DROP TABLE IF EXISTS annual_leave_days;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  avatar_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL, -- YYYY-MM-DD
  stop_date TEXT, -- YYYY-MM-DD; optional date used to stop duration calculations
  notes TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_events_user_order ON events (user_id, sort_order, date, created_at);

CREATE TABLE IF NOT EXISTS annual_leave_days (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  leave_date TEXT NOT NULL,
  day_count REAL NOT NULL CHECK (day_count IN (0.5, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, leave_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_annual_leave_days_user_date ON annual_leave_days (user_id, leave_date DESC);
