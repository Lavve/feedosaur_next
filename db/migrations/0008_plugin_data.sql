-- What a plugin has worked out about an article. It can always be worked out
-- again from the article, so nothing is lost if it is removed.
CREATE TABLE plugin_article_data (
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  plugin      TEXT NOT NULL,
  version     INTEGER NOT NULL,   -- of the plugin's own code
  value       TEXT CHECK (value IS NULL OR json_valid(value)), -- NULL = nothing to show
  created_at  INTEGER NOT NULL,
  PRIMARY KEY (article_id, plugin)
) STRICT, WITHOUT ROWID;
