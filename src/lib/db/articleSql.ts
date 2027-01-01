import { DAY_MS } from '@/constants/time'

/**
 * SQL that decides what a user sees. It expects the tables a (articles),
 * s (subscriptions) and st (article_states), and the user as :userId.
 */

const hasFilterMatch = (action: 'hide' | 'mark_read') => `EXISTS (
  SELECT 1 FROM filter_matches fm
  JOIN filters fi ON fi.id = fm.filter_id
  WHERE fm.article_id = a.id AND fi.user_id = s.user_id
    AND fi.enabled = 1 AND fi.action = '${action}'
)`

export const IS_VISIBLE = `(s.paused_at IS NULL OR a.first_seen_at <= s.paused_at)
  AND NOT ${hasFilterMatch('hide')}`

export const IS_UNREAD = `CASE
  WHEN st.is_read IS NOT NULL THEN st.is_read = 0
  ELSE a.sort_at >= s.unread_from
    AND (s.read_after_days IS NULL
      OR a.first_seen_at >= unixepoch() * 1000 - s.read_after_days * ${DAY_MS})
    AND NOT ${hasFilterMatch('mark_read')}
END`

export const JOIN_STATE = `LEFT JOIN article_states st
  ON st.user_id = :userId AND st.article_id = a.id`

export const FROM_SUBSCRIBED = `FROM articles a
JOIN subscriptions s ON s.feed_id = a.feed_id AND s.user_id = :userId
JOIN feeds f ON f.id = a.feed_id
${JOIN_STATE}`
