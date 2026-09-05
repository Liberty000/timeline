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
