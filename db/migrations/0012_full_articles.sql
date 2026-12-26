-- For the plugin that fetches whole articles. The text itself is in full_html.
ALTER TABLE articles ADD COLUMN full_next_at INTEGER DEFAULT 0; -- when to fetch it. NULL = never again
ALTER TABLE articles ADD COLUMN full_tries INTEGER NOT NULL DEFAULT 0;
ALTER TABLE articles ADD COLUMN full_error TEXT; -- a code, as in feeds.error_code
