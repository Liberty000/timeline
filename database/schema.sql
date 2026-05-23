drop table if exists events;
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  -- YYYY-MM-DD
  time TEXT NOT NULL,
  -- HH:MM
  tag TEXT NOT NULL,
  -- "人生" | "旅行" | "工作" | "爱情" | "纪念日"
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);