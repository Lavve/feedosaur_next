-- How the fetches of all feeds went, for the statistics. Only the last day is
-- kept.
CREATE TABLE fetch_counts (
  hour      INTEGER PRIMARY KEY,  -- the start of the hour
  fetched   INTEGER NOT NULL,     -- all of them
  with_new  INTEGER NOT NULL,     -- those that gave new articles
  failed    INTEGER NOT NULL
) STRICT;
