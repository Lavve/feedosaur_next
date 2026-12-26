-- Feedosaur: initial schema (SQLite 3.37 or later)
--
-- Conventions
--   * Timestamps are Unix time in milliseconds, UTC.
--   * Booleans are 0 or 1.
--   * Every connection must run: PRAGMA foreign_keys = ON;
--   * Feeds and articles are shared by all users. Everything else belongs to one user.

------------------------------------------------------------------------------
-- Instance
------------------------------------------------------------------------------

-- Settings for the whole instance, e.g. whether registration is open.
-- Defaults live in code; only changed values are stored.
CREATE TABLE app_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL CHECK (json_valid(value)),
  updated_at  INTEGER NOT NULL
) STRICT;

------------------------------------------------------------------------------
-- Users and sign-in
------------------------------------------------------------------------------

CREATE TABLE users (
  id             INTEGER PRIMARY KEY,
  email          TEXT NOT NULL COLLATE NOCASE UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL,
  role           TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  -- Synced settings (theme, color, reading). Defaults live in code, so a new
  -- setting needs no migration. Text size is stored on the device instead.
  settings       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(settings)),
  disabled_at    INTEGER,
  created_at     INTEGER NOT NULL
) STRICT;

-- Only a hash of the session token is stored.
CREATE TABLE sessions (
  token_hash    TEXT PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  device_name   TEXT,
  created_at    INTEGER NOT NULL,
  last_seen_at  INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX sessions_expires ON sessions (expires_at);

-- Only a hash of the key is stored. The prefix lets the user recognize a key.
CREATE TABLE api_keys (
  id            INTEGER PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  key_prefix    TEXT NOT NULL,
  key_hash      TEXT NOT NULL UNIQUE,
  access        TEXT NOT NULL DEFAULT 'read' CHECK (access IN ('read', 'write')),
  created_at    INTEGER NOT NULL,
  last_used_at  INTEGER
) STRICT;

CREATE INDEX api_keys_user ON api_keys (user_id);

------------------------------------------------------------------------------
-- Feeds and articles (shared)
------------------------------------------------------------------------------

-- A feed is fetched only while someone subscribes to it. It stays in the table
-- after the last unsubscribe for as long as someone has saved articles from it.
CREATE TABLE feeds (
  id               INTEGER PRIMARY KEY,
  url              TEXT NOT NULL UNIQUE,
  site_url         TEXT,
  title            TEXT NOT NULL,
  icon_url         TEXT,

  -- Fetching
  etag             TEXT,
  last_modified    TEXT,
  next_fetch_at    INTEGER NOT NULL DEFAULT 0,
  last_fetched_at  INTEGER,

  -- Health: failing = error_count > 0, quiet = old last_article_at
  last_article_at  INTEGER,
  error_count      INTEGER NOT NULL DEFAULT 0,
  error_code       TEXT,     -- e.g. 'http_404', 'timeout', 'invalid_xml'
  error_message    TEXT,
  failing_since    INTEGER,

  created_at       INTEGER NOT NULL
) STRICT;

CREATE INDEX feeds_next_fetch ON feeds (next_fetch_at);

CREATE TABLE articles (
  id             INTEGER PRIMARY KEY,
  feed_id        INTEGER NOT NULL REFERENCES feeds (id) ON DELETE RESTRICT,
  guid           TEXT NOT NULL,   -- the feed's own id, or the link if it has none
  url            TEXT,
  title          TEXT NOT NULL,
  author         TEXT,
  content_html   TEXT,            -- from the feed, sanitized
  full_html      TEXT,            -- fetched from the site, sanitized
  image_url      TEXT,
  published_at   INTEGER,         -- as given by the feed
  sort_at        INTEGER NOT NULL,-- published_at, or first_seen_at if missing or in the future
  first_seen_at  INTEGER NOT NULL,
  updated_at     INTEGER,
  fingerprint    TEXT,            -- for finding duplicates across feeds later
  raw            TEXT CHECK (raw IS NULL OR json_valid(raw)), -- original item, so it can be processed again
  UNIQUE (feed_id, guid)
) STRICT;

CREATE INDEX articles_sort ON articles (sort_at DESC, id DESC);
CREATE INDEX articles_feed_sort ON articles (feed_id, sort_at DESC, id DESC);
CREATE INDEX articles_fingerprint ON articles (fingerprint) WHERE fingerprint IS NOT NULL;

-- Remembers articles that cleanup has removed, so that they do not come back
-- as new while the feed still lists them.
CREATE TABLE removed_articles (
  feed_id       INTEGER NOT NULL REFERENCES feeds (id) ON DELETE CASCADE,
  guid          TEXT NOT NULL,
  last_seen_at  INTEGER NOT NULL,
  PRIMARY KEY (feed_id, guid)
) STRICT, WITHOUT ROWID;

------------------------------------------------------------------------------
-- Categories and subscriptions (per user)
------------------------------------------------------------------------------

CREATE TABLE categories (
  id        INTEGER PRIMARY KEY,
  user_id   INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name      TEXT NOT NULL COLLATE NOCASE,
  position  INTEGER NOT NULL DEFAULT 0,
  UNIQUE (user_id, name),
  UNIQUE (id, user_id)
) STRICT;

CREATE TABLE subscriptions (
  id                INTEGER PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  feed_id           INTEGER NOT NULL REFERENCES feeds (id) ON DELETE RESTRICT,
  category_id       INTEGER,
  title             TEXT,        -- the user's own name; NULL = the feed's title
  position          INTEGER NOT NULL DEFAULT 0,
  -- NULL = automatic. The shared feed is fetched at the shortest interval any subscriber asks for.
  interval_minutes  INTEGER CHECK (interval_minutes IS NULL OR interval_minutes >= 5),
  full_text         INTEGER NOT NULL DEFAULT 0 CHECK (full_text IN (0, 1)),
  show_thumbnails   INTEGER NOT NULL DEFAULT 1 CHECK (show_thumbnails IN (0, 1)),
  -- Older articles count as read, so a new subscription does not start with hundreds of unread.
  unread_from       INTEGER NOT NULL,
  created_at        INTEGER NOT NULL,
  UNIQUE (user_id, feed_id),
  UNIQUE (id, user_id),
  -- Includes user_id, so a subscription can never use another user's category.
  FOREIGN KEY (category_id, user_id) REFERENCES categories (id, user_id)
) STRICT;

CREATE INDEX subscriptions_feed ON subscriptions (feed_id);
CREATE INDEX subscriptions_category ON subscriptions (category_id, user_id);

-- Deleting a category keeps its feeds and leaves them without a category.
CREATE TRIGGER categories_before_delete BEFORE DELETE ON categories
BEGIN
  UPDATE subscriptions SET category_id = NULL WHERE category_id = OLD.id;
END;

------------------------------------------------------------------------------
-- Reading state (per user)
------------------------------------------------------------------------------

-- A row exists only once the user, or a filter with action 'save', has done something.
CREATE TABLE article_states (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  -- NULL = the user has not decided, so filters and unread_from apply.
  -- 0 or 1 = the user's own choice, which always wins.
  is_read     INTEGER CHECK (is_read IS NULL OR is_read IN (0, 1)),
  read_at     INTEGER,
  -- Set by "Mark all read". Undo sets is_read = 0 for every row with the same batch.
  read_batch  TEXT,
  -- Saved articles are never removed by cleanup, and they survive an unsubscribe.
  saved_at    INTEGER,
  PRIMARY KEY (user_id, article_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX article_states_article ON article_states (article_id);
CREATE INDEX article_states_saved ON article_states (user_id, saved_at DESC) WHERE saved_at IS NOT NULL;
CREATE INDEX article_states_batch ON article_states (user_id, read_batch) WHERE read_batch IS NOT NULL;

------------------------------------------------------------------------------
-- Filters (per user)
------------------------------------------------------------------------------

CREATE TABLE filters (
  id               INTEGER PRIMARY KEY,
  user_id          INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  subscription_id  INTEGER,      -- NULL = all feeds
  name             TEXT,
  enabled          INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  match            TEXT NOT NULL DEFAULT 'all' CHECK (match IN ('all', 'any')),
  -- [{"field":"title","op":"contains","value":"sponsored"}]
  -- JSON, so plugins can add fields and operators without a migration.
  conditions       TEXT NOT NULL CHECK (json_valid(conditions) AND json_type(conditions) = 'array'),
  -- No CHECK on the value, so plugins can add actions. Built in: 'hide', 'mark_read', 'save'.
  action           TEXT NOT NULL,
  -- NULL = new or changed, so it must run on the articles that already exist.
  applied_at       INTEGER,
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL,
  FOREIGN KEY (subscription_id, user_id) REFERENCES subscriptions (id, user_id) ON DELETE CASCADE
) STRICT;

CREATE INDEX filters_user ON filters (user_id);
CREATE INDEX filters_subscription ON filters (subscription_id, user_id);

-- Which filter matched which article. 'hide' and 'mark_read' are read from here
-- and never written to article_states, so turning a filter off, changing it or
-- deleting it takes full effect, and the app can show which filter hid an article.
-- 'save' also sets article_states.saved_at, so deleting a filter never loses a saved article.
CREATE TABLE filter_matches (
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  filter_id   INTEGER NOT NULL REFERENCES filters (id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, filter_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX filter_matches_filter ON filter_matches (filter_id);
