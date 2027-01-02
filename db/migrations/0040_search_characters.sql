-- The search now splits writing without spaces into characters. Finding the
-- articles that have any takes longer than letting the worker read them all.
INSERT OR IGNORE INTO article_search_queue (article_id) SELECT id FROM articles;
