import { AUTO_INTERVAL_WINDOW_MS } from '@/constants/feeds'
import { getDb } from '@/lib/db/client'
import type { FeedError } from '@/lib/feeds/errors'
import { getErrorInterval, getNextInterval } from '@/lib/feeds/schedule'
import type { FeedToFetch } from '@/types/feeds'

type FeedDetails = {
  title: string | null
  siteUrl: string | null
  iconUrl: string | null
  etag: string | null
  lastModified: string | null
}

/** Only feeds that someone subscribes to, the most overdue first. */
export const getDueFeeds = (limit: number): FeedToFetch[] =>
  getDb()
    .prepare(
      `SELECT id, url, etag, last_modified, error_count
       FROM feeds f
       WHERE next_fetch_at <= ?
         AND EXISTS (SELECT 1 FROM subscriptions s WHERE s.feed_id = f.id)
       ORDER BY next_fetch_at
       LIMIT ?`
    )
    .all(Date.now(), limit)
    .map(row => ({
      id: Number(row.id),
      url: String(row.url),
      etag: row.etag === null ? null : String(row.etag),
      lastModified:
        row.last_modified === null ? null : String(row.last_modified),
      errorCount: Number(row.error_count),
    }))

const getInterval = (feedId: number, now: number) => {
  const row = getDb()
    .prepare(
      `SELECT
         (SELECT MIN(interval_minutes) FROM subscriptions WHERE feed_id = :id)
           AS chosen,
         (SELECT COUNT(*) FROM articles WHERE feed_id = :id AND sort_at > :since)
           AS recent`
    )
    .get({ id: feedId, since: now - AUTO_INTERVAL_WINDOW_MS })
  return getNextInterval(
    typeof row?.chosen === 'number' ? row.chosen : null,
    Number(row?.recent)
  )
}

/** Details are null when the site said that nothing has changed. */
export const saveFeedSuccess = (
  feedId: number,
  details: FeedDetails | null
) => {
  const db = getDb()
  const now = Date.now()
  db.prepare(
    `UPDATE feeds SET
       last_fetched_at = ?, next_fetch_at = ?,
       error_count = 0, error_code = NULL, error_message = NULL,
       failing_since = NULL
     WHERE id = ?`
  ).run(now, now + getInterval(feedId, now), feedId)
  if (!details) {
    return
  }
  db.prepare(
    `UPDATE feeds SET
       title = COALESCE(?, title), site_url = ?, icon_url = ?,
       etag = ?, last_modified = ?,
       last_article_at = (SELECT MAX(sort_at) FROM articles WHERE feed_id = ?)
     WHERE id = ?`
  ).run(
    details.title,
    details.siteUrl,
    details.iconUrl,
    details.etag,
    details.lastModified,
    feedId,
    feedId
  )
  // An import gives every feed a name; only names that the user chose are kept
  db.prepare(
    `UPDATE subscriptions SET title = NULL
     WHERE feed_id = :id AND title = (SELECT title FROM feeds WHERE id = :id)`
  ).run({ id: feedId })
}

export const saveFeedError = (
  feedId: number,
  errorCount: number,
  error: FeedError
) => {
  const now = Date.now()
  getDb()
    .prepare(
      `UPDATE feeds SET
         last_fetched_at = ?, next_fetch_at = ?,
         error_count = ?, error_code = ?, error_message = ?,
         failing_since = COALESCE(failing_since, ?)
       WHERE id = ?`
    )
    .run(
      now,
      now + getErrorInterval(errorCount, error.retryAfterMs),
      errorCount,
      error.code,
      error.message,
      now,
      feedId
    )
}
