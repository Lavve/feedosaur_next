-- For the search. Trigrams find parts of words too, so "bil" finds "elbil".
-- Only the index is stored, since the texts are in articles.
CREATE VIRTUAL TABLE article_search USING fts5 (
  title,
  body,
  content = '',
  contentless_delete = 1,
  tokenize = 'trigram'
);

-- Articles that the worker has not added yet, or that have changed since.
CREATE TABLE article_search_queue (
  article_id  INTEGER PRIMARY KEY REFERENCES articles (id) ON DELETE CASCADE
) STRICT;

INSERT INTO article_search_queue (article_id) SELECT id FROM articles;

CREATE TRIGGER articles_search_insert AFTER INSERT ON articles
BEGIN
  INSERT OR IGNORE INTO article_search_queue (article_id) VALUES (NEW.id);
END;

CREATE TRIGGER articles_search_update
AFTER UPDATE OF title, content_html, full_html ON articles
WHEN OLD.title IS NOT NEW.title
  OR OLD.content_html IS NOT NEW.content_html
  OR OLD.full_html IS NOT NEW.full_html
BEGIN
  INSERT OR IGNORE INTO article_search_queue (article_id) VALUES (NEW.id);
END;

CREATE TRIGGER articles_search_delete AFTER DELETE ON articles
BEGIN
  DELETE FROM article_search WHERE rowid = OLD.id;
END;
