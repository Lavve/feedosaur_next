-- The models that the AI service of a user had when they last asked for them.
CREATE TABLE ai_models (
  user_id     INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- May be another service than the one in ai_settings, until that is saved.
  service     TEXT NOT NULL,
  url         TEXT NOT NULL,
  -- JSON, a list of names.
  models      TEXT NOT NULL,
  fetched_at  INTEGER NOT NULL
) STRICT;
