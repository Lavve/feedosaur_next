-- What has happened while nobody was looking. Only what can be solved gets a
-- solved_at, and is then also marked as read.
CREATE TABLE events (
  id          INTEGER PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- No CHECK, so that more can be added. See src/types/events.ts.
  kind        TEXT NOT NULL,
  -- What it is about, such as the id of a feed. Never twice while not solved.
  subject     TEXT NOT NULL,
  details     TEXT NOT NULL CHECK (json_valid(details)),
  created_at  INTEGER NOT NULL,
  read_at     INTEGER,
  solved_at   INTEGER
) STRICT;

CREATE INDEX events_user ON events (user_id, id);
CREATE INDEX events_open ON events (kind, subject) WHERE solved_at IS NULL;
