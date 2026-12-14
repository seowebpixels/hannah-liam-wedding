CREATE TABLE IF NOT EXISTS gallery_photos (
  id TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL,
  wedding_slug TEXT NOT NULL,
  r2_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  uploaded_by TEXT,
  caption TEXT,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'hidden')),
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_gallery_wedding_slug_status
  ON gallery_photos (wedding_slug, status, created_at DESC);