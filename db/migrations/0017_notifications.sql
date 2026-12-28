-- 1 = tell the user about new articles that match. The name is used in the text.
ALTER TABLE filters ADD COLUMN notifies INTEGER NOT NULL DEFAULT 0
  CHECK (notifies IN (0, 1));

-- Where the notifications of a user are sent.
CREATE TABLE notification_targets (
  id          INTEGER PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  -- No CHECK, so that more can be added. See src/constants/notifications.ts.
  kind        TEXT NOT NULL,
  -- Works like a password: whoever knows it can send to it.
  url         TEXT NOT NULL,
  -- The worker cannot know these: the address of the app, and the language of
  -- a user who follows the browser. Both are from when the target was saved.
  app_url     TEXT NOT NULL,
  locale      TEXT NOT NULL,
  enabled     INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  error_code  TEXT,
  created_at  INTEGER NOT NULL
) STRICT;

CREATE INDEX notification_targets_user ON notification_targets (user_id);

-- Only the templates that the user has changed. The others are in messages/.
CREATE TABLE notification_templates (
  user_id  INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  event    TEXT NOT NULL,
  title    TEXT NOT NULL,
  body     TEXT NOT NULL,
  PRIMARY KEY (user_id, event)
) STRICT, WITHOUT ROWID;

-- New articles that a filter has found, until the worker has put them together.
CREATE TABLE notification_matches (
  filter_id   INTEGER NOT NULL REFERENCES filters (id) ON DELETE CASCADE,
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  PRIMARY KEY (filter_id, article_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX notification_matches_article ON notification_matches (article_id);

-- A row is removed when it has been sent, or after the last attempt.
CREATE TABLE notification_deliveries (
  id          INTEGER PRIMARY KEY,
  target_id   INTEGER NOT NULL REFERENCES notification_targets (id) ON DELETE CASCADE,
  message     TEXT NOT NULL CHECK (json_valid(message)),
  attempts    INTEGER NOT NULL DEFAULT 0,
  next_at     INTEGER NOT NULL,
  created_at  INTEGER NOT NULL
) STRICT;

CREATE INDEX notification_deliveries_next ON notification_deliveries (next_at);
CREATE INDEX notification_deliveries_target ON notification_deliveries (target_id);
