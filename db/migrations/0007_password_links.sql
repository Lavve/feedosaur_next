-- A link where a user chooses a password: for new users, and for those who have
-- forgotten theirs. Only a hash of the token is stored, and a user has one link
-- at the most. Users without a password have an empty password_hash.
CREATE TABLE password_links (
  token_hash  TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL
) STRICT, WITHOUT ROWID;
