-- The words are now stored without punctuation, so that short ones such as "TV"
-- can be found. All articles have to be added again.
INSERT OR IGNORE INTO article_search_queue (article_id) SELECT id FROM articles;
