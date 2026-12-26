-- Links are saved without tracking parameters now. Fetches every feed again,
-- so that the articles that are still in the feeds are cleaned too.
UPDATE feeds SET etag = NULL, last_modified = NULL, next_fetch_at = 0;
