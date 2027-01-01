-- Feeds to suggest, from the sites that the articles of a user link to. They
-- are counted again every day.
CREATE TABLE feed_suggestions (
  user_id        INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  host           TEXT    NOT NULL,
  feed_count     INTEGER NOT NULL,  -- how many feeds link to the site
  article_count  INTEGER NOT NULL,
  PRIMARY KEY (user_id, host)
) STRICT, WITHOUT ROWID;

-- Kept for good, so that the user never sees the same suggestion again.
CREATE TABLE hidden_suggestions (
  user_id  INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  host     TEXT    NOT NULL,
  PRIMARY KEY (user_id, host)
) STRICT, WITHOUT ROWID;

-- What the server found when it looked for a feed. Shared by all users.
CREATE TABLE checked_sites (
  host           TEXT PRIMARY KEY,
  feed_url       TEXT,              -- NULL = has no feed
  title          TEXT,
  next_check_at  INTEGER NOT NULL
) STRICT;
