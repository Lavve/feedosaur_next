-- For a target that is a browser: it goes away when the browser is signed out.
-- NULL = every other kind of target.
ALTER TABLE notification_targets ADD COLUMN session_hash TEXT
  REFERENCES sessions (token_hash) ON DELETE CASCADE;

CREATE INDEX notification_targets_session ON notification_targets (session_hash);
