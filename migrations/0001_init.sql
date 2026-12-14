PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS weddings (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  couple_names TEXT NOT NULL,
  wedding_date TEXT NOT NULL,
  rsvp_deadline TEXT NOT NULL,
  upload_passcode TEXT,
  moderation_required INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS planner_users (
  id TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'couple',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  wedding_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES planner_users(id) ON DELETE CASCADE,
  FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL,
  primary_name TEXT NOT NULL,
  contact_info TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('attending', 'declining')),
  guest_count INTEGER NOT NULL DEFAULT 0,
  song_request TEXT,
  guest_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rsvp_guests (
  id TEXT PRIMARY KEY,
  rsvp_id TEXT NOT NULL,
  wedding_id TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  starter TEXT,
  main_course TEXT,
  dessert TEXT,
  dietary TEXT NOT NULL DEFAULT 'None',
  sort_order INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (rsvp_id) REFERENCES rsvps(id) ON DELETE CASCADE,
  FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  original_name TEXT,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_rsvps_wedding ON rsvps(wedding_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rsvp_guests_rsvp ON rsvp_guests(rsvp_id);
CREATE INDEX IF NOT EXISTS idx_rsvp_guests_wedding ON rsvp_guests(wedding_id);
CREATE INDEX IF NOT EXISTS idx_photos_wedding_status ON photos(wedding_id, status, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);