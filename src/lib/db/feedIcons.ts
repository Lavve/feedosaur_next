import type { SQLOutputValue } from 'node:sqlite'
import {
  ICON_CHECK_INTERVAL_MS,
  ICON_RETRY_INTERVAL_MS,
} from '@/constants/icons'
import { API_ROUTES } from '@/constants/routes'
import { getDb } from '@/lib/db/client'
import type { FeedToIllustrate } from '@/lib/icons/fetchIcon'

/** For queries that have the feed as f. */
export const JOIN_ICON =
  'LEFT JOIN feed_icons fic ON fic.feed_id = f.id AND fic.data IS NOT NULL'

/** Expects f.id as feed_id and fic.changed_at as icon_version. */
export const getIconAddress = (row: Record<string, SQLOutputValue>) =>
  row.icon_version === null
    ? null
    : API_ROUTES.feedIcon(Number(row.feed_id), Number(row.icon_version))

/** Only feeds that work, since their site is known then. */
export const getFeedsWithoutIcon = (limit: number): FeedToIllustrate[] => {
  const now = Date.now()
  return getDb()
    .prepare(
      `SELECT f.id, f.url, f.site_url, f.icon_url FROM feeds f
       LEFT JOIN feed_icons i ON i.feed_id = f.id
       WHERE f.last_fetched_at IS NOT NULL AND f.error_count = 0
         AND EXISTS (SELECT 1 FROM subscriptions s WHERE s.feed_id = f.id)
         AND (i.feed_id IS NULL OR i.checked_at <
           CASE WHEN i.data IS NULL THEN :retryBefore ELSE :checkBefore END)
       ORDER BY i.checked_at
       LIMIT :limit`
    )
    .all({
      limit,
      retryBefore: now - ICON_RETRY_INTERVAL_MS,
      checkBefore: now - ICON_CHECK_INTERVAL_MS,
    })
    .map(row => ({
      id: Number(row.id),
      url: String(row.url),
      siteUrl: row.site_url === null ? null : String(row.site_url),
      iconUrl: row.icon_url === null ? null : String(row.icon_url),
    }))
}

/** An icon that was found before stays, even if it cannot be found now. */
export const saveFeedIcon = (
  feedId: number,
  icon: { data: Buffer; type: string } | null
) => {
  const now = Date.now()
  getDb()
    .prepare(
      `INSERT INTO feed_icons
         (feed_id, data, content_type, changed_at, checked_at)
       SELECT id, :data, :type, :now, :now FROM feeds WHERE id = :feedId
       ON CONFLICT (feed_id) DO UPDATE SET
         changed_at = CASE
           WHEN excluded.data IS NULL OR excluded.data IS data THEN changed_at
           ELSE excluded.changed_at
         END,
         data = COALESCE(excluded.data, data),
         content_type = COALESCE(excluded.content_type, content_type),
         checked_at = excluded.checked_at`
    )
    .run({ feedId, data: icon?.data ?? null, type: icon?.type ?? null, now })
}

/** The feed has moved, so the icon may be another one. */
export const forgetFeedIcon = (feedId: number) => {
  getDb().prepare('DELETE FROM feed_icons WHERE feed_id = ?').run(feedId)
}

/** For feeds that the user follows, or has saved articles from. */
export const getFeedIcon = (userId: number, feedId: number) => {
  const row = getDb()
    .prepare(
      `SELECT data, content_type FROM feed_icons
       WHERE feed_id = :feedId AND data IS NOT NULL AND (
         EXISTS (SELECT 1 FROM subscriptions s
                 WHERE s.feed_id = :feedId AND s.user_id = :userId)
         OR EXISTS (SELECT 1 FROM article_states st
                    JOIN articles a ON a.id = st.article_id
                    WHERE st.user_id = :userId AND st.saved_at IS NOT NULL
                      AND a.feed_id = :feedId)
       )`
    )
    .get({ userId, feedId })
  return row?.data instanceof Uint8Array
    ? { data: new Uint8Array(row.data), type: String(row.content_type) }
    : null
}
