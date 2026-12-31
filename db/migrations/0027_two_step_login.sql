-- Two-step login. There is a row only for users who have turned it on and shown
-- that their app gives the right codes. The secret has to be readable, since the
-- server calculates the same codes. A code is only accepted when its step (30
-- seconds) is later than last_step, so that nobody can use it again.
CREATE TABLE two_step_logins (
  user_id     INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  secret      TEXT NOT NULL,
  last_step   INTEGER NOT NULL,
  created_at  INTEGER NOT NULL
) STRICT;

-- For those who have lost their app. A code is deleted when it is used.
CREATE TABLE recovery_codes (
  user_id    INTEGER NOT NULL
             REFERENCES two_step_logins (user_id) ON DELETE CASCADE,
  code_hash  TEXT NOT NULL,
  PRIMARY KEY (user_id, code_hash)
) STRICT, WITHOUT ROWID;

-- Someone who has given the right password, but not the code yet.
CREATE TABLE login_challenges (
  token_hash  TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

CREATE INDEX login_challenges_user ON login_challenges (user_id);
