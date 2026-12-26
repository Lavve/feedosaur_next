-- More kinds of dates are understood now. Fetches feeds with undated articles
-- again, also when the site says that nothing has changed.
UPDATE feeds
SET etag = NULL, last_modified = NULL, next_fetch_at = 0
WHERE id IN (SELECT feed_id FROM articles WHERE published_at IS NULL);
