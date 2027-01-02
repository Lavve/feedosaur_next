-- The AI service of each user, which is asked with a key of their own.
CREATE TABLE ai_settings (
  user_id     INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- No CHECK, so that more can be added. See src/constants/ai.ts.
  service     TEXT NOT NULL,
  -- Empty for the services whose address is known.
  url         TEXT NOT NULL,
  -- Works like a password. Empty if the service does not need one.
  key         TEXT NOT NULL,
  model       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
) STRICT;
