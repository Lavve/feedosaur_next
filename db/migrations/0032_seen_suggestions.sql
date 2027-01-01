-- Kept when the suggestions are counted again, so that only what the user has
-- never seen is shown as new.
CREATE TABLE seen_suggestions (
  user_id  INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  host     TEXT    NOT NULL,
  PRIMARY KEY (user_id, host)
) STRICT, WITHOUT ROWID;
