-- How far a user has listened. There is no row for what has not been started,
-- or has been heard to the end.
CREATE TABLE audio_positions (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  -- An article can have several files
  url         TEXT NOT NULL,
  seconds     INTEGER NOT NULL CHECK (seconds > 0),
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, article_id, url)
) STRICT, WITHOUT ROWID;

CREATE INDEX audio_positions_article ON audio_positions (article_id);
