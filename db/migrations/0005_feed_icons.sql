-- The small icon of a feed's site. It is kept here, so that browsers do not
-- have to ask every site for it. A row without data means that none was found.
CREATE TABLE feed_icons (
  feed_id       INTEGER PRIMARY KEY REFERENCES feeds (id) ON DELETE CASCADE,
  data          BLOB,
  content_type  TEXT,
  -- When the image last became another one. Part of its address.
  changed_at    INTEGER NOT NULL,
  checked_at    INTEGER NOT NULL
) STRICT;
