-- Feeds that have just been counted as broken, until the worker has told those
-- who follow them. It waits a little, so that many at once become one message.
CREATE TABLE notification_failures (
  feed_id     INTEGER PRIMARY KEY REFERENCES feeds (id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL
) STRICT;
