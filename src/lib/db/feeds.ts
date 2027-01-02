import {
  AUTO_INTERVAL_WINDOW_MS,
  FETCH_NOW_MIN_AGE_MS,
} from '@/constants/feeds'
import { NOTIFY_AFTER_ERRORS } from '@/constants/notifications'
import { getDb } from '@/lib/db/client'
import { addFeedEvents, solveEvents } from '@/lib/db/events'
import { queueFailure } from '@/lib/db/notificationQueue'
import type { FeedError } from '@/lib/feeds/errors'
import { getErrorInterval, getNextInterval } from '@/lib/feeds/schedule'
import type { FeedToFetch } from '@/types/feeds'

type FeedDetails = {
  title: string | null
  language: string | null
  siteUrl: string | null
  iconUrl: string | null
  etag: string | null
  lastModified: string | null
}

export const getDueFeeds = (limit: number): FeedToFetch[] =>
  getDb()
    .prepare(
      `SELECT id, url, etag, last_modified, error_count
       FROM feeds f
       WHERE next_fetch_at <= ?
         AND EXISTS (SELECT 1 FROM subscriptions s
                     WHERE s.feed_id = f.id AND s.paused_at IS NULL)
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

export const requestFetch = (userId: number) => {
  const now = Date.now()
  getDb()
    .prepare(
      `UPDATE feeds SET next_fetch_at = 0
       WHERE id IN (SELECT feed_id FROM subscriptions
                    WHERE user_id = :userId AND paused_at IS NULL)
         AND (last_fetched_at IS NULL OR last_fetched_at < :recently)
         AND NOT (error_code IS 'http_429' AND next_fetch_at > :now)`
    )
    .run({ userId, now, recently: now - FETCH_NOW_MIN_AGE_MS })
}

export const countPendingFeeds = (userId: number) => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND s.paused_at IS NULL AND f.next_fetch_at = 0`
    )
    .get(userId)
  return Number(row?.count)
}

export const countFailedSince = (userId: number, since: number) =>
  Number(
    getDb()
      .prepare(
        `SELECT COUNT(*) AS count FROM subscriptions s
         JOIN feeds f ON f.id = s.feed_id
         WHERE s.user_id = ? AND s.paused_at IS NULL
           AND f.last_fetched_at >= ? AND f.error_code IS NOT NULL`
      )
      .get(userId, since)?.count
  )

const getInterval = (feedId: number, now: number) => {
  const row = getDb()
    .prepare(
      `SELECT
         (SELECT MIN(interval_minutes) FROM subscriptions
          WHERE feed_id = :id AND paused_at IS NULL)
           AS chosen,
         EXISTS (SELECT 1 FROM subscriptions
                 WHERE feed_id = :id AND interval_minutes IS NULL
                   AND paused_at IS NULL)
           AS has_automatic,
         (SELECT COUNT(*) FROM articles WHERE feed_id = :id AND sort_at > :since)
           AS recent`
    )
    .get({ id: feedId, since: now - AUTO_INTERVAL_WINDOW_MS })
  return getNextInterval({
    chosenMinutes: typeof row?.chosen === 'number' ? row.chosen : null,
    hasAutomatic: row?.has_automatic === 1,
    articlesPerWeek: Number(row?.recent),
  })
}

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
  solveEvents('feed', feedId)
  if (!details) {
    return
  }
  db.prepare(
    `UPDATE feeds SET
       title = COALESCE(?, title), language = ?, site_url = ?, icon_url = ?,
       etag = ?, last_modified = ?,
       last_article_at = (SELECT MAX(sort_at) FROM articles WHERE feed_id = ?)
     WHERE id = ?`
  ).run(
    details.title,
    details.language,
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
  if (errorCount === NOTIFY_AFTER_ERRORS) {
    addFeedEvents(feedId, error.code)
    queueFailure(feedId)
  }
}
