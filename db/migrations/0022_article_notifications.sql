-- New articles in all feeds, until the worker has told those who want to know.
-- It waits, since the feeds are fetched at different times.
CREATE TABLE notification_articles (
  article_id  INTEGER PRIMARY KEY REFERENCES articles (id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL
) STRICT;
