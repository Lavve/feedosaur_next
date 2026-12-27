-- How many new articles came in each day, for the statistics. Kept apart from
-- articles, since cleanup removes those. The first fetch of a feed is not
-- counted: it brings everything that the feed lists.
CREATE TABLE article_counts (
  day    INTEGER PRIMARY KEY,  -- the start of the day, in UTC
  count  INTEGER NOT NULL
) STRICT;

INSERT INTO article_counts (day, count)
SELECT a.first_seen_at - a.first_seen_at % 86400000, COUNT(*)
FROM articles a
JOIN (SELECT feed_id, MIN(first_seen_at) AS first_fetch_at
      FROM articles GROUP BY feed_id) f ON f.feed_id = a.feed_id
WHERE a.first_seen_at > f.first_fetch_at
GROUP BY 1;
